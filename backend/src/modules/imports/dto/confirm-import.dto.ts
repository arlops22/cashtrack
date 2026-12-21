import * as z from 'zod';

import { createTransactionDtoSchema } from '../../transactions/dto';

const importItemSchema = createTransactionDtoSchema.omit({ isFavorite: true }).extend({
    type: z.literal('EXPENSE'),
    method: z.literal('CREDIT'),
});

export const confirmImportDtoSchema = z.object({
    transactions: z.array(importItemSchema).min(1).max(100),
});

export type ConfirmImportDto = z.infer<typeof confirmImportDtoSchema>;
