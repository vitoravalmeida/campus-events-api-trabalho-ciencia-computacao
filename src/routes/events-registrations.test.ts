import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { Express } from 'express';
import request from 'supertest';
import pino from 'pino';

import { makeApp } from '../app';
import { getConfig } from '../config';
import { applyMigrations } from '../database/migrate';
import { getPool } from '../database/pool';
import { makeQueries } from '../database/queries';
import { makeMiddleware } from '../middleware';

const config = getConfig('TEST_');
const logger = pino({ level: 'silent' });

const eventData = {
  title: 'Workshop de IA',
  description: 'Introdução à inteligência artificial',
  date: '2026-12-15T14:00:00-03:00',
  location: 'Auditório',
  capacity: 2,
};

describe('Events and registrations integration', () => {
  let app: Express;

  beforeAll(async () => {
    await applyMigrations(config.databaseUrl, 'up');

    app = makeApp({
      queries: makeQueries(config.databaseUrl),
      middleware: makeMiddleware(logger),
    });
  });

  beforeEach(async () => {
    await getPool(config.databaseUrl).query(
      'TRUNCATE TABLE registrations, events RESTART IDENTITY CASCADE',
    );
  });

  afterAll(async () => {
    await applyMigrations(config.databaseUrl, 'down');
    await getPool(config.databaseUrl).end();
  });

  async function createEvent() {
    const response = await request(app).post('/events').send(eventData);

    expect(response.status).toBe(201);
    return response.body.id as number;
  }

  describe('Events CRUD', () => {
    it('creates an event', async () => {
      const response = await request(app).post('/events').send(eventData);

      expect(response.status).toBe(201);
      expect(response.body).toMatchObject({
        id: expect.any(Number),
        title: eventData.title,
        location: eventData.location,
        capacity: 2,
      });
    });

    it('rejects invalid event data', async () => {
      const response = await request(app)
        .post('/events')
        .send({ ...eventData, capacity: -1 });

      expect(response.status).toBe(400);
    });

    it('lists events', async () => {
      await createEvent();

      const response = await request(app).get('/events');

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(1);
    });

    it('gets an event by ID', async () => {
      const id = await createEvent();

      const response = await request(app).get(`/events/${id}`);

      expect(response.status).toBe(200);
      expect(response.body.id).toBe(id);
    });

    it('returns 404 for an unknown event', async () => {
      const response = await request(app).get('/events/9999');

      expect(response.status).toBe(404);
      expect(response.body.message).toBe('Event not found');
    });

    it('updates an event', async () => {
      const id = await createEvent();

      const response = await request(app)
        .put(`/events/${id}`)
        .send({ ...eventData, title: 'Updated Workshop' });

      expect(response.status).toBe(200);
      expect(response.body.title).toBe('Updated Workshop');
    });

    it('deletes an event', async () => {
      const id = await createEvent();

      const deleted = await request(app).delete(`/events/${id}`);

      expect(deleted.status).toBe(204);

      const response = await request(app).get(`/events/${id}`);

      expect(response.status).toBe(404);
    });
  });

  describe('Registrations', () => {
    const participant = {
      participant_name: 'João Silva',
      participant_email: 'joao@email.com',
    };

    it('registers a participant', async () => {
      const eventId = await createEvent();

      const response = await request(app)
        .post(`/events/${eventId}/registrations`)
        .send(participant);

      expect(response.status).toBe(201);
      expect(response.body).toMatchObject({
        event_id: eventId,
        participant_email: participant.participant_email,
      });
    });

    it('lists event registrations', async () => {
      const eventId = await createEvent();

      await request(app).post(`/events/${eventId}/registrations`).send(participant);

      const response = await request(app).get(`/events/${eventId}/registrations`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(1);
    });

    it('rejects duplicate registrations', async () => {
      const eventId = await createEvent();
      const url = `/events/${eventId}/registrations`;

      await request(app).post(url).send(participant);

      const response = await request(app).post(url).send(participant);

      expect(response.status).toBe(409);
      expect(response.body.message).toBe('Participant already registered');
    });

    it('rejects registrations when full', async () => {
      const eventId = await createEvent();
      const url = `/events/${eventId}/registrations`;

      await request(app).post(url).send(participant);

      await request(app).post(url).send({
        participant_name: 'Maria',
        participant_email: 'maria@email.com',
      });

      const response = await request(app).post(url).send({
        participant_name: 'Pedro',
        participant_email: 'pedro@email.com',
      });

      expect(response.status).toBe(409);
      expect(response.body.message).toBe('Event is full');
    });

    it('rejects registrations for unknown events', async () => {
      const response = await request(app).post('/events/9999/registrations').send(participant);

      expect(response.status).toBe(404);
    });

    it('rejects invalid participant data', async () => {
      const eventId = await createEvent();

      const response = await request(app).post(`/events/${eventId}/registrations`).send({
        participant_name: 'João',
        participant_email: 'invalid-email',
      });

      expect(response.status).toBe(400);
    });

    it('cancels a registration', async () => {
      const eventId = await createEvent();

      const created = await request(app).post(`/events/${eventId}/registrations`).send(participant);

      const response = await request(app).delete(`/registrations/${created.body.id}`);

      expect(response.status).toBe(204);

      const registrations = await request(app).get(`/events/${eventId}/registrations`);

      expect(registrations.body).toHaveLength(0);
    });
  });
});
