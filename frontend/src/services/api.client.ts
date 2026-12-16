import { API_BASE_URL } from '../constants/evm.constants';
import {
  ActivityWithEvm,
  CreateActivityPayload,
  CreateProjectPayload,
  DeleteResult,
  ProjectDetail,
  ProjectListItem,
  UpdateActivityPayload,
  UpdateProjectPayload,
} from '../types/evm.types';

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export class EvmApiClient {
  constructor(private readonly baseUrl: string = API_BASE_URL) {}

  listProjects(): Promise<ProjectListItem[]> {
    return this.request<ProjectListItem[]>('/projects');
  }

  getProject(id: string): Promise<ProjectDetail> {
    return this.request<ProjectDetail>(`/projects/${id}`);
  }

  createProject(payload: CreateProjectPayload): Promise<ProjectDetail> {
    return this.request<ProjectDetail>('/projects', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  updateProject(id: string, payload: UpdateProjectPayload): Promise<ProjectDetail> {
    return this.request<ProjectDetail>(`/projects/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  }

  deleteProject(id: string): Promise<DeleteResult> {
    return this.request<DeleteResult>(`/projects/${id}`, {
      method: 'DELETE',
    });
  }

  createActivity(projectId: string, payload: CreateActivityPayload): Promise<ActivityWithEvm> {
    return this.request<ActivityWithEvm>(`/projects/${projectId}/activities`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  updateActivity(id: string, payload: UpdateActivityPayload): Promise<ActivityWithEvm> {
    return this.request<ActivityWithEvm>(`/activities/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  }

  deleteActivity(id: string): Promise<DeleteResult> {
    return this.request<DeleteResult>(`/activities/${id}`, {
      method: 'DELETE',
    });
  }

  private async request<T>(path: string, init?: RequestInit): Promise<T> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers ?? {}),
      },
    });

    const text = await response.text();
    const parsed = text.length > 0 ? this.safeJsonParse(text) : null;

    if (!response.ok) {
      const errorMessage = this.extractErrorMessage(parsed, response.status);
      throw new ApiError(errorMessage, response.status);
    }

    return parsed as T;
  }

  private safeJsonParse(text: string): unknown {
    try {
      return JSON.parse(text);
    } catch {
      return null;
    }
  }

  private extractErrorMessage(payload: unknown, status: number): string {
    if (typeof payload === 'object' && payload !== null && 'message' in payload) {
      const msg = (payload as { message?: string | string[] }).message;
      if (Array.isArray(msg)) {
        return msg.join(', ');
      }
      if (typeof msg === 'string' && msg.trim().length > 0) {
        return msg;
      }
    }
    return `Error HTTP ${status} al comunicarse con el servidor`;
  }
}

export const evmApiClient = new EvmApiClient();
