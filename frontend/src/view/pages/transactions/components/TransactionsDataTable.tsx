import { CircleX, Edit, EllipsisVertical } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import type { Transaction } from '../../../../app/entities/Transaction';
import { useTransaction } from './TransactionContext/useTransaction';
import { formatCurrency, formatDate } from '../../../../app/utils';

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '../../../components/ui/DropDownMenu';
import { Badge } from '../../../components/ui/Badge';
import DataTable from '../../../components/DataTable';
import EmptyList from '../../../components/EmptyList';
import Button from '../../../components/Button';
import Typography from '../../../components/Typography';

export default function TransactionsDataTable() {
    const { t } = useTranslation();
    const { transactionsData, isLoadingTransactions, onOpenCreateModal, onOpenDeleteModal, onOpenEditModal } =
        useTransaction();

    const columns = [
        {
            id: 'name',
            header: t('common.name'),
            className: 'lg:w-[300px]',
            cell: (row: Transaction) => (
                <div>
                    <Typography
                        variant="body-md"
                        className="font-medium text-ellipsis overflow-hidden"
                        color="gray-900"
                    >
                        {row.name}
                    </Typography>
                    <div className="flex items-center gap-2 flex-wrap lg:hidden mt-2">
                        {row.category ? (
                            <Badge className="bg-teal-0 text-primary">{row.category.name}</Badge>
                        ) : (
                            <Badge variant="ghost">{t('common.noCategory')}</Badge>
                        )}
                        <Badge variant="ghost">{t(`paymentMethods.${row.method}`)}</Badge>
                    </div>
                </div>
            ),
        },
        {
            id: 'category',
            className: 'hidden lg:table-cell lg:w-[150px]',
            header: t('common.category'),
            cell: (row: Transaction) =>
                row.category ? (
                    <Badge style={{ backgroundColor: row.category.color }} className="text-white">
                        {row.category.name}
                    </Badge>
                ) : (
                    <Badge variant="ghost">{t('common.noCategory')}</Badge>
                ),
        },
        {
            id: 'payment',
            header: t('common.paymentMethod'),
            className: 'hidden lg:table-cell lg:w-[150px]',
            cell: (row: Transaction) => <Badge variant="ghost">{t(`paymentMethods.${row.method}`)}</Badge>,
        },
        {
            id: 'amount',
            header: t('common.amount'),
            className: 'lg:w-[100px]',
            cell: (row: Transaction) => (
                <div className="flex items-center justify-end gap-2">
                    <Typography color={row.type === 'INCOME' ? 'primary' : 'destructive'}>
                        {formatCurrency(row.type === 'INCOME' ? row.amount : row.amount * -1, 'exceptZero')}
                    </Typography>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button size="icon" variant="ghost" color="secondary">
                                <EllipsisVertical />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                            className="w-(--radix-dropdown-menu-trigger-width) rounded-lg"
                            side="bottom"
                            align="end"
                            sideOffset={4}
                        >
                            <DropdownMenuItem onClick={() => onOpenEditModal(row)}>
                                <Edit />
                                <span>{t('common.edit')}</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-red-800" onClick={() => onOpenDeleteModal(row)}>
                                <CircleX />
                                <span>{t('common.delete')}</span>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            ),
        },
    ];

    if (!transactionsData || !transactionsData.transactionsByDay.length)
        return (
            <EmptyList
                title={t('transactions.empty.title')}
                description={t('transactions.empty.description')}
                actionLabel={t('transactions.add')}
                onClickAction={onOpenCreateModal}
            />
        );

    return (
        <>
            {transactionsData?.transactionsByDay.map(data => (
                <div className="mt-4" key={`transactions-from-${data.date}`}>
                    <div className="flex items-center justify-between bg-gray-100 p-2">
                        <Typography variant="body-md" color="gray-700" className="font-medium">
                            {formatDate(new Date(data.date), 'D MMMM YYYY')}
                        </Typography>
                        <Typography variant="body-md" color="gray-900">
                            {formatCurrency(data.dayBalance)}
                        </Typography>
                    </div>
                    <DataTable
                        className="table-fixed"
                        hasHeader={false}
                        isLoading={isLoadingTransactions}
                        columns={columns}
                        data={data.transactions}
                    />
                </div>
            ))}
        </>
    );
}
