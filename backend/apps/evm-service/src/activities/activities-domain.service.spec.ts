import { getModelToken } from '@nestjs/mongoose';
import { RpcException } from '@nestjs/microservices';
import { Test } from '@nestjs/testing';
import { Types } from 'mongoose';
import { EvmCalculatorService } from '../evm/evm-calculator.service';
import { Project } from '../projects/schemas/project.schema';
import { ActivitiesDomainService } from './activities-domain.service';
import { Activity } from './schemas/activity.schema';

describe('ActivitiesDomainService', () => {
  let service: ActivitiesDomainService;
  let projectModelMock: { exists: jest.Mock };
  let activityModelMock: {
    create: jest.Mock;
    find: jest.Mock;
    findByIdAndUpdate: jest.Mock;
    findByIdAndDelete: jest.Mock;
  };

  const projectId = new Types.ObjectId().toString();
  const activityId = new Types.ObjectId().toString();
  const now = new Date('2026-12-15T20:00:00.000Z');

  beforeEach(async () => {
    projectModelMock = { exists: jest.fn() };
    activityModelMock = {
      create: jest.fn(),
      find: jest.fn(),
      findByIdAndUpdate: jest.fn(),
      findByIdAndDelete: jest.fn(),
    };

    const moduleRef = await Test.createTestingModule({
      providers: [
        ActivitiesDomainService,
        EvmCalculatorService,
        { provide: getModelToken(Project.name), useValue: projectModelMock },
        { provide: getModelToken(Activity.name), useValue: activityModelMock },
      ],
    }).compile();

    service = moduleRef.get(ActivitiesDomainService);
  });

  it('should create an activity and return calculated EVM metrics', async () => {
    projectModelMock.exists.mockReturnValue({
      exec: jest.fn().mockResolvedValue({ _id: projectId }),
    });
    activityModelMock.create.mockResolvedValue({
      id: activityId,
      projectId: new Types.ObjectId(projectId),
      name: 'Backend API',
      bac: 10000,
      plannedProgress: 50,
      actualProgress: 60,
      actualCost: 4800,
      createdAt: now,
      updatedAt: now,
    });

    const created = await service.createActivity(projectId, {
      name: 'Backend API',
      bac: 10000,
      plannedProgress: 50,
      actualProgress: 60,
      actualCost: 4800,
    });

    expect(created.id).toBe(activityId);
    expect(created.evm.cpi).toBe(1.25);
    expect(created.evm.spi).toBe(1.2);
  });

  it('should throw RpcException 404 when creating activity for missing project', async () => {
    projectModelMock.exists.mockReturnValue({
      exec: jest.fn().mockResolvedValue(null),
    });

    await expect(
      service.createActivity(projectId, {
        name: 'Backend API',
        bac: 10000,
        plannedProgress: 50,
        actualProgress: 60,
        actualCost: 4800,
      }),
    ).rejects.toBeInstanceOf(RpcException);
  });

  it('should list activities by project with EVM metrics', async () => {
    projectModelMock.exists.mockReturnValue({
      exec: jest.fn().mockResolvedValue({ _id: projectId }),
    });
    activityModelMock.find.mockReturnValue({
      sort: jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue([
          {
            id: activityId,
            projectId: new Types.ObjectId(projectId),
            name: 'Backend API',
            bac: 20000,
            plannedProgress: 60,
            actualProgress: 40,
            actualCost: 12000,
            createdAt: now,
            updatedAt: now,
          },
        ]),
      }),
    });

    const list = await service.findActivitiesByProject(projectId);
    expect(list).toHaveLength(1);
    expect(list[0].evm.eac).toBe(30000);
  });

  it('should update activity and throw 404 when not found', async () => {
    activityModelMock.findByIdAndUpdate.mockReturnValue({
      exec: jest.fn().mockResolvedValue(null),
    });

    await expect(service.updateActivity(activityId, { actualCost: 5000 })).rejects.toBeInstanceOf(
      RpcException,
    );
  });

  it('should delete activity and return confirmation', async () => {
    activityModelMock.findByIdAndDelete.mockReturnValue({
      exec: jest.fn().mockResolvedValue({ id: activityId }),
    });

    const result = await service.deleteActivity(activityId);
    expect(result).toEqual({ deleted: true, id: activityId });
  });
});
