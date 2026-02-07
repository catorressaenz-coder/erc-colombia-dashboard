import { formatNumber, formatRate } from '../../utils/formatters';

export function MapTooltip({ data, position }) {
  if (!data) return null;

  return (
    <div
      className="fixed z-50 bg-[#16213e] border border-gray-600 rounded-lg p-4 shadow-xl pointer-events-none"
      style={{
        left: position.x + 15,
        top: position.y + 15,
        transform: 'translateY(-50%)'
      }}
    >
      <div className="flex items-center gap-2 mb-2">
        <div
          className="w-3 h-3 rounded-full"
          style={{ backgroundColor: data.color }}
        />
        <h4 className="text-white font-semibold">{data.name}</h4>
      </div>

      <p className="text-xs text-gray-400 mb-3">{data.label}</p>

      <div className="space-y-2 text-sm">
        <div className="flex justify-between gap-4">
          <span className="text-gray-400">Pacientes:</span>
          <span className="text-white font-medium">
            {formatNumber(data.totalPacientes)}
          </span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-gray-400">Mortalidad:</span>
          <span className={data.isCriticalMort ? 'text-red-400 font-medium' : 'text-white'}>
            {formatRate(data.avgMortalidad)}
          </span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-gray-400">Prevalencia:</span>
          <span className={data.isCriticalPrev ? 'text-blue-400 font-medium' : 'text-white'}>
            {formatRate(data.avgPrevalencia)}
          </span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-gray-400">Incidencia:</span>
          <span className={data.isCriticalInc ? 'text-yellow-400 font-medium' : 'text-white'}>
            {formatRate(data.avgIncidencia)}
          </span>
        </div>
      </div>

      <p className="text-xs text-gray-500 mt-3">
        Click para filtrar por este departamento
      </p>
    </div>
  );
}

export default MapTooltip;
