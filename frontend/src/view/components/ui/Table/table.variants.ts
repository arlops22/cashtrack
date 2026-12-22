import { cva } from 'class-variance-authority';

export const tableInputVariants = cva(
    'w-full min-w-0 rounded-md border bg-transparent px-2 py-1.5 text-sm text-left outline-none transition-colors focus:bg-white data-[state=open]:bg-white',
    {
        variants: {
            invalid: {
                true: 'border-destructive',
                false: 'border-transparent hover:border-gray-300 focus:border-gray-800 data-[state=open]:border-gray-800',
            },
            kind: {
                input: '',
                button: 'cursor-pointer',
                select: 'flex cursor-pointer items-center justify-between gap-2',
            },
        },
        defaultVariants: { invalid: false, kind: 'input' },
    },
);

export const tablePopoverVariants = cva(
    'z-50 rounded-lg bg-popover text-sm text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-hidden duration-100 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95',
    {
        variants: {
            size: {
                default: 'w-72',
                select: 'w-(--radix-select-trigger-width) min-w-40 overflow-hidden',
            },
        },
        defaultVariants: { size: 'default' },
    },
);

export const tableItemVariants = cva(
    'relative flex w-full cursor-pointer items-center rounded-md px-2 py-1.5 text-sm outline-hidden select-none focus:bg-accent focus:text-accent-foreground',
);

export const tableCellErrorVariants = cva('mt-0.5 px-2 text-xs text-destructive whitespace-normal');
