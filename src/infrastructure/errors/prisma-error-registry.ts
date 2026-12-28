import { DatabaseRecordNotFoundError } from './db-record-not-found.error.js';
import { DatabaseUniqueConstraintError } from './db-unique-constraint.error.js';

//-------------------------------------------------------------------------------------//
export const PRISMA_ERROR_MAP = {
  P2025: DatabaseRecordNotFoundError,
  P2002: DatabaseUniqueConstraintError,
} as const;
