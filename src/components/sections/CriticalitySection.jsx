import { useState, useMemo } from 'react';
import { Info } from 'lucide-react';
import { DataTable } from '../charts/DataTable';
import { useCriticality, CRITICALITY_COLORS, CRITICALITY_LABELS } from '../../hooks/useCriticality';
import { formatNumber, formatRate } from '../../utils/formatters';
import { cn } from '../../utils/cn';
import ColombiaLeafletMap from '../map/ColombiaLeafletMap';

function InfoTooltip({ text }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative inline-block">
      <Info
        className="w-4 h-4 text-gray-400 cursor-help ml-1"
        onMouseEnter={() => setShow(true)}
        onMouseLeave={() => setShow(false)}
      />
      {show && (
        <div className="absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 bg-gray-800 text-white text-xs rounded-lg max-w-xs shadow-xl">
          {text}
          <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-800" />
        </div>
      )}
    </div>
  );
}

const COLOR_OPTIONS = [
  { key: 'MORADO', label: 'Morado: Crítico en todas (Incidencia + Prevalencia + Mortalidad)', color: CRITICALITY_COLORS.MORADO, textColor: '#fff' },
  { key: 'ROJO', label: 'Rojo: Crítico en Mortalidad', color: CRITICALITY_COLORS.ROJO, textColor: '#fff' },
  { key: 'AMARILLO', label: 'Amarillo: Crítico en Incidencia', color: CRITICALITY_COLORS.AMARILLO, textColor: '#000' },
  { key: 'AZUL', label: 'Azul: Crítico en Prevalencia', color: CRITICALITY_COLORS.AZUL, textColor: '#fff' }
];

export function CriticalitySection() {
  const { mapCriticalityData, excelCriticalityData, getRegionSummary } = useCriticality();

  // Estado de selección de criterios de color (por defecto todos activos)
  const [activeColors, setActiveColors] = useState(['MORADO', 'ROJO', 'AMARILLO', 'AZUL']);
  // Color seleccionado para la tabla inferior
  const [selectedTableColor, setSelectedTableColor] = useState('MORADO');
  // Departamento seleccionado en el mapa
  const [selectedDepartment, setSelectedDepartment] = useState(null);

  const toggleColor = (colorKey) => {
    setActiveColors(prev => {
      if (prev.includes(colorKey)) {
        const next = prev.filter(c => c !== colorKey);
        return next.length === 0 ? [colorKey] : next; // Al menos uno activo
      }
      return [...prev, colorKey];
    });
  };

  // Datos de tabla detallada (50 registros del color seleccionado)
  const detailTableData = useMemo(() => {
    return excelCriticalityData[selectedTableColor] || [];
  }, [excelCriticalityData, selectedTableColor]);

  // Resumen por región del color seleccionado
  const regionSummaryData = useMemo(() => {
    return getRegionSummary(selectedTableColor);
  }, [getRegionSummary, selectedTableColor]);

  const detailColumns = useMemo(() => [
    {
      accessorKey: 'departamento',
      header: 'Departamento',
      cell: ({ getValue }) => <span className="font-medium text-white">{getValue()}</span>
    },
    {
      accessorKey: 'region',
      header: 'Región',
      cell: ({ getValue }) => <span className="text-gray-400">{getValue()}</span>
    },
    {
      accessorKey: 'grupoEtario',
      header: 'Grupo Etario',
      cell: ({ getValue }) => (
        <span className="px-2 py-1 bg-orange-500/20 text-orange-400 rounded text-xs font-medium">
          {getValue()}
        </span>
      )
    },
    {
      accessorKey: 'poblacion',
      header: 'Población',
      cell: ({ getValue }) => formatNumber(getValue())
    },
    {
      accessorKey: 'tasaIncidencia',
      header: 'Tasa Incidencia',
      cell: ({ getValue }) => formatRate(getValue())
    },
    {
      accessorKey: 'tasaPrevalencia',
      header: 'Tasa Prevalencia',
      cell: ({ getValue }) => formatRate(getValue())
    },
    {
      accessorKey: 'tasaMortalidad',
      header: 'Tasa Mortalidad',
      cell: ({ getValue }) => formatRate(getValue())
    }
  ], []);

  const getDominantMetricLabel = (color) => {
    if (color === 'MORADO') return 'Promedio combinado';
    if (color === 'ROJO') return 'Tasa mortalidad prom.';
    if (color === 'AMARILLO') return 'Tasa incidencia prom.';
    if (color === 'AZUL') return 'Tasa prevalencia prom.';
    return '';
  };

  const getDominantValue = (item, color) => {
    if (color === 'MORADO') return ((item.avgMortalidad + item.avgPrevalencia + item.avgIncidencia) / 3);
    if (color === 'ROJO') return item.avgMortalidad;
    if (color === 'AMARILLO') return item.avgIncidencia;
    if (color === 'AZUL') return item.avgPrevalencia;
    return 0;
  };

  const getMaxValue = (item, color) => {
    if (color === 'MORADO') return Math.max(item.maxMortalidad, item.maxPrevalencia, item.maxIncidencia);
    if (color === 'ROJO') return item.maxMortalidad;
    if (color === 'AMARILLO') return item.maxIncidencia;
    if (color === 'AZUL') return item.maxPrevalencia;
    return 0;
  };

  // Datos del departamento seleccionado en el mapa
  const selectedDeptData = useMemo(() => {
    if (!selectedDepartment) return null;
    return mapCriticalityData.byDepartment[selectedDepartment] || null;
  }, [selectedDepartment, mapCriticalityData]);

  return (
    <div className="space-y-6">
      {/* Control de selección de criterios por color */}
      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <h3 className="text-lg font-semibold text-white">Criterios de Criticidad en el Mapa</h3>
          <InfoTooltip text="Selecciona qué niveles de criticidad mostrar en el mapa. La prioridad de colores es: Morado > Rojo > Amarillo > Azul" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {COLOR_OPTIONS.map(option => (
            <label
              key={option.key}
              className={cn(
                'flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition-all border-2',
                activeColors.includes(option.key)
                  ? 'border-white/50'
                  : 'border-transparent opacity-50'
              )}
              style={{ backgroundColor: `${option.color}20` }}
            >
              <input
                type="checkbox"
                checked={activeColors.includes(option.key)}
                onChange={() => toggleColor(option.key)}
                className="w-4 h-4 rounded"
              />
              <div
                className="w-4 h-4 rounded-full flex-shrink-0"
                style={{ backgroundColor: option.color }}
              />
              <span className="text-sm text-white">{option.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Mapa de Colombia real con Leaflet */}
      <div className="card">
        <h3 className="text-lg font-semibold text-white mb-4">Mapa de Criticidad por Departamento</h3>
        <div className="flex flex-col lg:flex-row gap-6">
          <div className="flex-1" style={{ minHeight: '500px' }}>
            <ColombiaLeafletMap
              criticalityData={mapCriticalityData}
              activeColors={activeColors}
              onDepartmentSelect={setSelectedDepartment}
              selectedDepartment={selectedDepartment}
            />
          </div>

          {/* Panel de detalle del departamento seleccionado */}
          {selectedDeptData && (
            <div className="lg:w-80 bg-[#16213e] rounded-lg p-5 border border-gray-700">
              <div className="flex items-center gap-2 mb-4">
                <div
                  className="w-4 h-4 rounded-full"
                  style={{ backgroundColor: selectedDeptData.color }}
                />
                <h4 className="text-white font-semibold text-lg">{selectedDeptData.name}</h4>
              </div>
              <p className="text-xs text-gray-400 mb-4">{selectedDeptData.label}</p>

              <div className="space-y-3">
                <DetailRow label="Población (asegurada)" value={formatNumber(selectedDeptData.poblacion)} />
                <DetailRow label="Pacientes incidentes" value={formatNumber(selectedDeptData.pacientesIncidentes)} />
                <DetailRow label="Prevalencia absoluta" value={formatNumber(selectedDeptData.prevalenciaAbsoluta, 2)} />
                <DetailRow label="Mortalidad absoluta" value={formatNumber(selectedDeptData.mortalidadAbsoluta, 2)} />
                <div className="border-t border-gray-600 pt-3">
                  <DetailRow
                    label="Tasa incidencia (×100k)"
                    value={formatRate(selectedDeptData.tasaIncidencia)}
                    highlight={selectedDeptData.isCriticalInc}
                    highlightColor="text-yellow-400"
                  />
                  <DetailRow
                    label="Tasa prevalencia (×100k)"
                    value={formatRate(selectedDeptData.tasaPrevalencia)}
                    highlight={selectedDeptData.isCriticalPrev}
                    highlightColor="text-blue-400"
                  />
                  <DetailRow
                    label="Tasa mortalidad (×100k)"
                    value={formatRate(selectedDeptData.tasaMortalidad)}
                    highlight={selectedDeptData.isCriticalMort}
                    highlightColor="text-red-400"
                  />
                </div>
              </div>
              <button
                onClick={() => setSelectedDepartment(null)}
                className="mt-4 w-full py-2 text-sm text-gray-400 hover:text-white bg-gray-700/50 rounded-lg transition-colors"
              >
                Cerrar
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Selector de color para tablas de criticidad */}
      <div className="card">
        <h3 className="text-lg font-semibold text-white mb-4">Registros de Criticidad del Excel</h3>
        <p className="text-sm text-gray-400 mb-4">
          El archivo Excel define exactamente 50 registros por cada nivel de criticidad.
        </p>
        <div className="flex flex-wrap gap-2 mb-4">
          {COLOR_OPTIONS.map(option => (
            <button
              key={option.key}
              onClick={() => setSelectedTableColor(option.key)}
              className={cn(
                'px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2',
                selectedTableColor === option.key
                  ? 'ring-2 ring-white'
                  : 'opacity-70 hover:opacity-100'
              )}
              style={{
                backgroundColor: option.color,
                color: option.textColor
              }}
            >
              {option.key === 'MORADO' ? 'Morado' : option.key === 'ROJO' ? 'Rojo' : option.key === 'AMARILLO' ? 'Amarillo' : 'Azul'}
              <span className="px-1.5 py-0.5 bg-black/20 rounded text-xs">
                {(excelCriticalityData[option.key] || []).length}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Tabla 1: Detalle por color (50 registros) */}
      <DataTable
        data={detailTableData}
        columns={detailColumns}
        title={`Detalle de registros - ${CRITICALITY_LABELS[selectedTableColor]} (${detailTableData.length} registros)`}
        searchPlaceholder="Buscar departamento..."
        pageSize={15}
      />

      {/* Tabla 2: Resumen por región */}
      <div className="card">
        <h3 className="text-lg font-semibold text-white mb-4">
          Resumen por Región - {selectedTableColor === 'MORADO' ? 'Morado' : selectedTableColor === 'ROJO' ? 'Rojo' : selectedTableColor === 'AMARILLO' ? 'Amarillo' : 'Azul'}
        </h3>
        <p className="text-sm text-gray-400 mb-4">
          Ordenado por: {getDominantMetricLabel(selectedTableColor)}
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-700">
                <th className="text-left py-3 px-4 text-gray-400 font-medium">Región</th>
                <th className="text-right py-3 px-4 text-gray-400 font-medium">Registros</th>
                <th className="text-right py-3 px-4 text-gray-400 font-medium">{getDominantMetricLabel(selectedTableColor)}</th>
                <th className="text-right py-3 px-4 text-gray-400 font-medium">Máximo</th>
              </tr>
            </thead>
            <tbody>
              {regionSummaryData.map((item, idx) => (
                <tr key={idx} className="border-b border-gray-800 hover:bg-[#1f3460]/50">
                  <td className="py-3 px-4 text-white font-medium">{item.region}</td>
                  <td className="py-3 px-4 text-right text-gray-300">{item.count}</td>
                  <td className="py-3 px-4 text-right text-gray-300">{formatRate(getDominantValue(item, selectedTableColor))}</td>
                  <td className="py-3 px-4 text-right text-gray-300">{formatRate(getMaxValue(item, selectedTableColor))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function DetailRow({ label, value, highlight = false, highlightColor = '' }) {
  return (
    <div className="flex justify-between items-center py-1">
      <span className="text-sm text-gray-400">{label}</span>
      <span className={cn('text-sm font-medium', highlight ? `${highlightColor} font-bold` : 'text-white')}>
        {value}
      </span>
    </div>
  );
}

export default CriticalitySection;
