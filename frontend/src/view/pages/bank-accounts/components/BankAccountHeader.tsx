import { Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { useBankAccount } from './BankAccountContext/useBankAccount';

import Header from '../../../components/Header';
import Button from '../../../components/Button';

export default function BankAccountHeader() {
    const { t } = useTranslation();
    const { onOpenCreateModal } = useBankAccount();

    return (
        <Header
            title={t('bankAccounts.title')}
            actionComponent={
                <Button onClick={onOpenCreateModal} size="md">
                    <Plus size={15} />
                    <span>{t('bankAccounts.add')}</span>
                </Button>
            }
        />
    );
}
