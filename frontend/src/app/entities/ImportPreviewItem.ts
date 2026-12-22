import type { Transaction } from './Transaction';

export type ImportPreviewItem = Omit<Transaction, 'id' | 'isFavorite'>;
