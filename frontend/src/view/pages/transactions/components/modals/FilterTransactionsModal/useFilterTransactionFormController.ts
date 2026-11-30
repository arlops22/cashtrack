import { useMemo } from 'react';
import * as z from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';

import { ALL } from '../../../../../../app/config/constants';
import { useTransaction } from '../../TransactionContext/useTransaction';

const createSchema = (t: TFunction) =>
    z.object({
        year: z
            .number({ error: t('validation.yearRequired') })
            .int()
            .min(2000, t('validation.invalidYear')),
        method: z
            .union([z.enum(['CREDIT', 'DEBIT', 'PIX', 'CASH']), z.literal(ALL)])
            .transform(value => (value === ALL ? undefined : value)),
        category: z.string().transform(value => (value === ALL ? undefined : Number(value))),
    });

type FilterSchema = ReturnType<typeof createSchema>;
type FilterInput = z.input<FilterSchema>;
type FilterOutput = z.output<FilterSchema>;

export function useFilterTransactionFormController() {
    const { t } = useTranslation();
    const { filters, setFilters, setIsFilterModalOpen } = useTransaction();

    const schema = useMemo(() => createSchema(t), [t]);

    const {
        handleSubmit: hookFormSubmit,
        control,
        reset,
    } = useForm<FilterInput, unknown, FilterOutput>({
        defaultValues: {
            year: filters.year,
            method: filters.method ?? ALL,
            category: filters.category ? String(filters.category) : ALL,
        },
        resolver: zodResolver(schema),
    });

    const handleSubmit = hookFormSubmit(data => {
        setFilters(oldFilters => ({
            ...oldFilters,
            ...data,
        }));
        setIsFilterModalOpen(false);
    });

    return { control, handleSubmit, reset };
}
