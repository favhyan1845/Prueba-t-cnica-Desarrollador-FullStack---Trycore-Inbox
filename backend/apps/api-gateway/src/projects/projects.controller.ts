import { Body, Controller, Delete, Get, Inject, Param, Patch, Post } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { ApiBody, ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import {
  ApiErrorResponseDto,
  CreateProjectDto,
  DeleteResult,
  DeleteResultResponseDto,
  EVM_PATTERNS,
  EVM_SERVICE_TOKEN,
  ProjectDetail,
  ProjectDetailResponseDto,
  ProjectListItem,
  ProjectListItemResponseDto,
  UpdateProjectDto,
} from '@app/shared';
import { sendRpc } from '../common/rpc-client.util';

@ApiTags('Projects')
@Controller('projects')
export class ProjectsController {
  constructor(@Inject(EVM_SERVICE_TOKEN) private readonly evmClient: ClientProxy) {}

  @Post()
  @ApiOperation({ summary: 'Crear un nuevo proyecto' })
  @ApiBody({ type: CreateProjectDto })
  @ApiResponse({ status: 201, description: 'Proyecto creado', type: ProjectDetailResponseDto })
  @ApiResponse({ status: 400, description: 'Datos inválidos', type: ApiErrorResponseDto })
  @ApiResponse({ status: 500, description: 'Error interno', type: ApiErrorResponseDto })
  create(@Body() dto: CreateProjectDto): Promise<ProjectDetail> {
    return sendRpc<ProjectDetail>(this.evmClient, EVM_PATTERNS.PROJECTS_CREATE, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar proyectos con resumen EVM consolidado' })
  @ApiResponse({
    status: 200,
    description: 'Listado de proyectos',
    type: [ProjectListItemResponseDto],
  })
  @ApiResponse({ status: 500, description: 'Error interno', type: ApiErrorResponseDto })
  findAll(): Promise<ProjectListItem[]> {
    return sendRpc<ProjectListItem[]>(this.evmClient, EVM_PATTERNS.PROJECTS_FIND_ALL);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener detalle de proyecto con actividades y métricas EVM' })
  @ApiParam({ name: 'id', description: 'ID de MongoDB del proyecto' })
  @ApiResponse({
    status: 200,
    description: 'Detalle del proyecto',
    type: ProjectDetailResponseDto,
  })
  @ApiResponse({ status: 400, description: 'ID inválido', type: ApiErrorResponseDto })
  @ApiResponse({ status: 404, description: 'Proyecto no encontrado', type: ApiErrorResponseDto })
  findOne(@Param('id') id: string): Promise<ProjectDetail> {
    return sendRpc<ProjectDetail>(this.evmClient, EVM_PATTERNS.PROJECTS_FIND_ONE, { id });
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar nombre o descripción de un proyecto' })
  @ApiParam({ name: 'id', description: 'ID de MongoDB del proyecto' })
  @ApiBody({ type: UpdateProjectDto })
  @ApiResponse({
    status: 200,
    description: 'Proyecto actualizado',
    type: ProjectDetailResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Datos o ID inválidos', type: ApiErrorResponseDto })
  @ApiResponse({ status: 404, description: 'Proyecto no encontrado', type: ApiErrorResponseDto })
  update(@Param('id') id: string, @Body() dto: UpdateProjectDto): Promise<ProjectDetail> {
    return sendRpc<ProjectDetail>(this.evmClient, EVM_PATTERNS.PROJECTS_UPDATE, { id, dto });
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar proyecto y sus actividades asociadas' })
  @ApiParam({ name: 'id', description: 'ID de MongoDB del proyecto' })
  @ApiResponse({ status: 200, description: 'Proyecto eliminado', type: DeleteResultResponseDto })
  @ApiResponse({ status: 400, description: 'ID inválido', type: ApiErrorResponseDto })
  @ApiResponse({ status: 404, description: 'Proyecto no encontrado', type: ApiErrorResponseDto })
  remove(@Param('id') id: string): Promise<DeleteResult> {
    return sendRpc<DeleteResult>(this.evmClient, EVM_PATTERNS.PROJECTS_DELETE, { id });
  }
}
