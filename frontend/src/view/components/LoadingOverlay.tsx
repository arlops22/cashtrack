import { cn } from '../../app/utils/cn';

import Spinner from './Spinner';
import Typography from './Typography';

type TProps = {
    message?: string;
    className?: string;
};

export default function LoadingOverlay({ message, className }: TProps) {
    return (
        <div
            role="status"
            aria-live="polite"
            className={cn(
                'absolute inset-0 z-20 flex flex-col items-center justify-center p-4 gap-4 bg-white/85 supports-backdrop-filter:backdrop-blur-xs rounded-lg border-2 border-dashed border-primary',
                className,
            )}
        >
            <Spinner variant="static" color="primary" thickness="thick" className="h-fit" size={48} />
            {message && (
                <Typography variant="body-md" className="max-w-xs text-center" color="gray-700">
                    {message}
                </Typography>
            )}
        </div>
    );
}
