import 'reflect-metadata';
import * as dotenv from 'dotenv';
dotenv.config();
import express from "express";
import cors from 'cors';
import { AppDataSource } from '../src/config/data.source';
import profileRouter from '../src/controllers/profile.routes';
import { Request, Response } from "express";
const PORT = process.env.PORT || 8000;

const app = express();
app.use(cors({ origin: '*' }));
app.use(express.json());

app.use((_req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader(
    'Access-Control-Allow-Methods',
    'GET, POST, DELETE, OPTIONS'
  );
  res.setHeader(
    'Access-Control-Allow-Headers',
    'Content-Type, Authorization'
  );
  next();
});

app.use('/api/profiles', profileRouter);

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use((_req, res) => {
  res.status(404).json({ status: 'error', message: 'Route not found' });
});


let isInitialized = false;

async function initDB() {
  if (!isInitialized) {
    try {
      await AppDataSource.initialize();
      isInitialized = true;
      console.log('Database connected');
    } catch (err) {
      console.error('DB connection error:', err);
      throw err;
    }
  }
}


export default async function handler(req: Request, res: Response) {
  await initDB();
  return app(req, res);
}
