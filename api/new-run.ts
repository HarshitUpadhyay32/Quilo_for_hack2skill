import { handleNewRun } from '../server/controllers/newRunController';
import { withGateway } from '../server/middleware/withGateway';

export default withGateway(
  {
    route: '/api/new-run',
    allowedMethods: ['POST'],
    requireJsonBody: false,
  },
  handleNewRun
);
