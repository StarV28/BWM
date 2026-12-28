import { config } from 'dotenv';

process.env.NODE_ENV = 'test';
delete process.env.DATABASE_URL;

config({ path: '.env.test' });
