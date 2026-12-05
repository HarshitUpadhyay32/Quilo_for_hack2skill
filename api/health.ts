import { handleHealth } from '../server/controllers/healthController.js';
import { withGateway } from '../server/middleware/withGateway.js';

export default withGateway(
  {
    route: '/api/health',
    allowedMethods: ['GET'],
    requireJsonBody: false,
    rateLimit: false,
  },
  handleHealth
);
