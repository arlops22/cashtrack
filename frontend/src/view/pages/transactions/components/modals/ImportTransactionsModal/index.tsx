import { useTranslation } from 'react-i18next';

import { useTransaction } from '../../TransactionContext/useTransaction';
import { useImportTransactionsController } from './useImportTransactionsController';

import UploadStep from './steps/UploadStep';
import ReviewStep from './steps/ReviewStep';
import Modal from '../../../../../components/Modal';

export default function ImportTransactionsModal() {
    const { t } = useTranslation();
    const { isImportModalOpen } = useTransaction();
    const {
        step,
        accountId,
        setAccountId,
        file,
        errors,
        isPreviewing,
        handleFileChange,
        handleProceed,
        handleClose,
        register,
        control,
        formErrors,
        fields,
        remove,
        total,
        categoryOptions,
        isConfirming,
        handleConfirm,
    } = useImportTransactionsController();

    return (
        <Modal
            open={isImportModalOpen}
            onClose={handleClose}
            title={step === 'upload' ? t('imports.upload.title') : t('imports.review.title')}
            size={step === 'upload' ? 'lg' : 'xl'}
        >
            {step === 'upload' ? (
                <UploadStep
                    accountId={accountId}
                    onAccountChange={setAccountId}
                    file={file}
                    onFileChange={handleFileChange}
                    errors={errors}
                    isLoading={isPreviewing}
                    onCancel={handleClose}
                    onProceed={handleProceed}
                />
            ) : (
                <ReviewStep
                    register={register}
                    control={control}
                    errors={formErrors}
                    fields={fields}
                    remove={remove}
                    total={total}
                    categoryOptions={categoryOptions}
                    isLoading={isConfirming}
                    onCancel={handleClose}
                    onSubmit={handleConfirm}
                />
            )}
        </Modal>
    );
}
