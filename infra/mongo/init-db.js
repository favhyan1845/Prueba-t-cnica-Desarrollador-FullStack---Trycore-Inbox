// MongoDB initialization script for Trycore EVM
// Can be executed automatically by Docker entrypoint or manually via:
//   mongosh mongodb://localhost:27017/trycore_evm infra/mongo/init-db.js

const targetDb = db.getSiblingDB('trycore_evm');

targetDb.createCollection('projects');
targetDb.createCollection('activities');
targetDb.activities.createIndex({ projectId: 1 });

if (targetDb.projects.countDocuments() === 0) {
  const now = new Date();
  const projectId = new ObjectId();

  targetDb.projects.insertOne({
    _id: projectId,
    name: 'Plataforma Trycore EVM — Demo',
    description: 'Proyecto base con 3 actividades validadas manualmente (Escenario 3)',
    createdAt: now,
    updatedAt: now,
  });

  targetDb.activities.insertMany([
    {
      projectId,
      name: 'A. Arquitectura y BD',
      bac: 10000,
      plannedProgress: 100,
      actualProgress: 100,
      actualCost: 9000,
      createdAt: now,
      updatedAt: now,
    },
    {
      projectId,
      name: 'B. API REST NestJS',
      bac: 20000,
      plannedProgress: 80,
      actualProgress: 60,
      actualCost: 15000,
      createdAt: now,
      updatedAt: now,
    },
    {
      projectId,
      name: 'C. App React Native',
      bac: 10000,
      plannedProgress: 40,
      actualProgress: 50,
      actualCost: 4500,
      createdAt: now,
      updatedAt: now,
    },
  ]);

  print('Seeded demo project and 3 EVM activities into trycore_evm.');
} else {
  print('Database trycore_evm already initialized; skipping seed.');
}
