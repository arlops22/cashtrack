// shared/database/transaction-context.ts
import { AsyncLocalStorage } from 'node:async_hooks';
import { Prisma } from '../../../prisma/generated/prisma/client';

export const transactionContext = new AsyncLocalStorage<Prisma.TransactionClient>();
