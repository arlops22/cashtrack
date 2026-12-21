import { PrismaClient } from '../../../prisma/generated/prisma/client';

import { transactionContext } from '../../shared/database/transaction-context';
import { BankAccount } from '../../shared/entities/bank-account.entity';
import { CreateBankAccountDto, UpdateBankAccountDto } from './dto';
import { IBankAccountsRepository } from './interfaces/bank-accounts-repo';

export class BankAccountsRepository implements IBankAccountsRepository {
    constructor(private readonly prisma: PrismaClient) {}

    private get db() {
        return transactionContext.getStore() ?? this.prisma;
    }

    create(createDto: CreateBankAccountDto, userId: number): Promise<BankAccount> {
        const { name, initialBalance, color, type } = createDto;

        return this.db.bankAccount.create({
            data: {
                userId,
                name,
                initialBalance,
                currentBalance: initialBalance,
                color,
                type,
            },
        });
    }

    update(updateDto: UpdateBankAccountDto, bankAccountId: number): Promise<BankAccount> {
        const { name, initialBalance, color, type } = updateDto;

        return this.db.bankAccount.update({
            where: { id: bankAccountId },
            data: {
                name,
                initialBalance,
                color,
                type,
            },
        });
    }

    findFirst(bankAccountId: number, userId: number): Promise<BankAccount | null> {
        return this.db.bankAccount.findFirst({
            where: { id: bankAccountId, userId },
        });
    }

    delete(bankAccountId: number): Promise<BankAccount | null> {
        return this.db.bankAccount.delete({
            where: { id: bankAccountId },
        });
    }

    incrementBalance(bankAccountId: number, amount: number): Promise<BankAccount | null> {
        return this.db.bankAccount.update({
            where: { id: bankAccountId },
            data: {
                currentBalance: {
                    increment: amount,
                },
            },
        });
    }

    decrementBalance(bankAccountId: number, amount: number): Promise<BankAccount | null> {
        return this.db.bankAccount.update({
            where: { id: bankAccountId },
            data: {
                currentBalance: {
                    decrement: amount,
                },
            },
        });
    }
}
