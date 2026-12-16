import {
  BadRequestException,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { of, throwError } from 'rxjs';
import { RPC_ERROR_STATUS } from '@app/shared';
import { mapRpcErrorToHttpException, sendRpc } from './rpc-client.util';

describe('rpc-client.util', () => {
  describe('mapRpcErrorToHttpException', () => {
    it('should return existing HttpException unchanged', () => {
      const original = new BadRequestException('Already HTTP');
      expect(mapRpcErrorToHttpException(original)).toBe(original);
    });

    it('should map RPC 400 error to BadRequestException', () => {
      const result = mapRpcErrorToHttpException({
        statusCode: RPC_ERROR_STATUS.BAD_REQUEST,
        message: 'Invalid id',
      });
      expect(result).toBeInstanceOf(BadRequestException);
      expect(result.message).toBe('Invalid id');
    });

    it('should map nested error payload 404 to NotFoundException', () => {
      const result = mapRpcErrorToHttpException({
        error: {
          statusCode: RPC_ERROR_STATUS.NOT_FOUND,
          message: 'Project not found',
        },
      });
      expect(result).toBeInstanceOf(NotFoundException);
      expect(result.message).toBe('Project not found');
    });

    it('should map unknown errors to InternalServerErrorException', () => {
      const result = mapRpcErrorToHttpException('unexpected failure');
      expect(result).toBeInstanceOf(InternalServerErrorException);
    });
  });

  describe('sendRpc', () => {
    it('should resolve payload returned by ClientProxy', async () => {
      const client = {
        send: jest.fn().mockReturnValue(of({ ok: true })),
      } as unknown as ClientProxy;

      const result = await sendRpc<{ ok: boolean }>(client, 'test.pattern', { id: '1' });
      expect(result).toEqual({ ok: true });
    });

    it('should map RPC errors thrown by ClientProxy into HttpException', async () => {
      const client = {
        send: jest.fn().mockReturnValue(
          throwError(() => ({
            statusCode: RPC_ERROR_STATUS.NOT_FOUND,
            message: 'Missing entity',
          })),
        ),
      } as unknown as ClientProxy;

      await expect(sendRpc(client, 'test.pattern')).rejects.toBeInstanceOf(NotFoundException);
    });
  });
});
