import { useState } from 'react';
import { cn } from '../../utils/cn';
import mapData from '../../data/map-paths.json';
import { useCriticality, CRITICALITY_COLORS } from '../../hooks/useCriticality';
import { useFilterContext } from '../../context/FilterContext';
import { formatNumber, formatRate } from '../../utils/formatters';
import MapTooltip from './MapTooltip';
import MapLegend from './MapLegend';

export function ColombiaMap({ className, selectedCriticality }) {
  const [hoveredDepartment, setHoveredDepartment] = useState(null);
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });
  const { criticalityData, getDepartmentCriticality } = useCriticality();
  const { updateFilter } = useFilterContext();

  const handleMouseMove = (e, deptCode) => {
    setHoveredDepartment(deptCode);
    const rect = e.currentTarget.closest('svg').getBoundingClientRect();
    setTooltipPosition({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
  };

  const handleMouseLeave = () => {
    setHoveredDepartment(null);
  };

  const handleClick = (deptCode) => {
    const deptData = criticalityData.byDepartment[deptCode];
    if (deptData) {
      updateFilter('departamento', deptData.name);
    }
  };

  const getDepartmentColor = (code) => {
    const data = getDepartmentCriticality(code);

    // Si hay un filtro de criticidad seleccionado, atenuar los que no coinciden
    if (selectedCriticality !== null && selectedCriticality !== undefined) {
      if (data.criticality !== selectedCriticality) {
        return '#2D3748'; // Color atenuado
      }
    }

    return data.color || CRITICALITY_COLORS.SIN_COLOR;
  };

  const getStrokeColor = (code) => {
    if (code === hoveredDepartment) return '#FFFFFF';
    return '#1a1a2e';
  };

  const getStrokeWidth = (code) => {
    if (code === hoveredDepartment) return 2;
    return 0.5;
  };

  const hoveredData = hoveredDepartment
    ? criticalityData.byDepartment[hoveredDepartment]
    : null;

  return (
    <div className={cn('card relative', className)}>
      <h3 className="text-lg font-semibold text-white mb-4">Mapa de Criticidad por Departamento</h3>

      <div className="flex flex-col lg:flex-row gap-6">
        <div className="flex-1 relative">
          <svg
            viewBox={mapData.viewBox}
            className="w-full h-auto"
            style={{ maxHeight: '550px' }}
          >
            {/* Fondo del mapa */}
            <rect x="0" y="0" width="400" height="500" fill="#1a1a2e" />

            {/* Departamentos */}
            {Object.entries(mapData.departments).map(([code, dept]) => {
              const deptData = criticalityData.byDepartment[code];
              const fillColor = getDepartmentColor(code);

              return (
                <g key={code}>
                  <path
                    d={dept.path}
                    fill={fillColor}
                    stroke={getStrokeColor(code)}
                    strokeWidth={getStrokeWidth(code)}
                    className="cursor-pointer transition-all duration-150"
                    onMouseMove={(e) => handleMouseMove(e, code)}
                    onMouseLeave={handleMouseLeave}
                    onClick={() => handleClick(code)}
                    style={{
                      filter: code === hoveredDepartment ? 'brightness(1.3)' : 'none',
                      opacity: selectedCriticality !== null && selectedCriticality !== undefined && deptData?.criticality !== selectedCriticality ? 0.3 : 1
                    }}
                  />
                </g>
              );
            })}

            {/* Etiquetas de departamentos principales */}
            {Object.entries(mapData.departments).map(([code, dept]) => {
              // Solo mostrar etiquetas para departamentos grandes
              const showLabel = ['ANT', 'BOG', 'VAL', 'SAN', 'CUN', 'BOY', 'MET'].includes(code);
              if (!showLabel) return null;

              // Calcular centro aproximado del path
              const pathMatch = dept.path.match(/M(\d+),(\d+)/);
              if (!pathMatch) return null;

              const x = parseInt(pathMatch[1]) + 25;
              const y = parseInt(pathMatch[2]) + 35;

              return (
                <text
                  key={`label-${code}`}
                  x={x}
                  y={y}
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="8"
                  fontWeight="bold"
                  pointerEvents="none"
                  style={{ textShadow: '1px 1px 2px #000' }}
                >
                  {code}
                </text>
              );
            })}
          </svg>

          {/* Tooltip */}
          {hoveredDepartment && hoveredData && (
            <div
              className="absolute z-50 bg-[#16213e] border border-gray-600 rounded-lg p-4 shadow-xl pointer-events-none"
              style={{
                left: Math.min(tooltipPosition.x + 15, 250),
                top: tooltipPosition.y - 10
              }}
            >
              <div className="flex items-center gap-2 mb-2">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: hoveredData.color }}
                />
                <h4 className="text-white font-semibold">{hoveredData.name}</h4>
              </div>

              <p className="text-xs text-gray-400 mb-3">{hoveredData.label}</p>

              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between gap-4">
                  <span className="text-gray-400">Población:</span>
                  <span className="text-white font-medium">
                    {formatNumber(hoveredData.poblacion)}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-gray-400">Pacientes:</span>
                  <span className="text-white font-medium">
                    {formatNumber(hoveredData.pacientesIncidentes)}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-gray-400">Mortalidad:</span>
                  <span className={hoveredData.isCriticalMort ? 'text-red-400 font-bold' : 'text-white'}>
                    {formatRate(hoveredData.avgMortalidad)}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-gray-400">Prevalencia:</span>
                  <span className={hoveredData.isCriticalPrev ? 'text-blue-400 font-bold' : 'text-white'}>
                    {formatRate(hoveredData.avgPrevalencia)}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-gray-400">Incidencia:</span>
                  <span className={hoveredData.isCriticalInc ? 'text-yellow-400 font-bold' : 'text-white'}>
                    {formatRate(hoveredData.tasaIncidencia)}
                  </span>
                </div>
              </div>

              <p className="text-xs text-blue-400 mt-3">
                Click para filtrar
              </p>
            </div>
          )}
        </div>

        <MapLegend className="lg:w-64" />
      </div>
    </div>
  );
}

export default ColombiaMap;
