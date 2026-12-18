import { BaseRoutes } from '../../shared/routes/base.routes';
import { validate } from '../../shared/middlewares/validate.middleware';
import { BankAccountsController } from './bank-accounts.controller';
import { bankAccountIdParamSchema, createBankAccountDtoSchema, updateBankAccountDtoSchema } from './dto';
import { TransactionsRoutes } from '../transactions/transactions.routes';
import { ImportsRoutes } from '../imports/imports.routes';

export class BankAccountsRoutes extends BaseRoutes {
    constructor(
        private readonly bankAccountsController: BankAccountsController,
        private readonly transactionsRoutes: TransactionsRoutes,
        private readonly importsRoutes: ImportsRoutes,
    ) {
        super();
        this.initializeRoutes();
    }

    protected initializeRoutes(): void {
        this.router.post(
            '',
            validate('body', createBankAccountDtoSchema),
            this.bankAccountsController.create.bind(this.bankAccountsController),
        );
        this.router.patch(
            '/:bankAccountId',
            validate('params', bankAccountIdParamSchema),
            validate('body', updateBankAccountDtoSchema),
            this.bankAccountsController.update.bind(this.bankAccountsController),
        );
        this.router.delete(
            '/:bankAccountId',
            validate('params', bankAccountIdParamSchema),
            this.bankAccountsController.delete.bind(this.bankAccountsController),
        );
        this.router.use(
            '/:bankAccountId/transactions',
            validate('params', bankAccountIdParamSchema),
            this.transactionsRoutes.router,
        );
        this.router.use(
            '/:bankAccountId/imports',
            validate('params', bankAccountIdParamSchema),
            this.importsRoutes.router,
        );
    }
}
