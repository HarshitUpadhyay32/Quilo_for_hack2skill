import newRunHandler from '../../api/new-run';
import { runWithNetlifyAdapter } from './_adapter';

export default async (request: Request): Promise<Response> => {
  return runWithNetlifyAdapter(request, newRunHandler);
};
