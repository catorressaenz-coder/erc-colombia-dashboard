import { cn } from '../../utils/cn';

export function Loader({ className, size = 'md', text = 'Cargando...' }) {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12'
  };

  return (
    <div className={cn('flex flex-col items-center justify-center', className)}>
      <div
        className={cn(
          'animate-spin rounded-full border-2 border-gray-600 border-t-blue-500',
          sizeClasses[size]
        )}
      />
      {text && <p className="mt-2 text-sm text-gray-400">{text}</p>}
    </div>
  );
}

export function SkeletonCard({ className }) {
  return (
    <div className={cn('card animate-pulse', className)}>
      <div className="h-4 bg-gray-700 rounded w-3/4 mb-4" />
      <div className="h-8 bg-gray-700 rounded w-1/2 mb-2" />
      <div className="h-4 bg-gray-700 rounded w-1/4" />
    </div>
  );
}

export function SkeletonChart({ className, height = 200 }) {
  return (
    <div className={cn('card animate-pulse', className)}>
      <div className="h-4 bg-gray-700 rounded w-32 mb-4" />
      <div
        className="bg-gray-700 rounded"
        style={{ height: `${height}px` }}
      />
    </div>
  );
}

export function FullPageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#1a1a2e]">
      <Loader size="lg" text="Cargando datos epidemiológicos..." />
    </div>
  );
}

export default Loader;
