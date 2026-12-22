import { useState } from 'react';
import * as PopoverPrimitive from '@radix-ui/react-popover';
import * as SelectPrimitive from '@radix-ui/react-select';
import { ChevronDown } from 'lucide-react';
import moment from 'moment';

import { cn } from '../../../../app/utils/cn';
import { tableCellErrorVariants, tableInputVariants, tableItemVariants, tablePopoverVariants } from './table.variants';

import { DatePicker } from '../../DatePicker';

export function Table({ className, ...props }: React.ComponentProps<'table'>) {
    return (
        <div data-slot="table-container" className="relative w-full overflow-x-auto border rounded-sm">
            <table data-slot="table" className={cn('w-full caption-bottom text-sm', className)} {...props} />
        </div>
    );
}

export function TableHeader({ className, ...props }: React.ComponentProps<'thead'>) {
    return <thead data-slot="table-header" className={cn('[&_tr]:border-b', className)} {...props} />;
}

export function TableBody({ className, ...props }: React.ComponentProps<'tbody'>) {
    return <tbody data-slot="table-body" className={cn('[&_tr:last-child]:border-0', className)} {...props} />;
}

export function TableFooter({ className, ...props }: React.ComponentProps<'tfoot'>) {
    return (
        <tfoot
            data-slot="table-footer"
            className={cn('border-t bg-muted/50 font-medium [&>tr]:last:border-b-0', className)}
            {...props}
        />
    );
}

export function TableRow({ className, ...props }: React.ComponentProps<'tr'>) {
    return (
        <tr
            data-slot="table-row"
            className={cn(
                'border-b transition-colors even:bg-muted/50 has-aria-expanded:bg-muted/50 data-[state=selected]:bg-muted',
                className,
            )}
            {...props}
        />
    );
}

export function TableHead({ className, ...props }: React.ComponentProps<'th'>) {
    return (
        <th
            data-slot="table-head"
            className={cn(
                'h-10 px-2 text-left align-middle font-medium whitespace-nowrap text-foreground [&:has([role=checkbox])]:pr-0',
                className,
            )}
            {...props}
        />
    );
}

export function TableCell({ className, ...props }: React.ComponentProps<'td'>) {
    return (
        <td
            data-slot="table-cell"
            className={cn('p-2 align-middle whitespace-nowrap [&:has([role=checkbox])]:pr-0', className)}
            {...props}
        />
    );
}

function TableCellError({ message }: { message?: string }) {
    if (!message) return null;

    return (
        <p role="alert" className={tableCellErrorVariants()}>
            {message}
        </p>
    );
}

export function TableInput({ className, error, ...props }: React.ComponentProps<'input'> & { error?: string }) {
    return (
        <div>
            <input
                data-slot="table-input"
                type="text"
                aria-invalid={Boolean(error) || undefined}
                className={cn(tableInputVariants({ invalid: Boolean(error) }), className)}
                {...props}
            />
            <TableCellError message={error} />
        </div>
    );
}

type TableDatePickerProps = {
    value?: Date;
    onChange: (date?: Date) => void;
    error?: string;
};

export function TableDatePicker({ value, onChange, error }: TableDatePickerProps) {
    const [open, setOpen] = useState(false);

    return (
        <div>
            <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
                <PopoverPrimitive.Trigger asChild>
                    <button
                        data-slot="table-date-picker"
                        type="button"
                        className={tableInputVariants({ invalid: Boolean(error), kind: 'button' })}
                    >
                        {value ? moment(value).format('DD/MM/YYYY') : '—'}
                    </button>
                </PopoverPrimitive.Trigger>

                <PopoverPrimitive.Portal>
                    <PopoverPrimitive.Content sideOffset={4} align="start" className={tablePopoverVariants()}>
                        <DatePicker
                            value={value ?? new Date()}
                            onChange={date => {
                                onChange(date);
                                setOpen(false);
                            }}
                        />
                    </PopoverPrimitive.Content>
                </PopoverPrimitive.Portal>
            </PopoverPrimitive.Root>
            <TableCellError message={error} />
        </div>
    );
}

type TableSelectProps = {
    value: string;
    onChange: (value: string) => void;
    options: { value: string | number; label: string }[];
    'aria-label': string;
};

export function TableSelect({ value, onChange, options, 'aria-label': ariaLabel }: TableSelectProps) {
    return (
        <SelectPrimitive.Root value={value} onValueChange={onChange}>
            <SelectPrimitive.Trigger
                data-slot="table-select"
                aria-label={ariaLabel}
                className={tableInputVariants({ kind: 'select' })}
            >
                <span className="block min-w-0 flex-1 truncate">
                    {options.find(option => option.value.toString() === value)?.label}
                </span>
                <SelectPrimitive.Icon>
                    <ChevronDown className="size-4 shrink-0 text-gray-700" />
                </SelectPrimitive.Icon>
            </SelectPrimitive.Trigger>

            <SelectPrimitive.Portal>
                <SelectPrimitive.Content
                    position="popper"
                    sideOffset={4}
                    className={tablePopoverVariants({ size: 'select' })}
                >
                    <SelectPrimitive.Viewport className="max-h-64 p-1">
                        {options.map(option => (
                            <SelectPrimitive.Item
                                key={option.value}
                                value={option.value.toString()}
                                className={tableItemVariants()}
                            >
                                <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
                            </SelectPrimitive.Item>
                        ))}
                    </SelectPrimitive.Viewport>
                </SelectPrimitive.Content>
            </SelectPrimitive.Portal>
        </SelectPrimitive.Root>
    );
}
