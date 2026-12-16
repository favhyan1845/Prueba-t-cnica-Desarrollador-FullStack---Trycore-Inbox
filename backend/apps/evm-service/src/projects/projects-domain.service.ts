import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  ActivityWithEvm,
  CreateProjectDto,
  DeleteResult,
  ProjectDetail,
  ProjectListItem,
  UpdateProjectDto,
} from '@app/shared';
import { Activity, ActivityDocument } from '../activities/schemas/activity.schema';
import { buildNotFoundRpcException, ensureValidObjectId } from '../common/object-id.util';
import { EvmCalculatorService } from '../evm/evm-calculator.service';
import { Project, ProjectDocument } from './schemas/project.schema';

@Injectable()
export class ProjectsDomainService {
  constructor(
    @InjectModel(Project.name) private readonly projectModel: Model<ProjectDocument>,
    @InjectModel(Activity.name) private readonly activityModel: Model<ActivityDocument>,
    private readonly evmCalculator: EvmCalculatorService,
  ) {}

  async createProject(dto: CreateProjectDto): Promise<ProjectDetail> {
    const created = await this.projectModel.create({
      name: dto.name,
      description: dto.description ?? '',
    });

    return this.toProjectDetail(created, []);
  }

  async findAllProjects(): Promise<ProjectListItem[]> {
    const projects = await this.projectModel.find().sort({ createdAt: -1 }).exec();
    const activities = await this.activityModel.find().exec();

    const grouped = this.groupActivitiesByProject(activities);

    return projects.map((project) => {
      const projectActivities = grouped.get(project.id) ?? [];
      return {
        id: project.id,
        name: project.name,
        description: project.description,
        evm: this.evmCalculator.calculateProjectSummary(projectActivities),
        createdAt: project.createdAt.toISOString(),
        updatedAt: project.updatedAt.toISOString(),
      };
    });
  }

  async findProjectById(id: string): Promise<ProjectDetail> {
    const project = await this.findProjectOrThrow(id);
    const activities = await this.activityModel
      .find({ projectId: new Types.ObjectId(id) })
      .sort({ createdAt: 1 })
      .exec();

    return this.toProjectDetail(project, activities);
  }

  async updateProject(id: string, dto: UpdateProjectDto): Promise<ProjectDetail> {
    ensureValidObjectId(id, 'projectId');

    const updated = await this.projectModel
      .findByIdAndUpdate(
        id,
        {
          ...(dto.name !== undefined ? { name: dto.name } : {}),
          ...(dto.description !== undefined ? { description: dto.description } : {}),
        },
        { new: true, runValidators: true },
      )
      .exec();

    if (!updated) {
      throw buildNotFoundRpcException('Proyecto', id);
    }

    const activities = await this.activityModel
      .find({ projectId: new Types.ObjectId(id) })
      .sort({ createdAt: 1 })
      .exec();

    return this.toProjectDetail(updated, activities);
  }

  async deleteProject(id: string): Promise<DeleteResult> {
    await this.findProjectOrThrow(id);

    await this.activityModel.deleteMany({ projectId: new Types.ObjectId(id) }).exec();
    await this.projectModel.findByIdAndDelete(id).exec();

    return { deleted: true, id };
  }

  private async findProjectOrThrow(id: string): Promise<ProjectDocument> {
    ensureValidObjectId(id, 'projectId');

    const project = await this.projectModel.findById(id).exec();
    if (!project) {
      throw buildNotFoundRpcException('Proyecto', id);
    }
    return project;
  }

  private groupActivitiesByProject(
    activities: ActivityDocument[],
  ): Map<string, ActivityDocument[]> {
    const map = new Map<string, ActivityDocument[]>();

    for (const activity of activities) {
      const key = activity.projectId.toString();
      const list = map.get(key) ?? [];
      list.push(activity);
      map.set(key, list);
    }

    return map;
  }

  private toProjectDetail(
    project: ProjectDocument,
    activities: ActivityDocument[],
  ): ProjectDetail {
    const mappedActivities: ActivityWithEvm[] = activities.map((activity) => ({
      id: activity.id,
      projectId: activity.projectId.toString(),
      name: activity.name,
      bac: activity.bac,
      plannedProgress: activity.plannedProgress,
      actualProgress: activity.actualProgress,
      actualCost: activity.actualCost,
      evm: this.evmCalculator.calculateActivityMetrics(activity),
      createdAt: activity.createdAt.toISOString(),
      updatedAt: activity.updatedAt.toISOString(),
    }));

    return {
      id: project.id,
      name: project.name,
      description: project.description,
      activities: mappedActivities,
      evm: this.evmCalculator.calculateProjectSummary(activities),
      createdAt: project.createdAt.toISOString(),
      updatedAt: project.updatedAt.toISOString(),
    };
  }
}
