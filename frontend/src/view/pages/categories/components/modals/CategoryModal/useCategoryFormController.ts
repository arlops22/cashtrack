import { useMemo } from 'react';
import * as z from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';

import { useCreateCategory, useUpdateCategory } from '../../../../../../app/hooks/categories';
import { useCategory } from '../../CategoryContext/useCategory';

const createSchema = (t: TFunction) =>
    z.object({
        name: z.string().trim().min(1, t('validation.categoryName')),
        color: z.string().regex(/^#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/, t('validation.invalidColor')),
    });

type CategorySchema = z.infer<ReturnType<typeof createSchema>>;

export function useCategoryFormController() {
    const { t } = useTranslation();
    const { modal, onCloseModal } = useCategory();

    const schema = useMemo(() => createSchema(t), [t]);

    const {
        register,
        handleSubmit: hookFormSubmit,
        formState: { errors },
        control,
    } = useForm<CategorySchema>({
        values: { name: modal.category?.name ?? '', color: modal.category?.color ?? '#000000' },
        resolver: zodResolver(schema),
    });

    const { mutate: createCategory, isPending: isLoadingCreate } = useCreateCategory();

    const { mutate: updateCategory, isPending: isLoadingUpdate } = useUpdateCategory();

    const handleSubmit = hookFormSubmit(data => {
        if (modal.category) {
            updateCategory({ id: modal.category.id, ...data }, { onSuccess: onCloseModal });
        } else {
            createCategory(data, { onSuccess: onCloseModal });
        }
    });

    return { register, errors, handleSubmit, isPending: isLoadingCreate || isLoadingUpdate, control };
}
