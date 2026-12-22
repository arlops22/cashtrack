import { useMemo, useState } from 'react';
import * as z from 'zod';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import type { TFunction } from 'i18next';

import { NO_CATEGORY } from '../../../../../../app/config/constants';
import { useConfirmImport, useImportPreview } from '../../../../../../app/hooks/imports';
import { getApiErrorMessages } from '../../../../../../app/utils';
import { useTransaction } from '../../TransactionContext/useTransaction';

type Step = 'upload' | 'review';

const createSchema = (t: TFunction) =>
    z.object({
        transactions: z
            .array(
                z.object({
                    name: z.string().trim().min(1, t('validation.nameRequired')),
                    amount: z.number({ error: t('validation.amountRequired') }).min(0),
                    createdAt: z.date({ error: t('validation.dateRequired') }),
                    categoryId: z.string(),
                    type: z.enum(['INCOME', 'EXPENSE']),
                    method: z.enum(['CREDIT', 'DEBIT', 'PIX', 'CASH']),
                }),
            )
            .min(1)
            .max(100),
    });

export type ReviewSchema = z.infer<ReturnType<typeof createSchema>>;

export function useImportTransactionsController() {
    const { t } = useTranslation();
    const { filters, categoryOptions, setIsImportModalOpen } = useTransaction();
    const { mutate: previewImport, isPending: isPreviewing } = useImportPreview();
    const { mutate: confirmImport, isPending: isConfirming } = useConfirmImport();

    const [step, setStep] = useState<Step>('upload');
    const [accountId, setAccountId] = useState(filters.account);
    const [file, setFile] = useState<File | null>(null);
    const [errors, setErrors] = useState<string[]>([]);

    const schema = useMemo(() => createSchema(t), [t]);

    const {
        register,
        control,
        reset: resetForm,
        handleSubmit: hookFormSubmit,
        formState: { errors: formErrors },
    } = useForm<ReviewSchema>({
        defaultValues: { transactions: [] },
        resolver: zodResolver(schema),
    });

    const { fields, remove } = useFieldArray({ control, name: 'transactions' });
    const watched = useWatch({ control, name: 'transactions' });
    const total = watched.reduce((sum, item) => sum + (item?.amount ?? 0), 0);

    const reviewCategoryOptions = useMemo(
        () => [{ value: NO_CATEGORY, label: t('common.noCategory') }, ...categoryOptions],
        [t, categoryOptions],
    );

    function reset() {
        setStep('upload');
        setAccountId(filters.account);
        setFile(null);
        setErrors([]);
        resetForm({ transactions: [] });
    }

    function handleClose() {
        reset();
        setIsImportModalOpen(false);
    }

    function handleFileChange(newFile: File | null) {
        setFile(newFile);
        setErrors([]);
    }

    function handleProceed() {
        if (!file || !accountId) return;

        setErrors([]);
        previewImport(
            { bankAccountId: Number(accountId), file },
            {
                onSuccess: data => {
                    resetForm({
                        transactions: data.map(item => ({
                            name: item.name,
                            amount: item.amount,
                            createdAt: new Date(item.createdAt),
                            categoryId: item.category?.id.toString() ?? NO_CATEGORY,
                            type: item.type,
                            method: item.method,
                        })),
                    });
                    setStep('review');
                },
                onError: error => setErrors(getApiErrorMessages(error)),
            },
        );
    }

    const handleConfirm = hookFormSubmit(data => {
        confirmImport(
            {
                bankAccountId: Number(accountId),
                transactions: data.transactions.map(({ categoryId, createdAt, ...item }) => ({
                    ...item,
                    createdAt: createdAt.toISOString(),
                    categoryId: categoryId === NO_CATEGORY ? null : Number(categoryId),
                })),
            },
            {
                onSuccess: handleClose,
                onError: error => toast.error(getApiErrorMessages(error).join('\n')),
            },
        );
    });

    return {
        step,
        accountId,
        setAccountId,
        file,
        errors,
        isPreviewing,
        handleFileChange,
        handleProceed,
        handleClose,
        // review form
        register,
        control,
        formErrors,
        fields,
        remove,
        total,
        categoryOptions: reviewCategoryOptions,
        isConfirming,
        handleConfirm,
    };
}
