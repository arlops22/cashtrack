import { CsvError, parse } from 'csv-parse/sync';

import { ValidationError } from '../../shared/errors';
import { ICategoriesRepository } from '../categories/interface/categories-repository';
import { ISuggesterSrtategy } from './interface/import-suggester.interface';
import { ConfirmImportDto, importCsvSchema } from './dto';
import { CreateManyTransactionsService } from '../transactions/services/create-many-transactions.service';

export class ImportsService {
    constructor(
        private readonly aiSuggester: ISuggesterSrtategy,
        private readonly categoryRepo: ICategoriesRepository,
        private readonly createManyTransactionsService: CreateManyTransactionsService,
    ) {}

    confirm(payload: ConfirmImportDto, bankAccountId: number, userId: number) {
        return this.createManyTransactionsService.createMany(
            payload.transactions.map(item => ({ ...item, isFavorite: false })),
            bankAccountId,
            userId,
        );
    }

    async getTransactionsPreview(file: Buffer<ArrayBufferLike>, userId: number) {
        const categories = await this.categoryRepo.findMany(userId);

        const records = this.parseCsv(file);
        const result = this.validateRows(records);

        return this.aiSuggester.suggest(result, categories);
    }

    private parseCsv(file: Buffer<ArrayBufferLike>): unknown[] {
        try {
            return parse(file, {
                columns: true,
                skip_empty_lines: true,
                trim: true,
                bom: true,
                delimiter: ',',
            });
        } catch (error) {
            if (error instanceof CsvError) {
                throw new ValidationError('Invalid CSV', { file: [error.message] });
            }
            throw error;
        }
    }

    private validateRows(records: unknown[]) {
        const parsed = importCsvSchema.safeParse(records);

        if (parsed.success) return parsed.data;

        const details: Record<string, string[]> = {};

        for (const issue of parsed.error.issues) {
            const [index, ...field] = issue.path;

            if (typeof index !== 'number') {
                (details.file ??= []).push(issue.message);
                continue;
            }

            const key = `row ${index + 2}`;
            const prefix = field.length ? `${field.join('.')}: ` : '';
            (details[key] ??= []).push(prefix + issue.message);
        }

        throw new ValidationError('Invalid CSV', details);
    }
}
