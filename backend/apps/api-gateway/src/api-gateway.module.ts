import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ClientProvider, ClientsModule, Transport } from '@nestjs/microservices';
import { DEFAULT_EVM_SERVICE_HOST, DEFAULT_EVM_SERVICE_PORT, EVM_SERVICE_TOKEN } from '@app/shared';
import { ActivitiesController } from './activities/activities.controller';
import { HealthController } from './health/health.controller';
import { ProjectsController } from './projects/projects.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ClientsModule.registerAsync([
      {
        name: EVM_SERVICE_TOKEN,
        inject: [ConfigService],
        useFactory: (configService: ConfigService): ClientProvider => ({
          transport: Transport.TCP,
          options: {
            host: configService.get<string>('EVM_SERVICE_HOST') ?? DEFAULT_EVM_SERVICE_HOST,
            port: Number(configService.get<string>('EVM_SERVICE_PORT') ?? DEFAULT_EVM_SERVICE_PORT),
          },
        }),
      },
    ]),
  ],
  controllers: [HealthController, ProjectsController, ActivitiesController],
})
export class ApiGatewayModule {}
