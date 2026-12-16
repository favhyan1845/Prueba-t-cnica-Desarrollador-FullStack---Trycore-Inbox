import { INestApplication, INestMicroservice } from '@nestjs/common';
import { Transport } from '@nestjs/microservices';
import { Test } from '@nestjs/testing';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { AddressInfo, createServer } from 'net';
import * as request from 'supertest';
import { Types } from 'mongoose';
import { ApiGatewayModule } from '../apps/api-gateway/src/api-gateway.module';
import { configureGatewayApp } from '../apps/api-gateway/src/app.setup';
import { EvmServiceModule } from '../apps/evm-service/src/evm-service.module';

async function findFreePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const server = createServer();
    server.listen(0, '127.0.0.1', () => {
      const address = server.address() as AddressInfo;
      server.close(() => resolve(address.port));
    });
    server.on('error', reject);
  });
}

describe('Trycore EVM Microservices API (Integration)', () => {
  let mongoServer: MongoMemoryServer;
  let evmMicroservice: INestMicroservice;
  let gatewayApp: INestApplication;

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    const tcpPort = await findFreePort();

    process.env.MONGODB_URI = mongoServer.getUri();
    process.env.EVM_SERVICE_HOST = '127.0.0.1';
    process.env.EVM_SERVICE_PORT = String(tcpPort);

    const evmModuleRef = await Test.createTestingModule({
      imports: [EvmServiceModule],
    }).compile();

    evmMicroservice = evmModuleRef.createNestMicroservice({
      transport: Transport.TCP,
      options: { host: '127.0.0.1', port: tcpPort },
    });
    await evmMicroservice.listen();

    const gatewayModuleRef = await Test.createTestingModule({
      imports: [ApiGatewayModule],
    }).compile();

    gatewayApp = gatewayModuleRef.createNestApplication();
    configureGatewayApp(gatewayApp);
    await gatewayApp.init();
  }, 60000);

  afterAll(async () => {
    if (gatewayApp) {
      await gatewayApp.close();
    }
    if (evmMicroservice) {
      await evmMicroservice.close();
    }
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  it('GET /api/health and GET /api-docs-json should expose health and OpenAPI spec', async () => {
    const healthRes = await request(gatewayApp.getHttpServer()).get('/api/health').expect(200);
    expect(healthRes.body).toEqual({ status: 'ok', service: 'api-gateway' });

    const swaggerRes = await request(gatewayApp.getHttpServer()).get('/api-docs-json').expect(200);
    expect(swaggerRes.body.paths).toHaveProperty('/api/projects');
    expect(swaggerRes.body.paths).toHaveProperty('/api/projects/{projectId}/activities');
    expect(swaggerRes.body.paths).toHaveProperty('/api/activities/{id}');

    const evmSchema = swaggerRes.body.components.schemas.EvmMetricsResponseDto.properties;
    expect(evmSchema.cpi.nullable).toBe(true);
    expect(evmSchema.spi.nullable).toBe(true);
    expect(evmSchema.eac.nullable).toBe(true);
    expect(evmSchema.vac.nullable).toBe(true);
    expect(evmSchema.cpi.description).toContain('null');
    expect(evmSchema.cpi.description).toContain('0');
  });

  it('should handle EVM edge cases consistently (null vs 0) across HTTP endpoints', async () => {
    const projectRes = await request(gatewayApp.getHttpServer())
      .post('/api/projects')
      .send({ name: 'Proyecto Casos Borde EVM', description: 'Validación null vs 0' })
      .expect(201);

    const projectId: string = projectRes.body.id;

    // 4A: AC = 0 -> cpi, eac, vac = null (NO_DATA / GRAY)
    const zeroAcRes = await request(gatewayApp.getHttpServer())
      .post(`/api/projects/${projectId}/activities`)
      .send({
        name: 'Sin costo real (AC = 0)',
        bac: 5000,
        plannedProgress: 20,
        actualProgress: 10,
        actualCost: 0,
      })
      .expect(201);
    expect(zeroAcRes.body.evm).toMatchObject({
      cpi: null,
      spi: 0.5,
      eac: null,
      vac: null,
      costStatus: 'NO_DATA',
      cpiLight: 'GRAY',
      spiLight: 'RED',
    });

    // 4B: PV = 0 -> spi = null (NO_DATA / GRAY)
    const zeroPvRes = await request(gatewayApp.getHttpServer())
      .post(`/api/projects/${projectId}/activities`)
      .send({
        name: 'Sin planificado (PV = 0)',
        bac: 5000,
        plannedProgress: 0,
        actualProgress: 10,
        actualCost: 400,
      })
      .expect(201);
    expect(zeroPvRes.body.evm).toMatchObject({
      pv: 0,
      cpi: 1.25,
      spi: null,
      eac: 4000,
      vac: 1000,
      scheduleStatus: 'NO_DATA',
      spiLight: 'GRAY',
    });

    // 4C: actualProgress = 0% con AC > 0 -> cpi = 0 significativo, pero eac/vac = null
    const zeroProgressRes = await request(gatewayApp.getHttpServer())
      .post(`/api/projects/${projectId}/activities`)
      .send({
        name: 'Avance 0% con gasto real',
        bac: 5000,
        plannedProgress: 20,
        actualProgress: 0,
        actualCost: 1000,
      })
      .expect(201);
    expect(zeroProgressRes.body.evm).toMatchObject({
      ev: 0,
      cpi: 0,
      spi: 0,
      eac: null,
      vac: null,
      costStatus: 'OVER_BUDGET',
      cpiLight: 'RED',
    });

    await request(gatewayApp.getHttpServer()).delete(`/api/projects/${projectId}`).expect(200);
  });

  it('should execute full Project & Activity CRUD lifecycle with Scenario 3 EVM calculations', async () => {
    await request(gatewayApp.getHttpServer()).post('/api/projects').send({ name: 'A' }).expect(400);

    const createProjectRes = await request(gatewayApp.getHttpServer())
      .post('/api/projects')
      .send({ name: 'Plataforma Trycore EVM', description: 'Proyecto piloto' })
      .expect(201);

    const projectId: string = createProjectRes.body.id;
    expect(projectId).toBeDefined();
    expect(createProjectRes.body.evm.hasActivities).toBe(false);
    expect(createProjectRes.body.evm.cpi).toBeNull();

    const listRes = await request(gatewayApp.getHttpServer()).get('/api/projects').expect(200);
    expect(Array.isArray(listRes.body)).toBe(true);
    expect(listRes.body.some((p: { id: string }) => p.id === projectId)).toBe(true);

    const patchProjectRes = await request(gatewayApp.getHttpServer())
      .patch(`/api/projects/${projectId}`)
      .send({ description: 'Descripción actualizada' })
      .expect(200);
    expect(patchProjectRes.body.description).toBe('Descripción actualizada');

    await request(gatewayApp.getHttpServer())
      .post(`/api/projects/${projectId}/activities`)
      .send({ name: 'Inválida', bac: -10, plannedProgress: 120, actualProgress: 0, actualCost: 0 })
      .expect(400);

    const actA = await request(gatewayApp.getHttpServer())
      .post(`/api/projects/${projectId}/activities`)
      .send({
        name: 'A. Arquitectura y BD',
        bac: 10000,
        plannedProgress: 100,
        actualProgress: 100,
        actualCost: 9000,
      })
      .expect(201);

    await request(gatewayApp.getHttpServer())
      .post(`/api/projects/${projectId}/activities`)
      .send({
        name: 'B. API REST NestJS',
        bac: 20000,
        plannedProgress: 80,
        actualProgress: 60,
        actualCost: 15000,
      })
      .expect(201);

    await request(gatewayApp.getHttpServer())
      .post(`/api/projects/${projectId}/activities`)
      .send({
        name: 'C. App React Native',
        bac: 10000,
        plannedProgress: 40,
        actualProgress: 50,
        actualCost: 4500,
      })
      .expect(201);

    const activitiesRes = await request(gatewayApp.getHttpServer())
      .get(`/api/projects/${projectId}/activities`)
      .expect(200);
    expect(activitiesRes.body).toHaveLength(3);

    const detailRes = await request(gatewayApp.getHttpServer())
      .get(`/api/projects/${projectId}`)
      .expect(200);
    expect(detailRes.body.evm).toMatchObject({
      bac: 40000,
      pv: 30000,
      ev: 27000,
      ac: 28500,
      cv: -1500,
      sv: -3000,
      cpi: 0.9474,
      spi: 0.9,
      eac: 42222.22,
      vac: -2222.22,
      hasActivities: true,
      activityCount: 3,
    });

    const actAId: string = actA.body.id;
    const patchActRes = await request(gatewayApp.getHttpServer())
      .patch(`/api/activities/${actAId}`)
      .send({ actualCost: 10000 })
      .expect(200);
    expect(patchActRes.body.evm.cpi).toBe(1);

    const delActRes = await request(gatewayApp.getHttpServer())
      .delete(`/api/activities/${actAId}`)
      .expect(200);
    expect(delActRes.body).toEqual({ deleted: true, id: actAId });

    const delProjRes = await request(gatewayApp.getHttpServer())
      .delete(`/api/projects/${projectId}`)
      .expect(200);
    expect(delProjRes.body).toEqual({ deleted: true, id: projectId });

    await request(gatewayApp.getHttpServer()).get(`/api/projects/${projectId}`).expect(404);
  });

  it('should return 400 for malformed IDs and 404 for non-existent IDs across endpoints', async () => {
    const missingId = new Types.ObjectId().toString();

    await request(gatewayApp.getHttpServer()).get('/api/projects/not-an-object-id').expect(400);
    await request(gatewayApp.getHttpServer()).get(`/api/projects/${missingId}`).expect(404);
    await request(gatewayApp.getHttpServer())
      .patch(`/api/projects/${missingId}`)
      .send({ name: 'Valid Name' })
      .expect(404);
    await request(gatewayApp.getHttpServer()).delete(`/api/projects/${missingId}`).expect(404);
    await request(gatewayApp.getHttpServer())
      .post(`/api/projects/${missingId}/activities`)
      .send({
        name: 'Test Act',
        bac: 1000,
        plannedProgress: 50,
        actualProgress: 50,
        actualCost: 500,
      })
      .expect(404);
    await request(gatewayApp.getHttpServer())
      .get(`/api/projects/${missingId}/activities`)
      .expect(404);
    await request(gatewayApp.getHttpServer())
      .patch(`/api/activities/${missingId}`)
      .send({ actualCost: 200 })
      .expect(404);
    await request(gatewayApp.getHttpServer()).delete(`/api/activities/${missingId}`).expect(404);
  });
});
