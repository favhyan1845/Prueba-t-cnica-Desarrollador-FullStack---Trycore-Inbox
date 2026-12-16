import { getModelToken } from '@nestjs/mongoose';
import { RpcException } from '@nestjs/microservices';
import { Test } from '@nestjs/testing';
import { Types } from 'mongoose';
import { EvmCalculatorService } from '../evm/evm-calculator.service';
import { Activity } from '../activities/schemas/activity.schema';
import { ProjectsDomainService } from './projects-domain.service';
import { Project } from './schemas/project.schema';

describe('ProjectsDomainService', () => {
  let service: ProjectsDomainService;
  let projectModelMock: {
    create: jest.Mock;
    find: jest.Mock;
    findById: jest.Mock;
    findByIdAndUpdate: jest.Mock;
    findByIdAndDelete: jest.Mock;
  };
  let activityModelMock: {
    find: jest.Mock;
    deleteMany: jest.Mock;
  };

  const projectId = new Types.ObjectId().toString();
  const now = new Date('2026-12-15T20:00:00.000Z');

  beforeEach(async () => {
    projectModelMock = {
      create: jest.fn(),
      find: jest.fn(),
      findById: jest.fn(),
      findByIdAndUpdate: jest.fn(),
      findByIdAndDelete: jest.fn(),
    };
    activityModelMock = {
      find: jest.fn(),
      deleteMany: jest.fn(),
    };

    const moduleRef = await Test.createTestingModule({
      providers: [
        ProjectsDomainService,
        EvmCalculatorService,
        { provide: getModelToken(Project.name), useValue: projectModelMock },
        { provide: getModelToken(Activity.name), useValue: activityModelMock },
      ],
    }).compile();

    service = moduleRef.get(ProjectsDomainService);
  });

  it('should create a project with empty EVM summary', async () => {
    projectModelMock.create.mockResolvedValue({
      id: projectId,
      name: 'Trycore Project',
      description: 'Desc',
      createdAt: now,
      updatedAt: now,
    });

    const result = await service.createProject({ name: 'Trycore Project', description: 'Desc' });

    expect(result.id).toBe(projectId);
    expect(result.activities).toEqual([]);
    expect(result.evm.hasActivities).toBe(false);
  });

  it('should list all projects with grouped consolidated EVM summaries', async () => {
    projectModelMock.find.mockReturnValue({
      sort: jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue([
          {
            id: projectId,
            name: 'Trycore Project',
            description: '',
            createdAt: now,
            updatedAt: now,
          },
        ]),
      }),
    });
    activityModelMock.find.mockReturnValue({
      exec: jest.fn().mockResolvedValue([
        {
          id: new Types.ObjectId().toString(),
          projectId: new Types.ObjectId(projectId),
          name: 'Act 1',
          bac: 10000,
          plannedProgress: 50,
          actualProgress: 60,
          actualCost: 4800,
          createdAt: now,
          updatedAt: now,
        },
      ]),
    });

    const list = await service.findAllProjects();

    expect(list).toHaveLength(1);
    expect(list[0].evm.cpi).toBe(1.25);
    expect(list[0].evm.activityCount).toBe(1);
  });

  it('should throw RpcException 400 on invalid projectId', async () => {
    await expect(service.findProjectById('invalid-id')).rejects.toBeInstanceOf(RpcException);
  });

  it('should throw RpcException 404 when project is not found', async () => {
    projectModelMock.findById.mockReturnValue({
      exec: jest.fn().mockResolvedValue(null),
    });

    await expect(service.findProjectById(projectId)).rejects.toBeInstanceOf(RpcException);
  });

  it('should update a project and recalculate its detail', async () => {
    projectModelMock.findByIdAndUpdate.mockReturnValue({
      exec: jest.fn().mockResolvedValue({
        id: projectId,
        name: 'Updated Name',
        description: 'Updated',
        createdAt: now,
        updatedAt: now,
      }),
    });
    activityModelMock.find.mockReturnValue({
      sort: jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue([]),
      }),
    });

    const updated = await service.updateProject(projectId, { name: 'Updated Name' });
    expect(updated.name).toBe('Updated Name');
  });

  it('should delete a project and cascade delete its activities', async () => {
    projectModelMock.findById.mockReturnValue({
      exec: jest.fn().mockResolvedValue({ id: projectId }),
    });
    activityModelMock.deleteMany.mockReturnValue({
      exec: jest.fn().mockResolvedValue({ deletedCount: 2 }),
    });
    projectModelMock.findByIdAndDelete.mockReturnValue({
      exec: jest.fn().mockResolvedValue({ id: projectId }),
    });

    const res = await service.deleteProject(projectId);
    expect(res).toEqual({ deleted: true, id: projectId });
    expect(activityModelMock.deleteMany).toHaveBeenCalledTimes(1);
  });
});
