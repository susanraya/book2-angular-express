/**
 * Runs before every test file. Each test starts on an empty in-memory PostgreSQL (PGlite),
 * so no test sees the rows another one made: the Vitest config leaves `DATABASE_URL` empty,
 * and before each test `resetDatabase()` empties every table and puts back the rows the app
 * made when it connected. A test file shares one database, as starting one takes seconds.
 */
import { afterAll, beforeEach } from "vitest";

import { closeDatabase, resetDatabase } from "../src/db.js";

beforeEach(async () => {
  await resetDatabase();
});

afterAll(async () => {
  await closeDatabase();
});
