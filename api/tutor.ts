import { createTutorController } from '../server/controllers/tutorController.js';
import { withGateway } from '../server/middleware/withGateway.js';

export default withGateway(
  {
    route: '/api/tutor',
    allowedMethods: ['POST'],
    requireJsonBody: true,
  },
  createTutorController()
);
