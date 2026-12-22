import { useMemo } from 'react';
import * as z from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';

import { NO_CATEGORY } from '../../../../../../app/config/constants';
import type { Transaction } from '../../../../../../app/entities/Transaction';
import { useTransaction } from '../../TransactionContext/useTransaction';
import { useCreateTransaction, useUpdateTransaction } from '../../../../../../app/hooks/transactions';

const createSchema = (t: TFunction) =>
    z.object({
        category: z.string(),
        name: z.string().trim().min(1, t('validation.nameRequired')),
        amount: z.number({ error: t('validation.amountRequired') }).positive(t('validation.amountPositive')),
        createdAt: z.date({ error: t('validation.dateRequired') }),
        type: z.enum(['INCOME', 'EXPENSE'], { error: t('validation.typeRequired') }),
        method: z.enum(['CREDIT', 'DEBIT', 'PIX', 'CASH'], { error: t('validation.methodRequired') }),
    });

type TransactionSchema = z.infer<ReturnType<typeof createSchema>>;

interface Props {
    transaction?: Transaction;
    onSuccess: () => void;
}

export function useTransactionFormController(props: Props) {
    const { transaction, onSuccess } = props;
    const { t } = useTranslation();
    const { filters } = useTransaction();

    const schema = useMemo(() => createSchema(t), [t]);

    const {
        register,
        handleSubmit: hookFormSubmit,
        formState: { errors },
        control,
    } = useForm<TransactionSchema>({
        defaultValues: {
            category: transaction ? (transaction.category?.id.toString() ?? NO_CATEGORY) : '',
            name: transaction?.name ?? '',
            amount: transaction?.amount,
            createdAt: transaction ? new Date(transaction.createdAt) : undefined,
            type: transaction?.type,
            method: transaction?.method,
        },
        resolver: zodResolver(schema),
    });

    const { mutate: createTransaction, isPending: isLoadingCreate } = useCreateTransaction();

    const { mutate: updateTransaction, isPending: isLoadingUpdate } = useUpdateTransaction();

    const handleSubmit = hookFormSubmit(data => {
        const { category, ...params } = data;
        const categoryId = !category || category === NO_CATEGORY ? null : Number(category);
        if (transaction) {
            updateTransaction(
                {
                    ...params,
                    id: transaction.id,
                    bankAccountId: Number(filters.account),
                    categoryId,
                    createdAt: data.createdAt.toISOString(),
                },
                { onSuccess },
            );
        } else {
            createTransaction(
                {
                    ...params,
                    bankAccountId: Number(filters.account),
                    categoryId,
                    createdAt: data.createdAt.toISOString(),
                },
                { onSuccess },
            );
        }
    });

    return { register, errors, handleSubmit, isPending: isLoadingCreate || isLoadingUpdate, control };
}
