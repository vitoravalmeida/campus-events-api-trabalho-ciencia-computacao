
import { Request, Response } from 'express';
import { z } from 'zod/v4';
import { AppContext } from '../app';
import { Event } from '../database/types';
import { HttpError } from '../errors';

const EventId = z.coerce.number().int().positive();

export const makeEventsController = ({ queries }: AppContext) => {
  return {
    getAllEvents: async (_req: Request, res: Response) => {
      const events = await queries.getAllEvents();
      res.status(200).json(events);
    },

    getEventById: async (req: Request, res: Response) => {
      const id = EventId.parse(req.params.id);
      const event = await queries.getEventById(id);

      if (!event) {
        throw new HttpError(404, 'Event not found');
      }

      res.status(200).json(event);
    },

    addEvent: async (req: Request, res: Response) => {
      const data = Event.parse(req.body);
      const event = await queries.addEvent(data);

      res.status(201).json(event);
    },

    updateEvent: async (req: Request, res: Response) => {
      const id = EventId.parse(req.params.id);
      const data = Event.parse(req.body);

      const event = await queries.updateEvent(id, data);

      if (!event) {
        throw new HttpError(404, 'Event not found');
      }

      res.status(200).json(event);
    },

    deleteEvent: async (req: Request, res: Response) => {
      const id = EventId.parse(req.params.id);
      const deleted = await queries.deleteEvent(id);

      if (!deleted) {
        throw new HttpError(404, 'Event not found');
      }

      res.status(204).send();
    },
  };
};
