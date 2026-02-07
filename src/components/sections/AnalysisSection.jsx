import { useState, useMemo } from 'react';
import { Building2, Users, Activity, Heart, Info } from 'lucide-react';
import { FilterDropdown } from '../common/FilterDropdown';
import { KPICard } from '../common/KPICard';
import { DonutChart } from '../charts/DonutChart';
import { HorizontalBarChart, VerticalBarChart } from '../charts/BarChart';
import { useDataContext } from '../../context/DataContext';
import { formatNumber, formatRate, formatCompactNumber } from '../../utils/formatters';
import { cn } from '../../utils/cn';

const STAGE_COLORS = ['#10B981', '#22D3EE', '#FBBF24', '#F97316', '#EF4444', '#8B5CF6'];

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

// Opciones de métrica para grupo etario
const AGE_METRIC_OPTIONS = [
  { key: 'poblacion', label: 'Población Departamento', color: '#10B981' },
  { key: 'incidencia', label: 'Población Incidente ERC', color: '#FBBF24' },
  { key: 'prevalencia', label: 'Población Prevalente ERC', color: '#3B82F6' },
  { key: 'mortalidad', label: 'Mortalidad ERC', color: '#EF4444' }
];

// Opciones de métrica para Top EAPB
const EAPB_METRIC_OPTIONS = [
  { key: 'incidencia', label: 'Incidencia', color: '#FBBF24' },
  { key: 'prevalencia', label: 'Prevalencia', color: '#3B82F6' },
  { key: 'mortalidad', label: 'Mortalidad', color: '#EF4444' }
];

export function AnalysisSection() {
  const { lookups, aggregatedByDepartment, aggregatedByRegion, records } = useDataContext();
  const [selectedDepartment, setSelectedDepartment] = useState(null);
  const [selectedAgeMetric, setSelectedAgeMetric] = useState('poblacion');
  const [selectedEapbMetric, setSelectedEapbMetric] = useState('incidencia');

  const departmentOptions = ['Seleccionar departamento...', ...lookups.departments];

  const departmentData = useMemo(() => {
    if (!selectedDepartment || selectedDepartment === 'Seleccionar departamento...') {
      return null;
    }

    // Buscar el código del departamento
    const deptEntry = Object.entries(aggregatedByDepartment).find(
      ([, data]) => data.name === selectedDepartment
    );

    if (!deptEntry) return null;

    const [code, aggData] = deptEntry;

    // Filtrar registros del departamento
    const deptRecords = records.filter(r => r.departamento === selectedDepartment);

    // Distribución por estadio
    const stageData = { 'Estadio 1': 0, 'Estadio 2': 0, 'Estadio 3a': 0, 'Estadio 3b': 0, 'Estadio 4': 0, 'Estadio 5': 0 };
    const genderData = {};
    const ageData = {};
    const asegData = {};
    const comorbData = {
      'DMT2': 0,
      'Enf. Vascular Renal': 0,
      'Nefropatías Obstructivas': 0,
      'Nefropatías Autoinmunes': 0,
      'Enf. Poliquística': 0,
      'Otras Glomerulonefritis': 0
    };

    deptRecords.forEach(record => {
      // Estadios
      if (record.estadios) {
        stageData['Estadio 1'] += record.estadios.e1 || 0;
        stageData['Estadio 2'] += record.estadios.e2 || 0;
        stageData['Estadio 3a'] += record.estadios.e3a || 0;
        stageData['Estadio 3b'] += record.estadios.e3b || 0;
        stageData['Estadio 4'] += record.estadios.e4 || 0;
        stageData['Estadio 5'] += record.estadios.e5 || 0;
      }

      // Género
      const gender = record.genero || 'No especificado';
      if (!genderData[gender]) genderData[gender] = 0;
      genderData[gender] += record.pacientesIncidentes || 0;

      // Grupo etario
      const age = record.grupoEtario || 'No especificado';
      if (!ageData[age]) {
        ageData[age] = {
          poblacion: 0,
          pacientesIncidentes: 0,
          mortalidadAbsoluta: 0,
          prevalenciaAbsoluta: 0
        };
      }
      ageData[age].poblacion += record.poblacion || 0;
      ageData[age].pacientesIncidentes += record.pacientesIncidentes || 0;
      ageData[age].mortalidadAbsoluta += record.mortalidadAbsoluta || 0;
      ageData[age].prevalenciaAbsoluta += record.prevalenciaAbsoluta || 0;

      // Asegurador - multi-métrica
      const aseg = record.asegurador || 'No especificado';
      if (!asegData[aseg]) {
        asegData[aseg] = { incidencia: 0, prevalencia: 0, mortalidad: 0 };
      }
      asegData[aseg].incidencia += record.pacientesIncidentes || 0;
      asegData[aseg].prevalencia += record.prevalenciaAbsoluta || 0;
      asegData[aseg].mortalidad += record.mortalidadAbsoluta || 0;

      // Comorbilidades
      if (record.comorbilidades) {
        comorbData['DMT2'] += record.comorbilidades.dmt2 || 0;
        comorbData['Enf. Vascular Renal'] += record.comorbilidades.enfVascularRenal || 0;
        comorbData['Nefropatías Obstructivas'] += record.comorbilidades.nefropatiasObstructivas || 0;
        comorbData['Nefropatías Autoinmunes'] += record.comorbilidades.nefropatiasAutoinmunes || 0;
        comorbData['Enf. Poliquística'] += record.comorbilidades.enfPoliquistica || 0;
        comorbData['Otras Glomerulonefritis'] += record.comorbilidades.otrasGlomerulonefritis || 0;
      }
    });

    // Validación: suma de estadios
    const totalStages = Object.values(stageData).reduce((s, v) => s + v, 0);
    if (totalStages > 0) {
      const stageSum = Math.round(totalStages * 100) / 100;
      // console log for debugging
      if (Math.abs(stageSum - totalStages) > 0.01) {
        console.warn(`Estadios para ${selectedDepartment}: suma=${stageSum}`);
      }
    }

    // Distribución por grupo etario
    const orden = ['< 1', '1 a 5', '5 a 15', '15 a 19', '19 a 45', '45 a 50', '50 a 55', '55 a 60', '60 a 65', '65 a 70', '70 a 75', '> 75'];

    const getAgeDistribution = (metric) => {
      return orden
        .filter(g => ageData[g])
        .map(name => {
          const data = ageData[name];
          let value = 0;
          if (metric === 'poblacion') {
            value = data.poblacion;
          } else if (metric === 'incidencia') {
            value = data.pacientesIncidentes;
          } else if (metric === 'prevalencia') {
            value = data.prevalenciaAbsoluta;
          } else if (metric === 'mortalidad') {
            value = data.mortalidadAbsoluta;
          }
          return { name, value: Math.round(value * 100) / 100 };
        });
    };

    // Validar consistencia epidemiológica por grupo etario
    orden.filter(g => ageData[g]).forEach(g => {
      const d = ageData[g];
      if (d.pacientesIncidentes > d.prevalenciaAbsoluta && d.prevalenciaAbsoluta > 0) {
        console.warn(`Validación ${selectedDepartment} - ${g}: Incidencia (${d.pacientesIncidentes}) > Prevalencia (${d.prevalenciaAbsoluta})`);
      }
      if (d.mortalidadAbsoluta > d.prevalenciaAbsoluta && d.prevalenciaAbsoluta > 0) {
        console.warn(`Validación ${selectedDepartment} - ${g}: Mortalidad (${d.mortalidadAbsoluta}) > Prevalencia (${d.prevalenciaAbsoluta})`);
      }
    });

    // Top aseguradores por métrica
    const getTopAseguradores = (metric) => {
      return Object.entries(asegData)
        .map(([name, data]) => ({ name, value: Math.round((data[metric] || 0) * 100) / 100 }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 10);
    };

    // Datos regionales para comparativa
    const regionName = aggData.region;
    const regionData = aggregatedByRegion[regionName];

    return {
      code,
      name: selectedDepartment,
      region: aggData.region,
      poblacion: aggData.poblacion,
      pacientesIncidentes: aggData.pacientesIncidentes,
      mortalidadAbsoluta: aggData.mortalidadAbsoluta,
      prevalenciaAbsoluta: aggData.prevalenciaAbsoluta,
      tasaIncidencia: aggData.tasaIncidencia,
      tasaMortalidad: aggData.tasaMortalidad,
      tasaPrevalencia: aggData.tasaPrevalencia,
      stageDistribution: Object.entries(stageData)
        .map(([name, value]) => ({ name, value: Math.round(value * 100) / 100 }))
        .filter(item => item.value > 0),
      genderDistribution: Object.entries(genderData).map(([name, value]) => ({ name, value })),
      getAgeDistribution,
      getTopAseguradores,
      comorbidities: Object.entries(comorbData)
        .map(([name, value]) => ({ name, value: Math.round(value * 100) / 100 }))
        .sort((a, b) => b.value - a.value),
      regionAvg: regionData ? {
        tasaIncidencia: regionData.tasaIncidencia,
        tasaMortalidad: regionData.tasaMortalidad,
        tasaPrevalencia: regionData.tasaPrevalencia
      } : null
    };
  }, [selectedDepartment, aggregatedByDepartment, aggregatedByRegion, records]);

  const ageMetricConfig = AGE_METRIC_OPTIONS.find(m => m.key === selectedAgeMetric);
  const eapbMetricConfig = EAPB_METRIC_OPTIONS.find(m => m.key === selectedEapbMetric);

  return (
    <div className="space-y-6">
      {/* Selector de departamento */}
      <div className="card">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Building2 className="w-5 h-5 text-blue-400" />
          Análisis Detallado por Departamento
        </h3>
        <FilterDropdown
          options={departmentOptions}
          value={selectedDepartment || 'Seleccionar departamento...'}
          onChange={setSelectedDepartment}
          className="max-w-md"
        />
      </div>

      {!departmentData ? (
        <div className="card text-center py-12">
          <Building2 className="w-12 h-12 text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400">
            Selecciona un departamento para ver el análisis detallado
          </p>
        </div>
      ) : (
        <>
          {/* KPIs del departamento - Orden: Población, Prevalencia, Incidencia, Mortalidad */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <KPICard
              title="Población Total"
              value={formatCompactNumber(departmentData.poblacion)}
              subtitle={`Región: ${departmentData.region}`}
              icon={Building2}
            />
            <KPICard
              title="Prevalencia ERC"
              value={formatRate(departmentData.tasaPrevalencia)}
              subtitle="Tasa por 100,000 hab."
              icon={Activity}
            />
            <KPICard
              title="Incidencia Total"
              value={formatRate(departmentData.tasaIncidencia)}
              subtitle="Tasa por 100,000 hab."
              icon={Users}
            />
            <KPICard
              title="Mortalidad Total"
              value={formatRate(departmentData.tasaMortalidad)}
              subtitle="Tasa por 100,000 hab."
              icon={Heart}
            />
          </div>

          {/* Comparativa con promedio regional */}
          <div className="card">
            <h3 className="text-lg font-semibold text-white mb-2">
              Comparativa con Promedio Regional
            </h3>
            <p className="text-sm text-gray-400 mb-4">
              Comparado con promedio regional ({departmentData.region})
            </p>
            {departmentData.regionAvg ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <ComparisonBar
                  label="Incidencia"
                  departmentValue={departmentData.tasaIncidencia}
                  compareValue={departmentData.regionAvg.tasaIncidencia}
                  compareLabel="Promedio regional"
                />
                <ComparisonBar
                  label="Prevalencia"
                  departmentValue={departmentData.tasaPrevalencia}
                  compareValue={departmentData.regionAvg.tasaPrevalencia}
                  compareLabel="Promedio regional"
                />
                <ComparisonBar
                  label="Mortalidad"
                  departmentValue={departmentData.tasaMortalidad}
                  compareValue={departmentData.regionAvg.tasaMortalidad}
                  compareLabel="Promedio regional"
                />
              </div>
            ) : (
              <p className="text-gray-500">No hay datos regionales disponibles</p>
            )}
          </div>

          {/* Estadios ERC + Género */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <VerticalBarChart
              data={departmentData.stageDistribution}
              title={`Estadios ERC en ${departmentData.name}`}
              colors={STAGE_COLORS}
              height={300}
            />
            <DonutChart
              data={departmentData.genderDistribution}
              title="Distribución por Género (Pacientes Incidentes)"
              colors={['#3B82F6', '#EC4899']}
              height={280}
              showTotal={false}
            />
          </div>

          {/* Distribución por Grupo Etario */}
          <div className="card">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-semibold text-white">
                  Distribución por Grupo Etario
                </h3>
                <InfoTooltip text="Selecciona la métrica. Las barras cambian según la métrica seleccionada (valores absolutos)." />
              </div>
              <div className="flex flex-wrap gap-2">
                {AGE_METRIC_OPTIONS.map(option => (
                  <button
                    key={option.key}
                    onClick={() => setSelectedAgeMetric(option.key)}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                      selectedAgeMetric === option.key
                        ? 'text-white shadow-lg'
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    }`}
                    style={selectedAgeMetric === option.key ? { backgroundColor: option.color } : {}}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
            <p className="text-sm text-gray-400 mb-4">
              Mostrando: <span className="text-white font-medium">{ageMetricConfig?.label}</span> (valor absoluto por grupo etario)
            </p>
            <VerticalBarChart
              data={departmentData.getAgeDistribution(selectedAgeMetric)}
              color={ageMetricConfig?.color}
              height={300}
            />
          </div>

          {/* Top EAPB + Comorbilidades */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                <h3 className="text-lg font-semibold text-white">Top Aseguradores (EAPB)</h3>
                <div className="flex flex-wrap gap-2">
                  {EAPB_METRIC_OPTIONS.map(option => (
                    <button
                      key={option.key}
                      onClick={() => setSelectedEapbMetric(option.key)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                        selectedEapbMetric === option.key
                          ? 'text-white shadow-lg'
                          : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                      }`}
                      style={selectedEapbMetric === option.key ? { backgroundColor: option.color } : {}}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
              <HorizontalBarChart
                data={departmentData.getTopAseguradores(selectedEapbMetric)}
                color={eapbMetricConfig?.color}
                height={350}
                leftMargin={160}
              />
            </div>
            <HorizontalBarChart
              data={departmentData.comorbidities}
              title="Comorbilidades Asociadas"
              color="#F59E0B"
              height={350}
            />
          </div>
        </>
      )}
    </div>
  );
}

function ComparisonBar({ label, departmentValue, compareValue, compareLabel }) {
  const maxValue = Math.max(departmentValue, compareValue) * 1.2 || 1;
  const deptWidth = (departmentValue / maxValue) * 100;
  const compWidth = (compareValue / maxValue) * 100;
  const isHigher = departmentValue > compareValue;

  return (
    <div>
      <p className="text-sm text-gray-400 mb-2">{label}</p>
      <div className="space-y-2">
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-white">Departamento</span>
            <span className={isHigher ? 'text-red-400 font-bold' : 'text-green-400'}>
              {formatRate(departmentValue)}
            </span>
          </div>
          <div className="h-4 bg-gray-700 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${isHigher ? 'bg-red-500' : 'bg-green-500'}`}
              style={{ width: `${deptWidth}%` }}
            />
          </div>
        </div>
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-gray-400">{compareLabel}</span>
            <span className="text-gray-400">{formatRate(compareValue)}</span>
          </div>
          <div className="h-4 bg-gray-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-gray-500 rounded-full"
              style={{ width: `${compWidth}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default AnalysisSection;
