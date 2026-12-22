import { Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { useIsMobile } from '../../../../app/hooks/useIsMobile';
import { useCategory } from './CategoryContext/useCategory';

import Header from '../../../components/Header';
import Button from '../../../components/Button';

export default function CategoryHeader() {
    const { t } = useTranslation();
    const isMobile = useIsMobile();
    const { onOpenCreateModal } = useCategory();

    return (
        <Header
            title={isMobile ? t('categories.titleShort') : t('categories.title')}
            actionComponent={
                <Button onClick={onOpenCreateModal} size="md">
                    <Plus size={15} />
                    <span>{isMobile ? t('common.add') : t('categories.add')}</span>
                </Button>
            }
        />
    );
}
