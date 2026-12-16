import { Body, Controller, Delete, Get, Inject, Param, Patch, Post } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { ApiBody, ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import {
  ActivityResponseDto,
  ActivityWithEvm,
  ApiErrorResponseDto,
  CreateActivityDto,
  DeleteResult,
  DeleteResultResponseDto,
  EVM_PATTERNS,
  EVM_SERVICE_TOKEN,
  UpdateActivityDto,
} from '@app/shared';
import { sendRpc } from '../common/rpc-client.util';

@ApiTags('Activities')
@Controller()
export class ActivitiesController {
  constructor(@Inject(EVM_SERVICE_TOKEN) private readonly evmClient: ClientProxy) {}

  @Post('projects/:projectId/activities')
  @ApiOperation({ summary: 'Crear una actividad dentro de un proyecto y calcular su EVM' })
  @ApiParam({ name: 'projectId', description: 'ID de MongoDB del proyecto' })
  @ApiBody({ type: CreateActivityDto })
  @ApiResponse({ status: 201, description: 'Actividad creada', type: ActivityResponseDto })
  @ApiResponse({ status: 400, description: 'Datos o ID inválidos', type: ApiErrorResponseDto })
  @ApiResponse({ status: 404, description: 'Proyecto no encontrado', type: ApiErrorResponseDto })
  create(
    @Param('projectId') projectId: string,
    @Body() dto: CreateActivityDto,
  ): Promise<ActivityWithEvm> {
    return sendRpc<ActivityWithEvm>(this.evmClient, EVM_PATTERNS.ACTIVITIES_CREATE, {
      projectId,
      dto,
    });
  }

  @Get('projects/:projectId/activities')
  @ApiOperation({ summary: 'Listar actividades de un proyecto con indicadores EVM' })
  @ApiParam({ name: 'projectId', description: 'ID de MongoDB del proyecto' })
  @ApiResponse({
    status: 200,
    description: 'Listado de actividades',
    type: [ActivityResponseDto],
  })
  @ApiResponse({ status: 400, description: 'ID inválido', type: ApiErrorResponseDto })
  @ApiResponse({ status: 404, description: 'Proyecto no encontrado', type: ApiErrorResponseDto })
  findByProject(@Param('projectId') projectId: string): Promise<ActivityWithEvm[]> {
    return sendRpc<ActivityWithEvm[]>(this.evmClient, EVM_PATTERNS.ACTIVITIES_FIND_BY_PROJECT, {
      projectId,
    });
  }

  @Patch('activities/:id')
  @ApiOperation({ summary: 'Actualizar una actividad y recalcular indicadores EVM' })
  @ApiParam({ name: 'id', description: 'ID de MongoDB de la actividad' })
  @ApiBody({ type: UpdateActivityDto })
  @ApiResponse({ status: 200, description: 'Actividad actualizada', type: ActivityResponseDto })
  @ApiResponse({ status: 400, description: 'Datos o ID inválidos', type: ApiErrorResponseDto })
  @ApiResponse({ status: 404, description: 'Actividad no encontrada', type: ApiErrorResponseDto })
  update(@Param('id') id: string, @Body() dto: UpdateActivityDto): Promise<ActivityWithEvm> {
    return sendRpc<ActivityWithEvm>(this.evmClient, EVM_PATTERNS.ACTIVITIES_UPDATE, { id, dto });
  }

  @Delete('activities/:id')
  @ApiOperation({ summary: 'Eliminar una actividad' })
  @ApiParam({ name: 'id', description: 'ID de MongoDB de la actividad' })
  @ApiResponse({ status: 200, description: 'Actividad eliminada', type: DeleteResultResponseDto })
  @ApiResponse({ status: 400, description: 'ID inválido', type: ApiErrorResponseDto })
  @ApiResponse({ status: 404, description: 'Actividad no encontrada', type: ApiErrorResponseDto })
  remove(@Param('id') id: string): Promise<DeleteResult> {
    return sendRpc<DeleteResult>(this.evmClient, EVM_PATTERNS.ACTIVITIES_DELETE, { id });
  }
}
