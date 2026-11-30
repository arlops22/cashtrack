import { useTranslation } from 'react-i18next';

import { useTransaction } from './TransactionContext/useTransaction';
import { formatCurrency } from '../../../../app/utils';
import { MONTHS } from '../../../../app/config/constants';

import Typography from '../../../components/Typography';

export default function TransactionsSummaryCard() {
    const { t } = useTranslation();
    const { transactionsData, filters, accounts } = useTransaction();

    return (
        <div className="order-first w-full lg:order-last bg-white border rounded-md p-4">
            <Typography variant="body-lg" className="font-bold mb-6">
                {t('transactions.summary.title')}
            </Typography>
            <div className="flex items-center justify-between mb-4">
                <Typography variant="body-sm" color="gray-600">
                    {t('transactions.summary.date')}
                </Typography>
                <Typography variant="body-md" className="font-medium">
                    {t(`months.${MONTHS[filters.month]}`)}, {filters.year}
                </Typography>
            </div>
            <div className="flex items-center justify-between mb-4">
                <Typography variant="body-sm" color="gray-600">
                    {t('transactions.summary.accountBalance')}
                </Typography>
                <Typography variant="body-md" className="font-medium">
                    {formatCurrency(
                        accounts.find(account => account.id === Number(filters.account))?.currentBalance || 0,
                    )}
                </Typography>
            </div>
            <div className="flex items-center justify-between mb-4">
                <Typography variant="body-sm" color="gray-600">
                    {t('transactions.summary.totalTransactions')}
                </Typography>
                <Typography variant="body-md" className="font-medium">
                    {transactionsData?.transactionCount}
                </Typography>
            </div>
            <div className="flex items-center justify-between mb-4">
                <Typography variant="body-sm" color="gray-600">
                    {t('transactions.summary.totalIncome')}
                </Typography>
                <Typography variant="body-md" className="font-medium text-primary">
                    {formatCurrency(transactionsData?.income || 0)}
                </Typography>
            </div>
            <div className="flex items-center justify-between mb-4">
                <Typography variant="body-sm" color="gray-600">
                    {t('transactions.summary.totalExpense')}
                </Typography>
                <Typography variant="body-md" className="font-medium text-destructive">
                    {formatCurrency(transactionsData?.expense || 0)}
                </Typography>
            </div>
            <div className="flex items-center justify-between">
                <Typography variant="body-sm" color="gray-600">
                    {t('transactions.summary.result')}
                </Typography>
                <Typography variant="body-md" className="font-medium">
                    {formatCurrency(transactionsData?.balance || 0)}
                </Typography>
            </div>
        </div>
    );
}
