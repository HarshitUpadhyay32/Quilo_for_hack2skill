import healthHandler from '../../api/health';
import { runWithNetlifyAdapter } from './_adapter';

export default async (request: Request): Promise<Response> => {
  return runWithNetlifyAdapter(request, healthHandler);
};
