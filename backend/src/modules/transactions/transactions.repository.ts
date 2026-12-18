import { PrismaClient } from '../../../prisma/generated/prisma/client';

import { transactionContext } from '../../shared/database/transaction-context';
import { Transaction } from '../../shared/entities/transaction.entity';
import {
    CreateTransactionDto,
    TransactionListQueryDto,
    TransactionMetricsFilterQueryDto,
    UpdateTransactionDto,
} from './dto';
import { TransactionTypeEnum } from './enum/transaction-type';
import {
    CategoryMonthSummary,
    MonthlyIncomeExpense,
    TransactionTotals,
} from './interface/transaction-metrics.interface';
import { ITransactionsRepository } from './interface/transactions-repository';

export class TransactionsRepository implements ITransactionsRepository {
    constructor(private readonly prisma: PrismaClient) {}

    private get db() {
        return transactionContext.getStore() ?? this.prisma;
    }

    create(createDto: CreateTransactionDto, bankAccountId: number): Promise<Transaction> {
        const { name, method, type, createdAt, amount, categoryId, isFavorite } = createDto;

        return this.db.transaction.create({
            data: {
                name,
                amount,
                method,
                type,
                createdAt,
                isFavorite,
                categoryId,
                bankAccountId,
            },
            select: {
                id: true,
                name: true,
                amount: true,
                createdAt: true,
                isFavorite: true,
                type: true,
                method: true,
            },
        });
    }

    createMany(createDto: CreateTransactionDto[], bankAccountId: number): Promise<{ count: number }> {
        return this.db.transaction.createMany({
            data: createDto.map(dto => ({ ...dto, isFavorite: false, bankAccountId })),
        });
    }

    findMany(filters: TransactionListQueryDto, bankAccountId: number): Promise<Transaction[]> {
        const { type, method, category, isFavorite, month, year } = filters;

        const today = new Date();
        const yearFilter = year ?? today.getFullYear();
        const monthFilter = month ?? today.getMonth();

        return this.db.transaction.findMany({
            where: {
                bankAccountId,
                type,
                method,
                categoryId: category,
                isFavorite,
                createdAt: {
                    gte: new Date(Date.UTC(yearFilter, monthFilter)),
                    lt: new Date(Date.UTC(yearFilter, monthFilter + 1)),
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
            select: {
                id: true,
                name: true,
                amount: true,
                createdAt: true,
                isFavorite: true,
                type: true,
                method: true,
                category: {
                    select: {
                        id: true,
                        name: true,
                        color: true,
                    },
                },
            },
        });
    }

    findFirst(transactionId: number, bankAccountId: number): Promise<Transaction | null> {
        return this.db.transaction.findFirst({
            where: { id: transactionId, bankAccountId },
        });
    }

    update(updateDto: UpdateTransactionDto, transactionId: number, bankAccountId: number): Promise<Transaction> {
        const { name, method, type, createdAt, amount, categoryId, isFavorite } = updateDto;

        return this.db.transaction.update({
            where: { id: transactionId },
            data: {
                name,
                method,
                type,
                createdAt,
                isFavorite,
                amount,
                categoryId,
                bankAccountId,
            },
            select: {
                id: true,
                name: true,
                amount: true,
                createdAt: true,
                isFavorite: true,
                type: true,
                method: true,
            },
        });
    }

    delete(transactionId: number): Promise<Transaction> {
        return this.db.transaction.delete({
            where: { id: transactionId },
        });
    }

    async getTotals(filters: TransactionMetricsFilterQueryDto, bankAccountId: number): Promise<TransactionTotals> {
        const { from, to } = filters;

        const now = new Date();

        const result = await this.db.transaction.groupBy({
            by: ['type'],
            where: {
                bankAccountId,
                createdAt: {
                    gte: this.parseDateUTC(from || `${now.getFullYear()}-01-01`),
                    lt: this.parseDateUTC(to || `${now.getFullYear() + 1}-01-01`),
                },
            },
            _sum: { amount: true },
        });

        const sumByType = new Map(result.map(row => [row.type, row._sum.amount ?? 0]));
        const income = sumByType.get('INCOME') ?? 0;
        const expense = sumByType.get('EXPENSE') ?? 0;

        return {
            income,
            expense,
        };
    }

    async getByCategoryPerMonth(
        filters: TransactionMetricsFilterQueryDto,
        bankAccountId: number,
    ): Promise<CategoryMonthSummary[]> {
        const { from, to } = filters;

        const now = new Date();

        return this.db.$queryRaw<CategoryMonthSummary[]>`
            SELECT
                t."fk_category_id" as "categoryId",
                c."name" as "categoryName",
                c."color" as "categoryColor",
                date_trunc('month', t."createdAt") as "month",
                SUM(t.amount) as "totalAmount"
            FROM "transactions" t
            LEFT OUTER JOIN "categories" c
            ON t."fk_category_id" = c."pk_category_id"
            WHERE t."fk_bank_account_id" = ${bankAccountId}
            AND t."type" = ${TransactionTypeEnum.EXPENSE}
            AND t."createdAt" >= ${this.parseDateUTC(from || `${now.getFullYear()}-01-01`)}
            AND t."createdAt" < ${this.parseDateUTC(to || `${now.getFullYear() + 1}-01-01`)}
            GROUP BY t."fk_category_id", c."name", c."color",date_trunc('month', t."createdAt")
            ORDER BY "month" ASC
        `;
    }

    async getByType(
        filters: TransactionMetricsFilterQueryDto,
        bankAccountId: number,
    ): Promise<Omit<MonthlyIncomeExpense, 'balance'>[]> {
        const { from, to } = filters;

        const now = new Date();

        const result = await this.db.$queryRaw<{ month: Date; expense: number; income: number }[]>`
            SELECT
                date_trunc('month', t."createdAt") as "month",
                SUM(t.amount) FILTER (WHERE t."type" = ${TransactionTypeEnum.EXPENSE}) as "expense",
                SUM(t.amount) FILTER (WHERE t."type" = ${TransactionTypeEnum.INCOME}) as "income"
            FROM "transactions" t
            WHERE t."fk_bank_account_id" = ${bankAccountId}
            AND t."createdAt" >= ${this.parseDateUTC(from || `${now.getFullYear()}-01-01`)}
            AND t."createdAt" < ${this.parseDateUTC(to || `${now.getFullYear() + 1}-01-01`)}
            GROUP BY date_trunc('month', t."createdAt")
            ORDER BY "month" ASC
        `;

        return result.map(row => ({
            month: row.month,
            expense: Number(row.expense),
            income: Number(row.income),
        }));
    }

    private parseDateUTC(dateString: string): Date {
        const [year, month, day] = dateString.split('-').map(Number);
        return new Date(Date.UTC(year, month - 1, day));
    }
}
