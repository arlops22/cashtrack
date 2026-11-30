import { useTranslation } from 'react-i18next';

import { useCategory } from '../CategoryContext/useCategory';

import ConfirmModal from '../../../../components/ConfirmModal';

export default function DeleteCategoryModal() {
    const { t } = useTranslation();
    const { modal, onCloseModal, onDeleteCategory, isLoadingDelete } = useCategory();

    return (
        <ConfirmModal
            isOpen={modal.type === 'delete'}
            onClose={onCloseModal}
            onConfirm={onDeleteCategory}
            isLoading={isLoadingDelete}
            title={t('categories.delete.confirm', { name: modal.category?.name ?? '' })}
        />
    );
}
