import { handleHealth } from '../server/controllers/healthController';
import { withGateway } from '../server/middleware/withGateway';

export default withGateway(
  {
    route: '/api/health',
    allowedMethods: ['GET'],
    requireJsonBody: false,
    rateLimit: false,
  },
  handleHealth
);
