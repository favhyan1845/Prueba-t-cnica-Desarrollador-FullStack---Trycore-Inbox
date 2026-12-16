import { RpcException } from '@nestjs/microservices';
import { Types } from 'mongoose';
import { RPC_ERROR_STATUS } from '@app/shared';

export function ensureValidObjectId(id: string, fieldName: string): void {
  if (!Types.ObjectId.isValid(id)) {
    throw new RpcException({
      statusCode: RPC_ERROR_STATUS.BAD_REQUEST,
      message: `Identificador inválido para ${fieldName}: ${id}`,
    });
  }
}

export function buildNotFoundRpcException(entityName: string, id: string): RpcException {
  return new RpcException({
    statusCode: RPC_ERROR_STATUS.NOT_FOUND,
    message: `${entityName} con id ${id} no encontrado`,
  });
}
