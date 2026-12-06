import { makeRepo } from './db/repo';
import { createDb } from './db/schema';

export const db = createDb();
export const repo = makeRepo(db);
