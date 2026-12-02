import { Request, Response } from 'express';
import { z } from 'zod/v4';
import { AppContext } from '../app';
import { Registration } from '../database/types';
import { HttpError } from '../errors';

const IdSchema = z.coerce.number().int().positive();

export const makeRegistrationsController = ({ queries }: AppContext) => {
  return {
    addRegistration: async (req: Request, res: Response) => {
      const eventId = IdSchema.parse(req.params.id);
      const data = Registration.parse(req.body);

      const registration = await queries.addRegistration(eventId, data);

      res.status(201).json(registration);
    },

    getEventRegistrations: async (req: Request, res: Response) => {
      const eventId = IdSchema.parse(req.params.id);

      const registrations = await queries.getEventRegistrations(eventId);

      if (registrations === null) {
        throw new HttpError(404, 'Event not found');
      }

      res.status(200).json(registrations);
    },

    deleteRegistration: async (req: Request, res: Response) => {
      const id = IdSchema.parse(req.params.id);

      const deleted = await queries.deleteRegistration(id);

      if (!deleted) {
        throw new HttpError(404, 'Registration not found');
      }

      res.status(204).send();
    },
  };
};
