import type { Transaction } from '../../entities/Transaction';
import { httpClient } from '../http-client';

export interface ConfirmImportItem {
    name: string;
    amount: number;
    createdAt: string;
    type: Transaction['type'];
    method: Transaction['method'];
    categoryId: number | null;
}

interface ConfirmParams {
    bankAccountId: number;
    transactions: ConfirmImportItem[];
}

export async function confirm({ bankAccountId, transactions }: ConfirmParams) {
    const { data } = await httpClient.post(`/bank-accounts/${bankAccountId}/imports/confirm`, { transactions });
    return data;
}
