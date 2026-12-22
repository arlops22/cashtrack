import {
    Controller,
    type Control,
    type FieldArrayWithId,
    type FieldErrors,
    type UseFieldArrayRemove,
    type UseFormRegister,
} from 'react-hook-form';
import { NumericFormat } from 'react-number-format';
import { Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { formatCurrency, getCurrencyInputFormat } from '../../../../../../../app/utils';
import type { ReviewSchema } from '../useImportTransactionsController';

import {
    Table,
    TableBody,
    TableCell,
    TableDatePicker,
    TableHead,
    TableHeader,
    TableInput,
    TableRow,
    TableSelect,
} from '../../../../../../components/ui/Table';
import Button from '../../../../../../components/Button';

type TProps = {
    register: UseFormRegister<ReviewSchema>;
    control: Control<ReviewSchema>;
    errors: FieldErrors<ReviewSchema>;
    fields: FieldArrayWithId<ReviewSchema, 'transactions'>[];
    remove: UseFieldArrayRemove;
    total: number;
    categoryOptions: { value: string | number; label: string }[];
    isLoading: boolean;
    onCancel: () => void;
    onSubmit: React.SubmitEventHandler<HTMLFormElement>;
};

export default function ReviewStep(props: TProps) {
    const { register, control, errors, fields, remove, total, categoryOptions, isLoading, onCancel, onSubmit } = props;
    const { t } = useTranslation();

    return (
        <form onSubmit={onSubmit} className="space-y-4">
            <div className="flex items-center justify-between text-gray-700">
                <span>{t('imports.review.count', { count: fields.length })}</span>
                <span className="font-medium">
                    {t('imports.review.total')}: {formatCurrency(total)}
                </span>
            </div>

            <div className="max-h-[50vh] overflow-y-auto">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="min-w-48">{t('common.name')}</TableHead>
                            <TableHead className="min-w-40">{t('common.date')}</TableHead>
                            <TableHead className="min-w-40">{t('common.amount')}</TableHead>
                            <TableHead className="min-w-48">{t('common.category')}</TableHead>
                            <TableHead className="w-12" />
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {fields.map((field, index) => (
                            <TableRow key={field.id}>
                                <TableCell>
                                    <TableInput
                                        aria-label={t('common.name')}
                                        error={errors.transactions?.[index]?.name?.message}
                                        {...register(`transactions.${index}.name`)}
                                    />
                                </TableCell>
                                <TableCell>
                                    <Controller
                                        control={control}
                                        name={`transactions.${index}.createdAt`}
                                        render={({ field: { value, onChange } }) => (
                                            <TableDatePicker
                                                value={value}
                                                onChange={onChange}
                                                error={errors.transactions?.[index]?.createdAt?.message}
                                            />
                                        )}
                                    />
                                </TableCell>
                                <TableCell>
                                    <Controller
                                        control={control}
                                        name={`transactions.${index}.amount`}
                                        render={({ field: { value, onChange } }) => (
                                            <NumericFormat
                                                customInput={TableInput}
                                                aria-label={t('common.amount')}
                                                {...getCurrencyInputFormat()}
                                                decimalScale={2}
                                                fixedDecimalScale
                                                allowNegative={false}
                                                onValueChange={values => onChange(values.floatValue)}
                                                value={value ?? ''}
                                                error={errors.transactions?.[index]?.amount?.message}
                                            />
                                        )}
                                    />
                                </TableCell>
                                <TableCell>
                                    <Controller
                                        control={control}
                                        name={`transactions.${index}.categoryId`}
                                        render={({ field: { value, onChange } }) => (
                                            <TableSelect
                                                aria-label={t('common.category')}
                                                options={categoryOptions}
                                                value={value}
                                                onChange={onChange}
                                            />
                                        )}
                                    />
                                </TableCell>
                                <TableCell>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        color="secondary"
                                        size="icon"
                                        aria-label={t('common.delete')}
                                        onClick={() => remove(index)}
                                    >
                                        <Trash2 />
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>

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
                <Button size="md" type="submit" isLoading={isLoading} disabled={fields.length === 0}>
                    {t('imports.review.confirm')}
                </Button>
            </div>
        </form>
    );
}
