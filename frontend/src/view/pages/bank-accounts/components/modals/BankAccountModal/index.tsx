import { Controller } from 'react-hook-form';
import { NumericFormat } from 'react-number-format';
import { useTranslation } from 'react-i18next';

import { getCurrencyInputFormat } from '../../../../../../app/utils';

import { useAccountFormController } from './useAccountFormController';
import { useBankAccount } from '../../BankAccountContext/useBankAccount';

import Modal from '../../../../../components/Modal';
import Input from '../../../../../components/Input';
import Button from '../../../../../components/Button';
import Select from '../../../../../components/Select';
import ColorPickerField from '../../../../../components/ColorPickerField';

export default function BankAccountModal() {
    const { t } = useTranslation();
    const { modal, onCloseModal } = useBankAccount();
    const { handleSubmit, register, errors, isPending, control } = useAccountFormController();

    return (
        <Modal
            open={modal.type === 'create' || modal.type === 'edit'}
            onClose={onCloseModal}
            title={modal.account ? t('bankAccounts.modal.editTitle') : t('bankAccounts.modal.createTitle')}
        >
            <form onSubmit={handleSubmit}>
                <Input
                    type="text"
                    placeholder={t('common.name')}
                    className="mb-4"
                    error={errors.name?.message}
                    {...register('name')}
                />
                <Controller
                    control={control}
                    name="type"
                    render={({ field: { onChange, value, ...fieldProps } }) => (
                        <Select
                            placeholder={t('common.type')}
                            className="mb-4"
                            error={errors.type?.message}
                            options={[
                                {
                                    value: 'CHECKING',
                                    label: t('accountTypes.CHECKING'),
                                },
                                {
                                    value: 'INVESTMENT',
                                    label: t('accountTypes.INVESTMENT'),
                                },
                                {
                                    value: 'SAVING',
                                    label: t('accountTypes.SAVING'),
                                },
                            ]}
                            onChange={onChange}
                            value={value}
                            {...fieldProps}
                        />
                    )}
                />

                {!modal.account && (
                    <Controller
                        name="initialBalance"
                        control={control}
                        render={({ field }) => (
                            <NumericFormat
                                className="mb-4"
                                placeholder={t('bankAccounts.modal.initialBalance')}
                                customInput={Input}
                                value={field.value}
                                onValueChange={values => field.onChange(values.floatValue)}
                                {...getCurrencyInputFormat()}
                                decimalScale={2}
                                fixedDecimalScale
                                allowNegative={false}
                            />
                        )}
                    />
                )}

                <Controller
                    name="color"
                    control={control}
                    render={({ field }) => (
                        <ColorPickerField className="mb-8" value={field.value} onChange={field.onChange} />
                    )}
                />

                <Button isLoading={isPending} className="w-full" type="submit">
                    {t('bankAccounts.modal.submit')}
                </Button>
            </form>
        </Modal>
    );
}
