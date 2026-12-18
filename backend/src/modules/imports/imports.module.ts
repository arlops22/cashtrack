import { PrismaClient } from '../../../prisma/generated/prisma/client';
import { PrismaTransactionManager } from '../../shared/database/transaction-manager';
import { BankAccountsRepository } from '../bank-accounts/bank-accounts.repository';
import { BankAccountOwnershipService } from '../bank-accounts/services/bank-account-ownership.service';

import { CategoriesRepository } from '../categories/categories.repository';
import { CategoryOwnershipService } from '../categories/services/category-ownership.service';
import { CreateManyTransactionsService } from '../transactions/services/create-many-transactions.service';
import { TransactionsRepository } from '../transactions/transactions.repository';
import { GeminiSuggester } from './gemini-suggester.strategy';
import { ImportsController } from './imports.controller';
import { ImportsRoutes } from './imports.routes';
import { ImportsService } from './imports.service';

export class ImportsModule {
    public readonly routes: ImportsRoutes;

    constructor(
        private readonly prisma: PrismaClient,
        private readonly aiApiKey: string,
        private readonly createManyTransactionsService: CreateManyTransactionsService,
    ) {
        const categoriesRepo = new CategoriesRepository(this.prisma);
        const aiSuggester = new GeminiSuggester(this.aiApiKey);
        const service = new ImportsService(aiSuggester, categoriesRepo, this.createManyTransactionsService);
        const controller = new ImportsController(service);
        this.routes = new ImportsRoutes(controller);
    }
}
