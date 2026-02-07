import { useState, useMemo } from 'react';
import { Users, Building2, Activity, Heart, Info } from 'lucide-react';
import { KPICard } from '../common/KPICard';
import { DonutChart } from '../charts/DonutChart';
import { HorizontalBarChart, VerticalBarChart } from '../charts/BarChart';
import { FilterPanel } from '../filters/FilterPanel';
import { useERCData } from '../../hooks/useERCData';
import { formatNumber, formatCompactNumber } from '../../utils/formatters';
import { cn } from '../../utils/cn';

const GENDER_COLORS = ['#3B82F6', '#EC4899'];
const STAGE_COLORS = ['#10B981', '#22D3EE', '#FBBF24', '#F97316', '#EF4444', '#8B5CF6'];

const METRIC_OPTIONS = [
  { key: 'incidencia', label: 'Incidencia', color: '#FBBF24', description: 'Pacientes incidentes (valor absoluto)' },
  { key: 'prevalencia', label: 'Prevalencia', color: '#3B82F6', description: 'Prevalencia absoluta (valor absoluto)' },
  { key: 'mortalidad', label: 'Mortalidad', color: '#EF4444', description: 'Mortalidad absoluta (valor absoluto)' }
];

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
        <div className="absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 bg-gray-800 text-white text-xs rounded-lg whitespace-nowrap shadow-xl">
          {text}
          <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-800" />
        </div>
      )}
    </div>
  );
}

export function OverviewSection() {
  const [selectedMetric, setSelectedMetric] = useState('incidencia');

  const {
    loading,
    filteredStats,
    genderDistribution,
    stageDistribution,
    getTopAseguradores,
    getTopDepartments,
    getAgeGroupDistribution
  } = useERCData();

  const metricConfig = METRIC_OPTIONS.find(m => m.key === selectedMetric);

  // Top aseguradores y departamentos dinámicos por métrica
  const topAseguradoresData = useMemo(() => getTopAseguradores(selectedMetric), [getTopAseguradores, selectedMetric]);
  const topDepartmentsData = useMemo(() => getTopDepartments(selectedMetric), [getTopDepartments, selectedMetric]);
  const ageGroupData = useMemo(() => getAgeGroupDistribution(selectedMetric), [getAgeGroupDistribution, selectedMetric]);

  return (
    <div className="space-y-6">
      <FilterPanel />

      {/* 4 KPIs principales */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Población Total Analizada"
          value={formatCompactNumber(filteredStats.totalPoblacion)}
          subtitle="Población asegurada analizada (no incluye regímenes especiales)"
          icon={Building2}
          loading={loading}
        />
        <KPICard
          title="Pacientes Incidentes"
          value={formatCompactNumber(filteredStats.totalPacientesIncidentes)}
          subtitle={`${formatNumber(filteredStats.totalPacientesIncidentes)} exactos`}
          icon={Users}
          loading={loading}
        />
        <KPICard
          title="Prevalencia Absoluta"
          value={formatCompactNumber(filteredStats.totalPrevalenciaAbsoluta)}
          subtitle={`${formatNumber(filteredStats.totalPrevalenciaAbsoluta, 2)} total`}
          icon={Activity}
          loading={loading}
        />
        <KPICard
          title="Mortalidad Absoluta"
          value={formatCompactNumber(filteredStats.totalMortalidadAbsoluta)}
          subtitle={`${formatNumber(filteredStats.totalMortalidadAbsoluta, 2)} total`}
          icon={Heart}
          loading={loading}
        />
      </div>

      {/* Gráficos estructurales (Género y Estadio) - responden solo a filtros generales */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <DonutChart
          data={genderDistribution}
          title="Distribución por Género"
          colors={GENDER_COLORS}
          height={280}
        />
        <DonutChart
          data={stageDistribution}
          title="Distribución por Estadio ERC"
          colors={STAGE_COLORS}
          height={280}
        />
      </div>

      {/* Selector de métrica - solo afecta Top 10 y Grupos Etarios */}
      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <h3 className="text-lg font-semibold text-white">Visualización por Métrica</h3>
          <InfoTooltip text="Selecciona una métrica para actualizar Top 10 Aseguradores, Top 10 Departamentos y Grupos Etarios" />
        </div>
        <div className="flex flex-wrap gap-2">
          {METRIC_OPTIONS.map(option => (
            <button
              key={option.key}
              onClick={() => setSelectedMetric(option.key)}
              className={cn(
                'px-4 py-2 rounded-lg text-sm font-medium transition-all',
                selectedMetric === option.key
                  ? 'text-white shadow-lg'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              )}
              style={selectedMetric === option.key ? { backgroundColor: option.color } : {}}
            >
              {option.label}
            </button>
          ))}
        </div>
        <p className="text-sm text-gray-400 mt-2">
          {metricConfig?.description}
        </p>
      </div>

      {/* Rankings dinámicos por métrica */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <HorizontalBarChart
          data={topAseguradoresData}
          title={`Top 10 Aseguradores por ${metricConfig?.label}`}
          color={metricConfig?.color}
          height={400}
          leftMargin={160}
        />
        <HorizontalBarChart
          data={topDepartmentsData}
          title={`Top 10 Departamentos por ${metricConfig?.label}`}
          color={metricConfig?.color}
          height={400}
        />
      </div>

      {/* Grupo etario por métrica seleccionada */}
      <VerticalBarChart
        data={ageGroupData}
        title={`${metricConfig?.label} por Grupo Etario`}
        color={metricConfig?.color}
        height={300}
      />
    </div>
  );
}

export default OverviewSection;
