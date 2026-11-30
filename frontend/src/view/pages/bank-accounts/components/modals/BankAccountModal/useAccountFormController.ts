import { useMemo } from 'react';
import * as z from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';

import { useBankAccount } from '../../BankAccountContext/useBankAccount';
import { useCreateBankAccount, useUpdateBankAccount } from '../../../../../../app/hooks/bank-accounts';

const createSchema = (t: TFunction) =>
    z.object({
        name: z.string().trim().min(1, t('validation.accountName')),
        initialBalance: z.number().nonnegative(),
        color: z.string().regex(/^#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/, t('validation.invalidColor')),
        type: z.enum(['CHECKING', 'SAVING', 'INVESTMENT']),
    });

type AccountSchema = z.infer<ReturnType<typeof createSchema>>;

export function useAccountFormController() {
    const { t } = useTranslation();
    const { modal, onCloseModal } = useBankAccount();

    const schema = useMemo(() => createSchema(t), [t]);

    const {
        register,
        handleSubmit: hookFormSubmit,
        formState: { errors },
        control,
    } = useForm<AccountSchema>({
        values: {
            name: modal.account?.name ?? '',
            initialBalance: modal.account?.initialBalance ?? 0,
            color: modal.account?.color ?? '#000',
            type: modal.account?.type ?? 'CHECKING',
        },
        resolver: zodResolver(schema),
    });

    const { mutate: createBankAccount, isPending: isLoadingCreate } = useCreateBankAccount();

    const { mutate: updateBankAccount, isPending: isLoadingUpdate } = useUpdateBankAccount();

    const handleSubmit = hookFormSubmit(data => {
        if (modal.account) {
            updateBankAccount({ id: modal.account.id, ...data }, { onSuccess: onCloseModal });
        } else {
            createBankAccount(data, { onSuccess: onCloseModal });
        }
    });

    return { register, errors, handleSubmit, isPending: isLoadingCreate || isLoadingUpdate, control };
}
