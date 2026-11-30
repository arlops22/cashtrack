import { CircleX, Edit } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import type { Category } from '../../../../app/entities/Category';

import { useCategory } from './CategoryContext/useCategory';

import DataTable from '../../../components/DataTable';
import Button from '../../../components/Button';
import EmptyList from '../../../components/EmptyList';
import Typography from '../../../components/Typography';

export default function CategoryDataTable() {
    const { t } = useTranslation();
    const { categories, isLoadingCategories, onOpenDeleteModal, onOpenEditModal, onOpenCreateModal } = useCategory();

    const columns = [
        {
            id: 'name',
            header: t('common.name'),
            cell: (row: Category) => (
                <div className="flex items-center gap-2">
                    <span className="aspect-square h-5 rounded-full" style={{ backgroundColor: row.color }} />
                    <Typography>{row.name}</Typography>
                </div>
            ),
        },
        {
            id: 'action',
            header: t('common.actions'),
            className: 'w-[100px]',
            cell: (row: Category) => (
                <div className="flex items-center gap-1">
                    <Button onClick={() => onOpenEditModal(row)} size="icon" variant="ghost" color="secondary">
                        <Edit />
                    </Button>
                    <Button onClick={() => onOpenDeleteModal(row)} size="icon" color="error" variant="ghost">
                        <CircleX />
                    </Button>
                </div>
            ),
        },
    ];

    return (
        <DataTable
            isLoading={isLoadingCategories}
            columns={columns}
            data={categories}
            emptyComponent={
                <EmptyList
                    title={t('categories.empty.title')}
                    description={t('categories.empty.description')}
                    actionLabel={t('categories.add')}
                    onClickAction={onOpenCreateModal}
                />
            }
        />
    );
}
