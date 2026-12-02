import { Router } from 'express';
import { AppContext } from '../app';
import { makeRegistrationsController } from '../controllers/registrations';

export const makeRegistrationsRoutes = (ctx: AppContext): Router => {
  const router = Router();
  const controller = makeRegistrationsController(ctx);

  router.post('/events/:id/registrations', controller.addRegistration);

  router.get('/events/:id/registrations', controller.getEventRegistrations);

  router.delete('/registrations/:id', controller.deleteRegistration);

  return router;
};
