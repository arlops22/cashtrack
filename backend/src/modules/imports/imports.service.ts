import { CsvError, parse } from 'csv-parse/sync';

import { ValidationError } from '../../shared/errors';
import { ICategoriesRepository } from '../categories/interface/categories-repository';
import { ISuggesterStategy } from './interface/import-suggester.interface';
import { importCsvSchema, ImportRowDto } from './dto/import-csv.dto';

export class ImportsService {
    constructor(
        private readonly aiSuggester: ISuggesterStategy,
        private readonly categoryRepo: ICategoriesRepository,
    ) {}

    async getTransactionsPreview(file: Buffer<ArrayBufferLike>, userId: number) {
        const categories = await this.categoryRepo.findMany(userId);

        const records = this.parseCsv(file);
        const result = this.validateRows(records);

        return this.aiSuggester.suggest(result, categories);
    }

    private parseCsv(file: Buffer<ArrayBufferLike>): ImportRowDto[] {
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

    private validateRows(records: ImportRowDto[]) {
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
