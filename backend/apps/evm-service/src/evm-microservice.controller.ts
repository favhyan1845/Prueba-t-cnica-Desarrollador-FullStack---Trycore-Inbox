import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import {
  ActivityWithEvm,
  CreateActivityDto,
  CreateProjectDto,
  DeleteResult,
  EVM_PATTERNS,
  ProjectDetail,
  ProjectListItem,
  UpdateActivityDto,
  UpdateProjectDto,
} from '@app/shared';
import { ActivitiesDomainService } from './activities/activities-domain.service';
import { ProjectsDomainService } from './projects/projects-domain.service';

@Controller()
export class EvmMicroserviceController {
  constructor(
    private readonly projectsService: ProjectsDomainService,
    private readonly activitiesService: ActivitiesDomainService,
  ) {}

  @MessagePattern(EVM_PATTERNS.PROJECTS_CREATE)
  createProject(@Payload() dto: CreateProjectDto): Promise<ProjectDetail> {
    return this.projectsService.createProject(dto);
  }

  @MessagePattern(EVM_PATTERNS.PROJECTS_FIND_ALL)
  findAllProjects(): Promise<ProjectListItem[]> {
    return this.projectsService.findAllProjects();
  }

  @MessagePattern(EVM_PATTERNS.PROJECTS_FIND_ONE)
  findProjectById(@Payload() payload: { id: string }): Promise<ProjectDetail> {
    return this.projectsService.findProjectById(payload.id);
  }

  @MessagePattern(EVM_PATTERNS.PROJECTS_UPDATE)
  updateProject(
    @Payload() payload: { id: string; dto: UpdateProjectDto },
  ): Promise<ProjectDetail> {
    return this.projectsService.updateProject(payload.id, payload.dto);
  }

  @MessagePattern(EVM_PATTERNS.PROJECTS_DELETE)
  deleteProject(@Payload() payload: { id: string }): Promise<DeleteResult> {
    return this.projectsService.deleteProject(payload.id);
  }

  @MessagePattern(EVM_PATTERNS.ACTIVITIES_CREATE)
  createActivity(
    @Payload() payload: { projectId: string; dto: CreateActivityDto },
  ): Promise<ActivityWithEvm> {
    return this.activitiesService.createActivity(payload.projectId, payload.dto);
  }

  @MessagePattern(EVM_PATTERNS.ACTIVITIES_FIND_BY_PROJECT)
  findActivitiesByProject(
    @Payload() payload: { projectId: string },
  ): Promise<ActivityWithEvm[]> {
    return this.activitiesService.findActivitiesByProject(payload.projectId);
  }

  @MessagePattern(EVM_PATTERNS.ACTIVITIES_UPDATE)
  updateActivity(
    @Payload() payload: { id: string; dto: UpdateActivityDto },
  ): Promise<ActivityWithEvm> {
    return this.activitiesService.updateActivity(payload.id, payload.dto);
  }

  @MessagePattern(EVM_PATTERNS.ACTIVITIES_DELETE)
  deleteActivity(@Payload() payload: { id: string }): Promise<DeleteResult> {
    return this.activitiesService.deleteActivity(payload.id);
  }
}
