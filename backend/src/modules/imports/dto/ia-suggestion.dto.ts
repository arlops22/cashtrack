import z from 'zod';

export const suggestionsSchema = z.array(
    z.object({
        index: z.number().int(),
        categoryId: z.number().int().nullable(),
    }),
);

export type IASuggestionDto = z.infer<typeof suggestionsSchema>;
