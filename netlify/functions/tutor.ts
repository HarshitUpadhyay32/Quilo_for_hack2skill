import tutorHandler from '../../api/tutor';
import { runWithNetlifyAdapter } from './_adapter';

export default async (request: Request): Promise<Response> => {
  return runWithNetlifyAdapter(request, tutorHandler);
};
