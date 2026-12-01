import { Router } from 'express';
import { AppContext } from '../app';
import { makeEventsController } from '../controllers/events';

export const makeEventsRoutes = (ctx: AppContext): Router => {
  const router = Router();
  const controller = makeEventsController(ctx);

  router.get('/', controller.getAllEvents);
  router.get('/:id', controller.getEventById);
  router.post('/', controller.addEvent);
  router.put('/:id', controller.updateEvent);
  router.delete('/:id', controller.deleteEvent);


  return router;
};