import { useTranslation } from 'react-i18next';

import { useBankAccount } from '../BankAccountContext/useBankAccount';

import ConfirmModal from '../../../../components/ConfirmModal';

export default function DeleteAccountModal() {
    const { t } = useTranslation();
    const { modal, onCloseModal, onDeleteAccount, isLoadingDelete } = useBankAccount();

    return (
        <ConfirmModal
            isOpen={modal.type === 'delete'}
            onClose={onCloseModal}
            onConfirm={onDeleteAccount}
            isLoading={isLoadingDelete}
            title={t('bankAccounts.delete.confirm', { name: modal.account?.name ?? '' })}
        />
    );
}
