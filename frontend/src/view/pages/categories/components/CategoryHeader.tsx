import { Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { useCategory } from './CategoryContext/useCategory';

import Header from '../../../components/Header';
import Button from '../../../components/Button';

export default function CategoryHeader() {
    const { t } = useTranslation();
    const { onOpenCreateModal } = useCategory();

    return (
        <Header
            title={t('categories.title')}
            actionComponent={
                <Button onClick={onOpenCreateModal} size="md">
                    <Plus size={15} />
                    <span>{t('categories.add')}</span>
                </Button>
            }
        />
    );
}
