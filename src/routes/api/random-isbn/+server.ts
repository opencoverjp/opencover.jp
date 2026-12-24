import type { RequestHandler } from './$types';
import { imageFetch } from '#lib/server/upstream.ts';

export const GET: RequestHandler = async () => {
  try {
    const timestamp = Date.now();
    const response = await imageFetch(`/v1/random-isbn?${timestamp}`);

    if (!response.ok) {
      return Response.json({ error: 'Failed to fetch ISBN', status: response.status }, { status: 500 });
    }

    return Response.json(await response.json());
  } catch (error) {
    return Response.json({ error: 'An error occurred', message: error instanceof Error ? error.message : String(error) }, { status: 500 });
  }
};
