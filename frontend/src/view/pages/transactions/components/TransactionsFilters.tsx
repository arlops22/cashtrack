import { FileUp } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import type { Transaction } from '../../../../app/entities/Transaction';
import { cn } from '../../../../app/utils/cn';
import { MONTHS } from '../../../../app/config/constants';
import { useTransaction } from './TransactionContext/useTransaction';
import { useWindowDimensions } from '../../../../app/hooks/useWindowDimensions';

import { Carousel } from '../../../components/ui/Carousel';
import Select from '../../../components/Select';
import Button from '../../../components/Button';

export default function TransactionsFilters() {
    const { t } = useTranslation();
    const { accounts, filters, setFilters, setIsImportModalOpen } = useTransaction();
    const { width } = useWindowDimensions();

    return (
        <>
            <div className="flex items-start flex-col sm:flex-row gap-4 mb-8">
                <Select
                    className="sm:max-w-60 w-full min-w-0"
                    placeholder={t('transactions.filters.account')}
                    value={filters.account}
                    onChange={value => setFilters(oldState => ({ ...oldState, account: value.toString() }))}
                    options={accounts.map(account => ({
                        value: account.id.toString(),
                        label: account.name,
                    }))}
                />
                <Select
                    className="sm:max-w-60 w-full min-w-0"
                    placeholder={t('transactions.filters.type')}
                    value={filters.type}
                    onChange={value =>
                        setFilters(oldState => ({ ...oldState, type: value as Transaction['type'] | 'All' }))
                    }
                    options={[
                        { value: 'All', label: t('transactions.filters.allTransactions') },
                        { value: 'INCOME', label: t('transactions.filters.incomes') },
                        { value: 'EXPENSE', label: t('transactions.filters.expenses') },
                    ]}
                />
                <div className="w-full sm:w-auto sm:ml-auto shrink-0">
                    <Button
                        className="w-full sm:w-fit"
                        size="md"
                        variant="outlined"
                        color="secondary"
                        onClick={() => setIsImportModalOpen(true)}
                    >
                        <FileUp className="size-4" />
                        {t('imports.button')}
                    </Button>
                </div>
            </div>
            <Carousel className="mb-8" selectedIndex={filters.month}>
                {MONTHS.map((month, index) => {
                    const label = t(`months.${month}`);

                    return (
                        <div
                            role="group"
                            aria-roledescription="slide"
                            data-slot="carousel-item"
                            className="min-w-0 shrink-0 grow-0 basis-1/3 xl:basis-1/5 pl-4"
                            key={`month-${index}`}
                        >
                            <Button
                                onClick={() => setFilters(oldState => ({ ...oldState, month: index }))}
                                className={cn(
                                    filters.month === index ? 'bg-primary text-white' : '',
                                    'max-w-40 w-full transition-all cursor-pointer',
                                )}
                                disabled={filters.month === index}
                                size="md"
                                variant="ghost"
                                color="secondary"
                            >
                                {width > 1280 ? label : label.slice(0, 3)}
                            </Button>
                        </div>
                    );
                })}
            </Carousel>
        </>
    );
}
