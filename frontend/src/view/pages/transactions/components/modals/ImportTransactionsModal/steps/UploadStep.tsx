import { useTranslation } from 'react-i18next';

import { useTransaction } from '../../../TransactionContext/useTransaction';

import Button from '../../../../../../components/Button';
import FileDropzone from '../../../../../../components/FileDropzone';
import Select from '../../../../../../components/Select';

type TProps = {
    accountId: string;
    onAccountChange: (accountId: string) => void;
    file: File | null;
    onFileChange: (file: File | null) => void;
    errors: string[];
    isLoading: boolean;
    onCancel: () => void;
    onProceed: () => void;
};

export default function UploadStep(props: TProps) {
    const { accountId, onAccountChange, file, onFileChange, errors, isLoading, onCancel, onProceed } = props;
    const { t } = useTranslation();
    const { accounts } = useTransaction();

    return (
        <div className="space-y-4">
            <p className="text-gray-700">{t('imports.upload.description')}</p>

            <Select
                placeholder={t('imports.upload.account')}
                value={accountId}
                onChange={value => onAccountChange(value)}
                options={accounts.map(account => ({ value: account.id.toString(), label: account.name }))}
            />

            <FileDropzone file={file} onChange={onFileChange} error={errors} />

            <p className="text-xs text-gray-700">{t('imports.upload.columns')}</p>

            <div className="flex justify-end gap-2">
                <Button
                    size="md"
                    type="button"
                    variant="outlined"
                    color="secondary"
                    onClick={onCancel}
                    disabled={isLoading}
                >
                    {t('common.cancel')}
                </Button>
                <Button
                    size="md"
                    type="button"
                    onClick={onProceed}
                    isLoading={isLoading}
                    disabled={!file || !accountId}
                >
                    {t('imports.upload.proceed')}
                </Button>
            </div>
        </div>
    );
}
