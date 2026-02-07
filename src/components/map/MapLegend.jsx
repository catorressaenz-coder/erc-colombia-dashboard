import { CRITICALITY_COLORS, CRITICALITY_LABELS } from '../../hooks/useCriticality';

const legendItems = [
  { key: 'MORADO', color: CRITICALITY_COLORS.MORADO, label: CRITICALITY_LABELS.MORADO },
  { key: 'ROJO', color: CRITICALITY_COLORS.ROJO, label: CRITICALITY_LABELS.ROJO },
  { key: 'AZUL', color: CRITICALITY_COLORS.AZUL, label: CRITICALITY_LABELS.AZUL },
  { key: 'AMARILLO', color: CRITICALITY_COLORS.AMARILLO, label: CRITICALITY_LABELS.AMARILLO },
  { key: 'SIN_COLOR', color: CRITICALITY_COLORS.SIN_COLOR, label: CRITICALITY_LABELS.SIN_COLOR }
];

export function MapLegend({ className }) {
  return (
    <div className={className}>
      <h4 className="text-sm font-medium text-gray-400 mb-3">Leyenda de Criticidad</h4>
      <div className="space-y-2">
        {legendItems.map((item) => (
          <div key={item.key} className="flex items-center gap-3">
            <div
              className="w-4 h-4 rounded border border-gray-600"
              style={{ backgroundColor: item.color }}
            />
            <span className="text-sm text-gray-300">{item.label}</span>
          </div>
        ))}
      </div>

      <div className="mt-4 pt-4 border-t border-gray-700">
        <h4 className="text-sm font-medium text-gray-400 mb-2">Metodología</h4>
        <p className="text-xs text-gray-500 leading-relaxed">
          Los departamentos se clasifican según el percentil 75+ en cada métrica.
          Un departamento es crítico cuando su tasa supera el percentil 75 de todos los departamentos.
        </p>
      </div>
    </div>
  );
}

export default MapLegend;
