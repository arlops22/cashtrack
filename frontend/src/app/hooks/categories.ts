import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

import i18n from '../i18n';
import { categoriesService } from '../services/categoriesService';

const CATEGORY_KEY = 'categories';

export function useCategories() {
    const { data, isLoading } = useQuery({
        queryKey: [CATEGORY_KEY],
        queryFn: categoriesService.get,
    });

    return { categories: data ?? [], isLoading };
}

export function useCreateCategory() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: categoriesService.create,
        onSuccess: () => {
            toast.success(i18n.t('categories.toast.created'));
            return queryClient.invalidateQueries({ queryKey: [CATEGORY_KEY] });
        },
    });
}

export function useUpdateCategory() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: categoriesService.update,
        onSuccess: () => {
            toast.success(i18n.t('categories.toast.updated'));
            return queryClient.invalidateQueries({ queryKey: [CATEGORY_KEY] });
        },
    });
}

export function useDeleteCategory() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: categoriesService.delete,
        onSuccess: () => {
            toast.success(i18n.t('categories.toast.deleted'));
            return queryClient.invalidateQueries({ queryKey: [CATEGORY_KEY] });
        },
    });
}
