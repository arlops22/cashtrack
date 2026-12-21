import { PrismaClient } from '../../../prisma/generated/prisma/client';
import { transactionContext } from './transaction-context';

export interface ITransactionManager {
    run<T>(work: () => Promise<T>): Promise<T>;
}

export class PrismaTransactionManager implements ITransactionManager {
    constructor(private readonly prisma: PrismaClient) {}

    run<T>(work: () => Promise<T>): Promise<T> {
        if (transactionContext.getStore()) return work();
        return this.prisma.$transaction(tx => transactionContext.run(tx, work));
    }
}
