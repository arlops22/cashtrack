import { ServerSetup } from './server';
import { prisma } from './shared/database/prisma-client';

const PORT = process.env['PORT'] || '8000';
const SECRET = process.env['JWT_SECRET'] as string;
const AI_API_KEY = process.env['GEMINI_API_KEY'] as string;

const server = new ServerSetup(PORT, prisma, SECRET, AI_API_KEY);

server.start();
