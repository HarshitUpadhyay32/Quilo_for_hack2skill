import { createTutorController } from '../server/controllers/tutorController';
import { withGateway } from '../server/middleware/withGateway';

export default withGateway(
  {
    route: '/api/tutor',
    allowedMethods: ['POST'],
    requireJsonBody: true,
  },
  createTutorController()
);
