import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

import i18n from '../i18n';
import { importsService } from '../services/importsService';
import { USER_KEY } from './bank-accounts';

export function useImportPreview() {
    return useMutation({
        mutationFn: importsService.preview,
    });
}

export function useConfirmImport() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: importsService.confirm,
        onSuccess: () => {
            toast.success(i18n.t('imports.toast.confirmed'));
            return Promise.all([
                queryClient.invalidateQueries({ queryKey: ['transactions'] }),
                queryClient.invalidateQueries({ queryKey: ['metrics'] }),
                queryClient.invalidateQueries({ queryKey: [USER_KEY] }),
            ]);
        },
    });
}
