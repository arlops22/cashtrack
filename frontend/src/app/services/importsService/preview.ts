import type { ImportPreviewItem } from '../../entities/ImportPreviewItem';
import { httpClient } from '../http-client';

interface PreviewParams {
    bankAccountId: number;
    file: File;
}

export async function preview({ bankAccountId, file }: PreviewParams) {
    const formData = new FormData();
    formData.append('file', file);

    const { data } = await httpClient.post<ImportPreviewItem[]>(
        `/bank-accounts/${bankAccountId}/imports/preview`,
        formData,
    );
    return data;
}
