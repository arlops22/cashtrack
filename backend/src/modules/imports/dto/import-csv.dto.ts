import * as z from 'zod';

import { TransactionTypeEnum } from '../../transactions/enum/transaction-type';
import { PaymentMethodEnum } from '../../transactions/enum/payment-method';

export const importRowSchema = z
    .object({
        title: z.string().nonempty('Must not be empty'),
        date: z.coerce.date(),
        amount: z
            .string()
            .nonempty('Must not be empty')
            .transform(value => Number(value.replace(/\./g, '').replace(',', '.')))
            .pipe(z.number('Invalid amount').nonnegative('Must not be negative')),
    })
    .transform(row => ({
        name: row.title,
        amount: row.amount,
        createdAt: row.date,
        type: TransactionTypeEnum.EXPENSE,
        method: PaymentMethodEnum.CREDIT,
    }));

export const importCsvSchema = z
    .array(importRowSchema)
    .min(1, 'CSV must have at least one row')
    .max(100, 'CSV must have at most 100 rows');

export type ImportRowDto = z.infer<typeof importRowSchema>;
