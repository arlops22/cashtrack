import { useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { FileText, Upload, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { cn } from '../../app/utils/cn';

import Button from './Button';

type TProps = {
    file: File | null;
    onChange: (file: File | null) => void;
    error?: string | string[];
    className?: string;
};

function formatSize(bytes: number) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function FileDropzone({ file, onChange, error, className }: TProps) {
    const { t } = useTranslation();
    const [rejection, setRejection] = useState<string>();

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        accept: { 'text/csv': ['.csv'] },
        maxFiles: 1,
        multiple: false,
        disabled: Boolean(file),
        onDropAccepted: files => {
            setRejection(undefined);
            onChange(files[0]);
        },
        onDropRejected: () => setRejection(t('imports.dropzone.invalidType')),
    });

    const messages = [rejection, ...(Array.isArray(error) ? error : [error])].filter(Boolean) as string[];
    const invalid = messages.length > 0;

    return (
        <div className={className}>
            {file ? (
                <div
                    className={cn(
                        'flex items-center gap-3 rounded-lg border border-gray-500 p-4',
                        invalid && 'border-destructive',
                    )}
                >
                    <FileText className="size-8 shrink-0 text-gray-700" />
                    <div className="min-w-0 flex-1">
                        <p className="truncate font-medium">{file.name}</p>
                        <p className="text-xs text-gray-700">{formatSize(file.size)}</p>
                    </div>
                    <Button
                        type="button"
                        variant="ghost"
                        color="secondary"
                        size="icon"
                        aria-label={t('imports.dropzone.remove')}
                        onClick={() => {
                            setRejection(undefined);
                            onChange(null);
                        }}
                    >
                        <X />
                    </Button>
                </div>
            ) : (
                <div
                    {...getRootProps()}
                    className={cn(
                        'flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-gray-500 px-4 py-10 text-center transition-all outline-none focus-visible:border-gray-800',
                        isDragActive && 'border-primary bg-primary/5',
                        invalid && 'border-destructive',
                    )}
                >
                    <input {...getInputProps()} />
                    <Upload className="size-8 text-gray-700" />
                    <p className="font-medium">
                        {isDragActive ? t('imports.dropzone.drop') : t('imports.dropzone.idle')}
                    </p>
                    <p className="text-xs text-gray-700">{t('imports.dropzone.hint')}</p>
                </div>
            )}

            {invalid && (
                <ul role="alert" className="mt-2 max-h-32 space-y-1 overflow-y-auto text-xs text-destructive">
                    {messages.map((message, index) => (
                        <li key={index}>{message}</li>
                    ))}
                </ul>
            )}
        </div>
    );
}
