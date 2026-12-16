import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DEFAULT_GATEWAY_PORT } from '@app/shared';
import { ApiGatewayModule } from './api-gateway.module';
import { configureGatewayApp, SWAGGER_PATH } from './app.setup';

async function bootstrap(): Promise<void> {
  const logger = new Logger('ApiGateway');
  const app = await NestFactory.create(ApiGatewayModule);

  configureGatewayApp(app);

  const port = Number(process.env.PORT ?? DEFAULT_GATEWAY_PORT);
  await app.listen(port);
  logger.log(`API Gateway running on http://localhost:${port}/api`);
  logger.log(`Swagger UI available on http://localhost:${port}/${SWAGGER_PATH}`);
}

void bootstrap();
