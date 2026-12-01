import { z } from 'zod/v4';

export const Person = z.object({
  name: z.string().trim().min(1),
  age: z.number().positive().max(150),
});
export type Person = z.infer<typeof Person>;


export const Event = z.object({
  title: z.string().trim().min(1).max(255),
  description: z.string().trim().min(1),
  date: z.iso.datetime({ offset: true }),
  location: z.string().trim().min(1).max(255),
  capacity: z.number().int().positive(),
});

export type Event = z.infer<typeof Event>;

export interface EventRecord {
  id: number;
  title: string;
  description: string;
  date: Date;
  location: string;
  capacity: number;
  created_at: Date;
}

