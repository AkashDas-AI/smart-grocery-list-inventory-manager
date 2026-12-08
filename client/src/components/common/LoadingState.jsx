import { Spinner } from '../ui';
import { cn } from '../../utils/cn';

export function LoadingState({
  label = 'Loading content...',
  className = '',
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-3 rounded-xl border border-border-subtle bg-surface-card px-6 py-12 text-center',
        className
      )}
    >
      <Spinner size="lg" label={label} />
      <p className="text-sm font-medium text-text-secondary">{label}</p>
    </div>
  );
}

export default LoadingState;
