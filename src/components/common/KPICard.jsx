import { cn } from '../../utils/cn';

export function KPICard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  trendValue,
  className,
  valueClassName,
  loading = false
}) {
  if (loading) {
    return (
      <div className={cn('card animate-pulse', className)}>
        <div className="h-4 bg-gray-700 rounded w-24 mb-2" />
        <div className="h-8 bg-gray-700 rounded w-32 mb-2" />
        <div className="h-3 bg-gray-700 rounded w-20" />
      </div>
    );
  }

  return (
    <div className={cn('card card-hover', className)}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm text-gray-400 mb-1">{title}</p>
          <p className={cn('text-2xl font-bold text-white', valueClassName)}>
            {value}
          </p>
          {subtitle && (
            <p className="text-xs text-gray-500 mt-1">{subtitle}</p>
          )}
          {trend && (
            <div className={cn(
              'flex items-center mt-2 text-sm',
              trend === 'up' ? 'text-red-400' : trend === 'down' ? 'text-green-400' : 'text-gray-400'
            )}>
              <span className="mr-1">
                {trend === 'up' ? '↑' : trend === 'down' ? '↓' : '→'}
              </span>
              <span>{trendValue}</span>
            </div>
          )}
        </div>
        {Icon && (
          <div className="p-3 rounded-lg bg-opacity-20 bg-blue-500">
            <Icon className="w-6 h-6 text-blue-400" />
          </div>
        )}
      </div>
    </div>
  );
}

export default KPICard;
