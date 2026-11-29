import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { imageFetch } from '$lib/server/upstream';

export const GET: RequestHandler = async ({ platform }) => {
  try {
    const timestamp = Date.now();
    const response = await imageFetch(platform, `/v1/random-isbn?${timestamp}`);

    if (!response.ok) {
      return json({ error: 'Failed to fetch ISBN', status: response.status }, { status: 500 });
    }

    return json(await response.json());
  } catch (error) {
    return json({ error: 'An error occurred', message: error instanceof Error ? error.message : String(error) }, { status: 500 });
  }
};
