import { isAxiosError } from 'axios';

import i18n from '../i18n';

interface ApiErrorBody {
    error?: string;
    details?: Record<string, string[]>;
}

const ROW_KEY = /^row (\d+)$/;

function formatKey(key: string) {
    const row = key.match(ROW_KEY);
    if (row) return i18n.t('imports.errors.row', { row: row[1] });
    if (key === 'file') return i18n.t('imports.errors.file');
    return key;
}

export function getApiErrorMessages(error: unknown): string[] {
    if (!isAxiosError<ApiErrorBody>(error) || !error.response) {
        return [i18n.t('imports.errors.generic')];
    }

    const { status, data } = error.response;

    if (status === 503) return [i18n.t('imports.errors.aiUnavailable')];

    if (data?.details) {
        return Object.entries(data.details).flatMap(([key, messages]) =>
            messages.map(message => `${formatKey(key)}: ${message}`),
        );
    }

    return [data?.error ?? i18n.t('imports.errors.generic')];
}
