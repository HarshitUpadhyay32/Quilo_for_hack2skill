import { handleNewRun } from '../server/controllers/newRunController.js';
import { withGateway } from '../server/middleware/withGateway.js';

export default withGateway(
  {
    route: '/api/new-run',
    allowedMethods: ['POST'],
    requireJsonBody: false,
  },
  handleNewRun
);
