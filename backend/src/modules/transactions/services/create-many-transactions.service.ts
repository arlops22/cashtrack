import { ITransactionManager } from '../../../shared/database/transaction-manager';
import { Transaction } from '../../../shared/entities';
import { IBankAccountsRepository } from '../../bank-accounts/interfaces/bank-accounts-repo';
import { BankAccountOwnershipService } from '../../bank-accounts/services/bank-account-ownership.service';
import { CategoryOwnershipService } from '../../categories/services/category-ownership.service';
import { CreateTransactionDto } from '../dto';
import { ITransactionsRepository } from '../interface/transactions-repository';

export class CreateManyTransactionsService {
    constructor(
        private readonly transactionManager: ITransactionManager,
        private readonly transactionsRepo: ITransactionsRepository,
        private readonly bankAccountsRepo: IBankAccountsRepository,
        private readonly bankAccountOwnershipService: BankAccountOwnershipService,
        private readonly categoryOwnershipService: CategoryOwnershipService,
    ) {}

    async createMany(createDto: CreateTransactionDto[], bankAccountId: number, userId: number) {
        const categoryIds = [...new Set(createDto.map(t => t.categoryId).filter(id => id !== null))];
        const total = createDto.reduce((sum, t) => sum + Transaction.signedAmount(t.type, t.amount), 0);

        await Promise.all([
            this.bankAccountOwnershipService.validate(bankAccountId, userId),
            this.categoryOwnershipService.validateMany(categoryIds, userId),
        ]);

        const { count } = await this.transactionManager.run(async () => {
            const result = await this.transactionsRepo.createMany(createDto, bankAccountId);
            await this.bankAccountsRepo.incrementBalance(bankAccountId, total);

            return result;
        });

        return { imported: count };
    }
}
