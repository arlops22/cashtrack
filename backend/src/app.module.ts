import { PrismaClient } from '../prisma/generated/prisma/client';

import { AuthModule } from './modules/auth/auth.module';
import { BankAccountsModule } from './modules/bank-accounts/bank-accounts.module';
import { CategoriesModule } from './modules/categories/categories.module';
import { ImportsModule } from './modules/imports/imports.module';
import { TransactionsModule } from './modules/transactions/transactions.module';
import { UsersModule } from './modules/users/users.module';

export class AppModule {
    public readonly authRoutes;
    public readonly usersRoutes;
    public readonly bankAccountsRoutes;
    public readonly categoriesRoutes;
    public readonly transactionsRoutes;
    public readonly importsRoutes;

    constructor(
        private readonly prisma: PrismaClient,
        private readonly jwtSecret: string,
        private readonly aiApiKey: string,
    ) {
        const transactionsModule = new TransactionsModule(this.prisma);

        this.authRoutes = new AuthModule(this.prisma, this.jwtSecret).routes;
        this.usersRoutes = new UsersModule(this.prisma).routes;
        this.transactionsRoutes = transactionsModule.routes;
        this.importsRoutes = new ImportsModule(
            this.prisma,
            this.aiApiKey,
            transactionsModule.createManyTransactionsService,
        ).routes;
        this.bankAccountsRoutes = new BankAccountsModule(
            this.prisma,
            this.transactionsRoutes,
            this.importsRoutes,
        ).routes;
        this.categoriesRoutes = new CategoriesModule(this.prisma).routes;
    }
}
