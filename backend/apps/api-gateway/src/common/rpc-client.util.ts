import {
  BadRequestException,
  HttpException,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { RPC_ERROR_STATUS } from '@app/shared';
import { firstValueFrom, timeout } from 'rxjs';

const RPC_TIMEOUT_MS = 10000;

interface RpcErrorPayload {
  statusCode?: number;
  message?: string;
}

export async function sendRpc<TResponse>(
  client: ClientProxy,
  pattern: string,
  payload: unknown = {},
): Promise<TResponse> {
  try {
    return await firstValueFrom(
      client.send<TResponse>(pattern, payload).pipe(timeout(RPC_TIMEOUT_MS)),
    );
  } catch (error: unknown) {
    throw mapRpcErrorToHttpException(error);
  }
}

export function mapRpcErrorToHttpException(error: unknown): HttpException {
  if (error instanceof HttpException) {
    return error;
  }

  const rpcPayload = extractRpcPayload(error);
  const message = rpcPayload.message ?? 'Error interno en el microservicio EVM';

  switch (rpcPayload.statusCode) {
    case RPC_ERROR_STATUS.BAD_REQUEST:
      return new BadRequestException(message);
    case RPC_ERROR_STATUS.NOT_FOUND:
      return new NotFoundException(message);
    default:
      return new InternalServerErrorException(message);
  }
}

function extractRpcPayload(error: unknown): RpcErrorPayload {
  if (typeof error === 'object' && error !== null) {
    const candidate = error as {
      statusCode?: number;
      message?: string;
      error?: RpcErrorPayload;
    };

    if (candidate.error && typeof candidate.error === 'object') {
      return candidate.error;
    }

    return {
      statusCode: candidate.statusCode,
      message: candidate.message,
    };
  }

  return {};
}
