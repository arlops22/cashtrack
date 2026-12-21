import { Category, Transaction } from '../../../shared/entities';
import { ImportRowDto } from '../dto/import-csv.dto';

export interface ISuggesterSrtategy {
    suggest: (items: ImportRowDto[], categories: Category[]) => Promise<Omit<Transaction, 'id' | 'isFavorite'>[]>;
}
