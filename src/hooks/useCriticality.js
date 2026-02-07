import { useMemo } from 'react';
import { useDataContext } from '../context/DataContext';

function percentile(arr, p) {
  if (arr.length === 0) return 0;
  const sorted = [...arr].sort((a, b) => a - b);
  const index = (p / 100) * (sorted.length - 1);
  const lower = Math.floor(index);
  const upper = Math.ceil(index);
  if (lower === upper) return sorted[lower];
  return sorted[lower] + (sorted[upper] - sorted[lower]) * (index - lower);
}

export const CRITICALITY_COLORS = {
  MORADO: '#800080',
  ROJO: '#FF0000',
  AMARILLO: '#FFFF00',
  AZUL: '#0000FF',
  SIN_COLOR: '#E5E7EB'
};

export const CRITICALITY_LABELS = {
  MORADO: 'Crítico en todas las métricas',
  ROJO: 'Crítico en mortalidad',
  AMARILLO: 'Crítico en incidencia',
  AZUL: 'Crítico en prevalencia',
  SIN_COLOR: 'Sin criticidad'
};

export function useCriticality() {
  const { aggregatedByDepartment, criticalityRecords } = useDataContext();

  // Clasificación por P75 para el MAPA
  const mapCriticalityData = useMemo(() => {
    if (!aggregatedByDepartment || Object.keys(aggregatedByDepartment).length === 0) {
      return {
        byDepartment: {},
        thresholds: { mortality: 0, prevalence: 0, incidence: 0 },
        summary: { MORADO: 0, ROJO: 0, AMARILLO: 0, AZUL: 0, SIN_COLOR: 0 }
      };
    }

    const departments = Object.values(aggregatedByDepartment);

    // Tasas departamentales
    const mortalityRates = departments.map(d => d.tasaMortalidad || 0);
    const prevalenceRates = departments.map(d => d.tasaPrevalencia || 0);
    const incidenceRates = departments.map(d => d.tasaIncidencia || 0);

    const p75Mortality = percentile(mortalityRates, 75);
    const p75Prevalence = percentile(prevalenceRates, 75);
    const p75Incidence = percentile(incidenceRates, 75);

    const byDepartment = {};
    const summary = { MORADO: 0, ROJO: 0, AMARILLO: 0, AZUL: 0, SIN_COLOR: 0 };

    Object.entries(aggregatedByDepartment).forEach(([code, dept]) => {
      const mort = dept.tasaMortalidad || 0;
      const prev = dept.tasaPrevalencia || 0;
      const inc = dept.tasaIncidencia || 0;

      const isCriticalMort = mort >= p75Mortality;
      const isCriticalPrev = prev >= p75Prevalence;
      const isCriticalInc = inc >= p75Incidence;

      let criticality;
      if (isCriticalMort && isCriticalPrev && isCriticalInc) {
        criticality = 'MORADO';
      } else if (isCriticalMort) {
        criticality = 'ROJO';
      } else if (isCriticalInc) {
        criticality = 'AMARILLO';
      } else if (isCriticalPrev) {
        criticality = 'AZUL';
      } else {
        criticality = 'SIN_COLOR';
      }

      byDepartment[code] = {
        ...dept,
        criticality,
        color: CRITICALITY_COLORS[criticality],
        label: CRITICALITY_LABELS[criticality],
        isCriticalMort,
        isCriticalPrev,
        isCriticalInc
      };

      summary[criticality]++;
    });

    return {
      byDepartment,
      thresholds: {
        mortality: p75Mortality,
        prevalence: p75Prevalence,
        incidence: p75Incidence
      },
      summary
    };
  }, [aggregatedByDepartment]);

  // Datos de criticidad del Excel (50 registros por color) para las TABLAS
  const excelCriticalityData = useMemo(() => {
    return criticalityRecords || { MORADO: [], ROJO: [], AMARILLO: [], AZUL: [] };
  }, [criticalityRecords]);

  // Resumen por región para cada color
  const getRegionSummary = useMemo(() => {
    return (colorKey) => {
      const records = excelCriticalityData[colorKey] || [];
      const regionMap = {};

      records.forEach(r => {
        const region = r.region || 'Sin región';
        if (!regionMap[region]) {
          regionMap[region] = {
            region,
            count: 0,
            sumIncidencia: 0,
            sumPrevalencia: 0,
            sumMortalidad: 0,
            maxIncidencia: 0,
            maxPrevalencia: 0,
            maxMortalidad: 0
          };
        }
        const rm = regionMap[region];
        rm.count++;
        rm.sumIncidencia += r.tasaIncidencia || 0;
        rm.sumPrevalencia += r.tasaPrevalencia || 0;
        rm.sumMortalidad += r.tasaMortalidad || 0;
        rm.maxIncidencia = Math.max(rm.maxIncidencia, r.tasaIncidencia || 0);
        rm.maxPrevalencia = Math.max(rm.maxPrevalencia, r.tasaPrevalencia || 0);
        rm.maxMortalidad = Math.max(rm.maxMortalidad, r.tasaMortalidad || 0);
      });

      const result = Object.values(regionMap).map(rm => ({
        ...rm,
        avgIncidencia: rm.count > 0 ? rm.sumIncidencia / rm.count : 0,
        avgPrevalencia: rm.count > 0 ? rm.sumPrevalencia / rm.count : 0,
        avgMortalidad: rm.count > 0 ? rm.sumMortalidad / rm.count : 0
      }));

      // Ordenar según la métrica dominante del color
      if (colorKey === 'MORADO') {
        result.sort((a, b) => (b.avgMortalidad + b.avgPrevalencia + b.avgIncidencia) - (a.avgMortalidad + a.avgPrevalencia + a.avgIncidencia));
      } else if (colorKey === 'ROJO') {
        result.sort((a, b) => b.avgMortalidad - a.avgMortalidad);
      } else if (colorKey === 'AMARILLO') {
        result.sort((a, b) => b.avgIncidencia - a.avgIncidencia);
      } else if (colorKey === 'AZUL') {
        result.sort((a, b) => b.avgPrevalencia - a.avgPrevalencia);
      }

      return result;
    };
  }, [excelCriticalityData]);

  const getDepartmentCriticality = (code) => {
    return mapCriticalityData.byDepartment[code] || {
      criticality: 'SIN_COLOR',
      color: CRITICALITY_COLORS.SIN_COLOR,
      label: CRITICALITY_LABELS.SIN_COLOR
    };
  };

  return {
    mapCriticalityData,
    excelCriticalityData,
    getDepartmentCriticality,
    getRegionSummary,
    thresholds: mapCriticalityData.thresholds,
    summary: mapCriticalityData.summary
  };
}

export default useCriticality;
