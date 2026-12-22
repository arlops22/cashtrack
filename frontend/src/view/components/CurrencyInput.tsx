import { NumberFormatBase, type NumberFormatBaseProps } from 'react-number-format';

import { formatCurrency } from '../../app/utils';

const MAX_DIGITS = 13;

type CurrencyInputProps = Omit<
    NumberFormatBaseProps,
    'format' | 'removeFormatting' | 'getCaretBoundary' | 'value' | 'onValueChange' | 'valueIsNumericString'
> & {
    value?: number;
    onValueChange?: (value: number | undefined) => void;
    error?: string;
};

function format(digits: string) {
    if (!digits) return '';
    return formatCurrency(Number(digits) / 100);
}

function removeFormatting(text: string) {
    return text.replace(/\D/g, '').replace(/^0+/, '').slice(0, MAX_DIGITS);
}

function getCaretBoundary(formatted: string) {
    return Array.from({ length: formatted.length + 1 }, (_, i) => i === formatted.length);
}

export default function CurrencyInput({ value, onValueChange, ...props }: CurrencyInputProps) {
    const centsString = value == null ? '' : String(Math.round(value * 100));

    return (
        <NumberFormatBase
            {...props}
            inputMode="numeric"
            valueIsNumericString
            value={centsString}
            format={format}
            removeFormatting={removeFormatting}
            getCaretBoundary={getCaretBoundary}
            onValueChange={({ value: digits }) => onValueChange?.(digits ? Number(digits) / 100 : undefined)}
        />
    );
}
