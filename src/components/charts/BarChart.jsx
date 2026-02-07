import {
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts';
import { cn } from '../../utils/cn';
import { formatNumber, formatCompactNumber } from '../../utils/formatters';

const DEFAULT_COLOR = '#3B82F6';

// Custom tick para truncar nombres largos con tooltip
function TruncatedTick({ x, y, payload, width }) {
  const maxChars = Math.max(12, Math.floor((width || 120) / 7));
  const text = payload.value || '';
  const truncated = text.length > maxChars ? text.slice(0, maxChars) + '...' : text;

  return (
    <g transform={`translate(${x},${y})`}>
      <title>{text}</title>
      <text
        x={0}
        y={0}
        dy={4}
        textAnchor="end"
        fill="#9CA3AF"
        fontSize={11}
      >
        {truncated}
      </text>
    </g>
  );
}

export function HorizontalBarChart({
  data,
  title,
  color = DEFAULT_COLOR,
  className,
  height = 300,
  dataKey = 'value',
  nameKey = 'name',
  showValues = true,
  maxItems = 10,
  leftMargin = 120
}) {
  if (!data || data.length === 0) {
    return (
      <div className={cn('card', className)}>
        {title && <h3 className="text-lg font-semibold text-white mb-4">{title}</h3>}
        <div className="flex items-center justify-center h-48 text-gray-400">
          No hay datos disponibles
        </div>
      </div>
    );
  }

  const displayData = data.slice(0, maxItems);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      // Find the full name from data
      const item = displayData.find(d => d[nameKey] === label);
      return (
        <div className="bg-[#16213e] border border-gray-600 rounded-lg p-3 shadow-xl max-w-xs">
          <p className="text-white font-medium break-words">{item ? item[nameKey] : label}</p>
          <p className="text-blue-400">{formatNumber(payload[0].value, 2)}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className={cn('card', className)}>
      {title && <h3 className="text-lg font-semibold text-white mb-4">{title}</h3>}
      <ResponsiveContainer width="100%" height={height}>
        <RechartsBarChart
          data={displayData}
          layout="vertical"
          margin={{ top: 5, right: 30, left: leftMargin, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" horizontal={false} />
          <XAxis
            type="number"
            stroke="#9CA3AF"
            tickFormatter={formatCompactNumber}
            axisLine={{ stroke: '#374151' }}
          />
          <YAxis
            type="category"
            dataKey={nameKey}
            stroke="#9CA3AF"
            width={leftMargin - 10}
            tick={<TruncatedTick width={leftMargin - 10} />}
            axisLine={{ stroke: '#374151' }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Bar
            dataKey={dataKey}
            fill={color}
            radius={[0, 4, 4, 0]}
            label={showValues ? {
              position: 'right',
              fill: '#9CA3AF',
              fontSize: 11,
              formatter: formatCompactNumber
            } : false}
          />
        </RechartsBarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function VerticalBarChart({
  data,
  title,
  color = DEFAULT_COLOR,
  colors,
  className,
  height = 300,
  dataKey = 'value',
  nameKey = 'name',
  showGrid = true
}) {
  if (!data || data.length === 0) {
    return (
      <div className={cn('card', className)}>
        {title && <h3 className="text-lg font-semibold text-white mb-4">{title}</h3>}
        <div className="flex items-center justify-center h-48 text-gray-400">
          No hay datos disponibles
        </div>
      </div>
    );
  }

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#16213e] border border-gray-600 rounded-lg p-3 shadow-xl">
          <p className="text-white font-medium">{label}</p>
          <p className="text-blue-400">{formatNumber(payload[0].value, 2)}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className={cn('card', className)}>
      {title && <h3 className="text-lg font-semibold text-white mb-4">{title}</h3>}
      <ResponsiveContainer width="100%" height={height}>
        <RechartsBarChart
          data={data}
          margin={{ top: 20, right: 20, left: 20, bottom: 60 }}
        >
          {showGrid && (
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
          )}
          <XAxis
            dataKey={nameKey}
            stroke="#9CA3AF"
            tick={{ fontSize: 11, angle: -45, textAnchor: 'end' }}
            height={60}
            axisLine={{ stroke: '#374151' }}
          />
          <YAxis
            stroke="#9CA3AF"
            tickFormatter={formatCompactNumber}
            axisLine={{ stroke: '#374151' }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Bar dataKey={dataKey} radius={[4, 4, 0, 0]}>
            {data.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={colors ? colors[index % colors.length] : color}
              />
            ))}
          </Bar>
        </RechartsBarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default HorizontalBarChart;
