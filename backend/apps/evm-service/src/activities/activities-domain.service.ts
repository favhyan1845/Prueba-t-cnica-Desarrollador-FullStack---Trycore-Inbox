import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  ActivityWithEvm,
  CreateActivityDto,
  DeleteResult,
  UpdateActivityDto,
} from '@app/shared';
import { buildNotFoundRpcException, ensureValidObjectId } from '../common/object-id.util';
import { EvmCalculatorService } from '../evm/evm-calculator.service';
import { Project, ProjectDocument } from '../projects/schemas/project.schema';
import { Activity, ActivityDocument } from './schemas/activity.schema';

@Injectable()
export class ActivitiesDomainService {
  constructor(
    @InjectModel(Project.name) private readonly projectModel: Model<ProjectDocument>,
    @InjectModel(Activity.name) private readonly activityModel: Model<ActivityDocument>,
    private readonly evmCalculator: EvmCalculatorService,
  ) {}

  async createActivity(projectId: string, dto: CreateActivityDto): Promise<ActivityWithEvm> {
    await this.ensureProjectExists(projectId);

    const created = await this.activityModel.create({
      projectId: new Types.ObjectId(projectId),
      name: dto.name,
      bac: dto.bac,
      plannedProgress: dto.plannedProgress,
      actualProgress: dto.actualProgress,
      actualCost: dto.actualCost,
    });

    return this.toActivityWithEvm(created);
  }

  async findActivitiesByProject(projectId: string): Promise<ActivityWithEvm[]> {
    await this.ensureProjectExists(projectId);

    const activities = await this.activityModel
      .find({ projectId: new Types.ObjectId(projectId) })
      .sort({ createdAt: 1 })
      .exec();

    return activities.map((activity) => this.toActivityWithEvm(activity));
  }

  async updateActivity(id: string, dto: UpdateActivityDto): Promise<ActivityWithEvm> {
    ensureValidObjectId(id, 'activityId');

    const updated = await this.activityModel
      .findByIdAndUpdate(
        id,
        {
          ...(dto.name !== undefined ? { name: dto.name } : {}),
          ...(dto.bac !== undefined ? { bac: dto.bac } : {}),
          ...(dto.plannedProgress !== undefined ? { plannedProgress: dto.plannedProgress } : {}),
          ...(dto.actualProgress !== undefined ? { actualProgress: dto.actualProgress } : {}),
          ...(dto.actualCost !== undefined ? { actualCost: dto.actualCost } : {}),
        },
        { new: true, runValidators: true },
      )
      .exec();

    if (!updated) {
      throw buildNotFoundRpcException('Actividad', id);
    }

    return this.toActivityWithEvm(updated);
  }

  async deleteActivity(id: string): Promise<DeleteResult> {
    ensureValidObjectId(id, 'activityId');

    const deleted = await this.activityModel.findByIdAndDelete(id).exec();
    if (!deleted) {
      throw buildNotFoundRpcException('Actividad', id);
    }

    return { deleted: true, id };
  }

  private async ensureProjectExists(projectId: string): Promise<void> {
    ensureValidObjectId(projectId, 'projectId');

    const exists = await this.projectModel.exists({ _id: projectId }).exec();
    if (!exists) {
      throw buildNotFoundRpcException('Proyecto', projectId);
    }
  }

  private toActivityWithEvm(activity: ActivityDocument): ActivityWithEvm {
    return {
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
    };
  }
}
