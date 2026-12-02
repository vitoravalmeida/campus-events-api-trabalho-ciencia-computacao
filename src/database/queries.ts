import { HttpError } from '../errors';
import { getPool } from './pool';
import { Person, Event, EventRecord, Registration, RegistrationRecord } from './types';

export interface Queries {
  checkConnection(): Promise<boolean>;
  getAllPeople(): Promise<Person[]>;
  addPerson(person: Person): Promise<Person>;

  getAllEvents(): Promise<EventRecord[]>;
  getEventById(id: number): Promise<EventRecord | null>;
  addEvent(event: Event): Promise<EventRecord>;
  updateEvent(id: number, event: Event): Promise<EventRecord | null>;
  deleteEvent(id: number): Promise<boolean>;

  addRegistration(eventId: number, registration: Registration): Promise<RegistrationRecord>;
  getEventRegistrations(eventId: number): Promise<RegistrationRecord[] | null>;
  deleteRegistration(id: number): Promise<boolean>;
}

export const makeQueries = (databaseUrl: string): Queries => {
  const pool = getPool(databaseUrl);

  return {
    checkConnection: async () => {
      try {
        const { rows } = await pool.query<{ conn_test: number }>('SELECT 1 as conn_test');
        return rows[0].conn_test === 1;
      } catch {
        return false;
      }
    },
    getAllPeople: async () => {
      const { rows } = await pool.query<Person>(
        `
        SELECT name, age
        FROM people
        `,
      );
      return rows;
    },
    addPerson: async ({ name, age }) => {
      const { rows, rowCount } = await pool.query<Person, [string, number]>(
        `
        INSERT INTO people (name, age)
        VALUES ($1, $2)
        RETURNING name, age
        `,
        [name, age],
      );
      if (rowCount !== 1) {
        throw new HttpError(500, 'Something went wrong');
      }
      return rows[0];
    },

    getAllEvents: async () => {
      const { rows } = await pool.query<EventRecord>(`SELECT * FROM events ORDER BY date ASC`);

      return rows;
    },

    getEventById: async (id) => {
      const { rows } = await pool.query<EventRecord>(`SELECT * FROM events WHERE id = $1`, [id]);

      return rows[0] ?? null;
    },

    addEvent: async (event) => {
      const { rows } = await pool.query<EventRecord>(
        `
    INSERT INTO events (title, description, date, location, capacity)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING *
    `,
        [event.title, event.description, event.date, event.location, event.capacity],
      );

      return rows[0];
    },

    updateEvent: async (id, event) => {
      const { rows } = await pool.query<EventRecord>(
        `
    UPDATE events
    SET title = $1,
        description = $2,
        date = $3,
        location = $4,
        capacity = $5
    WHERE id = $6
    RETURNING *
    `,
        [event.title, event.description, event.date, event.location, event.capacity, id],
      );

      return rows[0] ?? null;
    },

    deleteEvent: async (id) => {
      const result = await pool.query(`DELETE FROM events WHERE id = $1`, [id]);

      return (result.rowCount ?? 0) > 0;
    },

    addRegistration: async (eventId, registration) => {
      const client = await pool.connect();

      try {
        await client.query('BEGIN');

        const eventResult = await client.query<{ capacity: number }>(
          'SELECT capacity FROM events WHERE id = $1 FOR UPDATE',
          [eventId],
        );

        if (eventResult.rowCount === 0) {
          throw new HttpError(404, 'Event not found');
        }

        const countResult = await client.query<{ total: string }>(
          'SELECT COUNT(*) AS total FROM registrations WHERE event_id = $1',
          [eventId],
        );

        const total = Number(countResult.rows[0].total);
        const capacity = eventResult.rows[0].capacity;

        if (total >= capacity) {
          throw new HttpError(409, 'Event is full');
        }

        const { rows } = await client.query<RegistrationRecord>(
          `
      INSERT INTO registrations
        (event_id, participant_name, participant_email)
      VALUES ($1, $2, $3)
      RETURNING *
      `,
          [eventId, registration.participant_name, registration.participant_email],
        );

        await client.query('COMMIT');

        return rows[0];
      } catch (error: unknown) {
        await client.query('ROLLBACK');

        if (
          typeof error === 'object' &&
          error !== null &&
          'code' in error &&
          error.code === '23505'
        ) {
          throw new HttpError(409, 'Participant already registered');
        }

        throw error;
      } finally {
        client.release();
      }
    },

    getEventRegistrations: async (eventId) => {
      const event = await pool.query('SELECT id FROM events WHERE id = $1', [eventId]);

      if (event.rowCount === 0) {
        return null;
      }

      const { rows } = await pool.query<RegistrationRecord>(
        `
    SELECT *
    FROM registrations
    WHERE event_id = $1
    ORDER BY created_at ASC, id ASC
    `,
        [eventId],
      );

      return rows;
    },

    deleteRegistration: async (id) => {
      const result = await pool.query('DELETE FROM registrations WHERE id = $1', [id]);

      return (result.rowCount ?? 0) > 0;
    },
  };
};
