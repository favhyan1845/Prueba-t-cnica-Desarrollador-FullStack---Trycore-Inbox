import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

interface HealthStatus {
  status: string;
  service: string;
}

@ApiTags('Health')
@Controller('health')
export class HealthController {
  @Get()
  @ApiOperation({ summary: 'Verificar estado del API Gateway' })
  @ApiResponse({
    status: 200,
    description: 'Servicio operativo',
    schema: {
      example: { status: 'ok', service: 'api-gateway' },
    },
  })
  check(): HealthStatus {
    return { status: 'ok', service: 'api-gateway' };
  }
}
