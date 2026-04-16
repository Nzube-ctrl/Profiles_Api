import 'reflect-metadata';
import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';
import { Profile } from '../entity/profile';

dotenv.config();

const isProduction = process.env.NODE_ENV === 'production';

// Railway / Heroku inject a DATABASE_URL; fall back to individual vars for local dev
const databaseUrl = process.env.DATABASE_URL;

export const AppDataSource = new DataSource(
  databaseUrl
    ? {
        type: 'postgres',
        url: databaseUrl,
        synchronize: true,
        logging: false,
        entities: [Profile],
        migrations: [],
        ssl: isProduction ? { rejectUnauthorized: false } : false,
      }
    : {
        type: 'postgres',
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT || '5432'),
        username: process.env.DB_USERNAME || 'postgres',
        password: process.env.DB_PASSWORD || 'postgres',
        database: process.env.DB_NAME || 'profiles_db',
        synchronize: true,
        logging: !isProduction,
        entities: [Profile],
        migrations: [],
        ssl: isProduction ? { rejectUnauthorized: false } : false,
      }
);