import { Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { useIsMobile } from '../../../../app/hooks/useIsMobile';
import { useBankAccount } from './BankAccountContext/useBankAccount';

import Header from '../../../components/Header';
import Button from '../../../components/Button';

export default function BankAccountHeader() {
    const { t } = useTranslation();
    const isMobile = useIsMobile();
    const { onOpenCreateModal } = useBankAccount();

    return (
        <Header
            title={isMobile ? t('bankAccounts.titleShort') : t('bankAccounts.title')}
            actionComponent={
                <Button onClick={onOpenCreateModal} size="md">
                    <Plus size={15} />
                    <span>{isMobile ? t('common.add') : t('bankAccounts.add')}</span>
                </Button>
            }
        />
    );
}
