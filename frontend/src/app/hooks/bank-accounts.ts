import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

import i18n from '../i18n';
import { bankAccountsService } from '../services/bankAccountsService';

export const USER_KEY = 'me';

export function useCreateBankAccount() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: bankAccountsService.create,
        onSuccess: () => {
            toast.success(i18n.t('bankAccounts.toast.created'));
            return queryClient.invalidateQueries({ queryKey: [USER_KEY] });
        },
    });
}

export function useUpdateBankAccount() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: bankAccountsService.update,
        onSuccess: () => {
            toast.success(i18n.t('bankAccounts.toast.updated'));
            return queryClient.invalidateQueries({ queryKey: [USER_KEY] });
        },
    });
}

export function useDeleteBankAccount() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: bankAccountsService.delete,
        onSuccess: () => {
            toast.success(i18n.t('bankAccounts.toast.deleted'));
            return queryClient.invalidateQueries({ queryKey: [USER_KEY] });
        },
    });
}
