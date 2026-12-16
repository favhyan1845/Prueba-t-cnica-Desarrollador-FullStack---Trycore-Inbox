import { INestApplication, ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

export const API_PREFIX = 'api';
export const SWAGGER_PATH = 'api-docs';
export const SWAGGER_ALT_PATH = 'swagger-ui';

export function configureGatewayApp(app: INestApplication): void {
  app.setGlobalPrefix(API_PREFIX);
  app.enableCors({
    origin: process.env.CORS_ORIGIN ?? '*',
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Trycore EVM API')
    .setDescription(
      'API REST con arquitectura de microservicios para gestión de proyectos, actividades y cálculo de indicadores de Valor Ganado (PMI EVM).',
    )
    .setVersion('1.0.0')
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup(SWAGGER_PATH, app, document);
  SwaggerModule.setup(SWAGGER_ALT_PATH, app, document);
}
