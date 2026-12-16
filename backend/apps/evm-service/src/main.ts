import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { DEFAULT_EVM_SERVICE_HOST, DEFAULT_EVM_SERVICE_PORT } from '@app/shared';
import { EvmServiceModule } from './evm-service.module';

async function bootstrap(): Promise<void> {
  const logger = new Logger('EvmMicroservice');
  const host = process.env.EVM_SERVICE_HOST ?? DEFAULT_EVM_SERVICE_HOST;
  const port = Number(process.env.EVM_SERVICE_PORT ?? DEFAULT_EVM_SERVICE_PORT);

  const app = await NestFactory.createMicroservice<MicroserviceOptions>(EvmServiceModule, {
    transport: Transport.TCP,
    options: { host, port },
  });

  await app.listen();
  logger.log(`EVM Microservice listening on TCP ${host}:${port}`);
}

void bootstrap();
