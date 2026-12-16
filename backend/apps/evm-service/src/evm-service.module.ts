import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { ActivitiesDomainService } from './activities/activities-domain.service';
import { Activity, ActivitySchema } from './activities/schemas/activity.schema';
import { EvmCalculatorService } from './evm/evm-calculator.service';
import { EvmMicroserviceController } from './evm-microservice.controller';
import { ProjectsDomainService } from './projects/projects-domain.service';
import { Project, ProjectSchema } from './projects/schemas/project.schema';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        uri:
          configService.get<string>('MONGODB_URI') ?? 'mongodb://localhost:27017/trycore_evm',
      }),
    }),
    MongooseModule.forFeature([
      { name: Project.name, schema: ProjectSchema },
      { name: Activity.name, schema: ActivitySchema },
    ]),
  ],
  controllers: [EvmMicroserviceController],
  providers: [EvmCalculatorService, ProjectsDomainService, ActivitiesDomainService],
})
export class EvmServiceModule {}
