import { ApiError, EvmApiClient } from './api.client';

describe('EvmApiClient', () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  it('should fetch projects list and pass JSON headers', async () => {
    const mockFetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => JSON.stringify([{ id: 'p1', name: 'Demo' }]),
    });
    globalThis.fetch = mockFetch as unknown as typeof fetch;

    const client = new EvmApiClient('http://localhost:3000/api');
    const projects = await client.listProjects();

    expect(projects).toEqual([{ id: 'p1', name: 'Demo' }]);
    expect(mockFetch).toHaveBeenCalledWith(
      'http://localhost:3000/api/projects',
      expect.objectContaining({
        headers: expect.objectContaining({ 'Content-Type': 'application/json' }),
      }),
    );
  });

  it('should throw ApiError with extracted validation array message on HTTP 400', async () => {
    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 400,
      text: async () => JSON.stringify({ message: ['bac must not be less than 0'] }),
    }) as unknown as typeof fetch;

    const client = new EvmApiClient('http://localhost:3000/api');
    await expect(
      client.createActivity('p1', {
        name: 'A',
        bac: -1,
        plannedProgress: 10,
        actualProgress: 10,
        actualCost: 0,
      }),
    ).rejects.toMatchObject({
      name: 'ApiError',
      statusCode: 400,
      message: 'bac must not be less than 0',
    });
  });

  it('should throw ApiError fallback when error response is non-JSON', async () => {
    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 500,
      text: async () => 'Internal Server Error',
    }) as unknown as typeof fetch;

    const client = new EvmApiClient('http://localhost:3000/api');
    await expect(client.getProject('p1')).rejects.toBeInstanceOf(ApiError);
  });
});
