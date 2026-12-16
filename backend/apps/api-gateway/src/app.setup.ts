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
      [
        'API REST con arquitectura de microservicios para gestión de proyectos, actividades y cálculo de indicadores de Valor Ganado (PMI EVM).',
        '',
        '### Convenciones EVM del contrato',
        '- **Consolidación por sumatorias (no promedios)**: Se suman `BAC`, `PV`, `EV` y `AC` de todas las actividades del proyecto y sobre esos totales se calculan `CPI = ΣEV / ΣAC`, `SPI = ΣEV / ΣPV` y `EAC = ΣBAC / CPI`.',
        '- **Convención `null` vs `0` ante datos insuficientes**:',
        '  - Se retorna `null` cuando el denominador es `0` o el proyecto no tiene actividades (`AC = 0` → `cpi/eac/vac = null`; `PV = 0` → `spi = null`; `activities = []` → `cpi/spi/eac/vac = null`, estado `NO_DATA` y semáforo `GRAY`), evitando confundir ausencia de datos con un índice `0`.',
        '  - Se retorna `0` únicamente cuando tiene significado real en EVM: por ejemplo, avance real `0%` (`EV = 0`) con `AC > 0` produce `cpi = 0` (alerta `RED`), manteniendo `eac = null` y `vac = null` para evitar división por cero (`BAC / 0`).',
      ].join('\n'),
    )
    .setVersion('1.0.0')
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup(SWAGGER_PATH, app, document);
  SwaggerModule.setup(SWAGGER_ALT_PATH, app, document);
}
