import { coverInfo } from '#lib/server/coverInfo.ts';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = ({ params }) => coverInfo(params.isbn);
