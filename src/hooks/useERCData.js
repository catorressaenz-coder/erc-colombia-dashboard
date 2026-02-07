import { useMemo } from 'react';
import { useDataContext } from '../context/DataContext';
import { useFilterContext } from '../context/FilterContext';

export function useERCData() {
  const { data, loading, error, records, summary, lookups, aggregatedByDepartment, aggregatedByRegion, aggregatedByGrupoEtario, criticalityRecords } = useDataContext();
  const { filters } = useFilterContext();

  // Filtrar registros según los filtros activos
  const filteredData = useMemo(() => {
    if (!records || records.length === 0) return [];

    return records.filter(record => {
      if (filters.departamento !== 'Todos' && record.departamento !== filters.departamento) {
        return false;
      }
      if (filters.region !== 'Todas' && record.region !== filters.region) {
        return false;
      }
      if (filters.genero !== 'Todos' && record.genero !== filters.genero) {
        return false;
      }
      if (filters.gruposEtarios.length > 0 && !filters.gruposEtarios.includes(record.grupoEtario)) {
        return false;
      }
      if (filters.aseguradores.length > 0 && !filters.aseguradores.includes(record.asegurador)) {
        return false;
      }
      return true;
    });
  }, [records, filters]);

  // Calcular estadísticas filtradas
  const filteredStats = useMemo(() => {
    if (filteredData.length === 0) {
      return {
        totalPoblacion: 0,
        totalPacientesIncidentes: 0,
        totalPrevalenciaAbsoluta: 0,
        totalMortalidadAbsoluta: 0,
        tasaIncidencia: 0,
        tasaMortalidad: 0,
        tasaPrevalencia: 0,
        totalRecords: 0
      };
    }

    let totalPoblacion = 0;
    let totalPacientesIncidentes = 0;
    let totalMortalidadAbsoluta = 0;
    let totalPrevalenciaAbsoluta = 0;

    filteredData.forEach(r => {
      totalPoblacion += r.poblacion || 0;
      totalPacientesIncidentes += r.pacientesIncidentes || 0;
      totalMortalidadAbsoluta += r.mortalidadAbsoluta || 0;
      totalPrevalenciaAbsoluta += r.prevalenciaAbsoluta || 0;
    });

    return {
      totalPoblacion,
      totalPacientesIncidentes,
      totalPrevalenciaAbsoluta,
      totalMortalidadAbsoluta,
      tasaIncidencia: totalPoblacion > 0 ? (totalPacientesIncidentes / totalPoblacion) * 100000 : 0,
      tasaMortalidad: totalPoblacion > 0 ? (totalMortalidadAbsoluta / totalPoblacion) * 100000 : 0,
      tasaPrevalencia: totalPoblacion > 0 ? (totalPrevalenciaAbsoluta / totalPoblacion) * 100000 : 0,
      totalRecords: filteredData.length
    };
  }, [filteredData]);

  // Distribución por género (pacientes incidentes)
  const genderDistribution = useMemo(() => {
    const dist = {};
    filteredData.forEach(record => {
      const genero = record.genero || 'No especificado';
      if (!dist[genero]) dist[genero] = 0;
      dist[genero] += record.pacientesIncidentes || 0;
    });
    return Object.entries(dist).map(([name, value]) => ({ name, value }));
  }, [filteredData]);

  // Distribución por estadio ERC
  const stageDistribution = useMemo(() => {
    const dist = { 'Estadio 1': 0, 'Estadio 2': 0, 'Estadio 3a': 0, 'Estadio 3b': 0, 'Estadio 4': 0, 'Estadio 5': 0 };

    filteredData.forEach(record => {
      if (record.estadios) {
        dist['Estadio 1'] += record.estadios.e1 || 0;
        dist['Estadio 2'] += record.estadios.e2 || 0;
        dist['Estadio 3a'] += record.estadios.e3a || 0;
        dist['Estadio 3b'] += record.estadios.e3b || 0;
        dist['Estadio 4'] += record.estadios.e4 || 0;
        dist['Estadio 5'] += record.estadios.e5 || 0;
      }
    });

    return Object.entries(dist)
      .map(([name, value]) => ({ name, value: Math.round(value * 100) / 100 }))
      .filter(item => item.value > 0);
  }, [filteredData]);

  // Top aseguradores dinámico por métrica
  const getTopAseguradores = useMemo(() => {
    return (metric = 'incidencia') => {
      const agg = {};
      filteredData.forEach(r => {
        const aseg = r.asegurador || 'No especificado';
        if (!agg[aseg]) agg[aseg] = 0;
        if (metric === 'incidencia') {
          agg[aseg] += r.pacientesIncidentes || 0;
        } else if (metric === 'prevalencia') {
          agg[aseg] += r.prevalenciaAbsoluta || 0;
        } else if (metric === 'mortalidad') {
          agg[aseg] += r.mortalidadAbsoluta || 0;
        }
      });
      return Object.entries(agg)
        .map(([name, value]) => ({ name, value: Math.round(value * 100) / 100 }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 10);
    };
  }, [filteredData]);

  // Top departamentos dinámico por métrica
  const getTopDepartments = useMemo(() => {
    return (metric = 'incidencia') => {
      const agg = {};
      filteredData.forEach(r => {
        const dept = r.departamento || 'No especificado';
        if (!agg[dept]) agg[dept] = 0;
        if (metric === 'incidencia') {
          agg[dept] += r.pacientesIncidentes || 0;
        } else if (metric === 'prevalencia') {
          agg[dept] += r.prevalenciaAbsoluta || 0;
        } else if (metric === 'mortalidad') {
          agg[dept] += r.mortalidadAbsoluta || 0;
        }
      });
      return Object.entries(agg)
        .map(([name, value]) => ({ name, value: Math.round(value * 100) / 100 }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 10);
    };
  }, [filteredData]);

  // Distribución por grupo etario dinámico por métrica
  const getAgeGroupDistribution = useMemo(() => {
    return (metric = 'incidencia') => {
      const dist = {};
      filteredData.forEach(r => {
        const grupo = r.grupoEtario || 'No especificado';
        if (!dist[grupo]) dist[grupo] = 0;
        if (metric === 'incidencia') {
          dist[grupo] += r.pacientesIncidentes || 0;
        } else if (metric === 'prevalencia') {
          dist[grupo] += r.prevalenciaAbsoluta || 0;
        } else if (metric === 'mortalidad') {
          dist[grupo] += r.mortalidadAbsoluta || 0;
        }
      });

      const order = ['< 1', '1 a 5', '5 a 15', '15 a 19', '19 a 45', '45 a 50', '50 a 55', '55 a 60', '60 a 65', '65 a 70', '70 a 75', '> 75'];
      return order
        .filter(g => dist[g] !== undefined)
        .map(name => ({ name, value: Math.round((dist[name] || 0) * 100) / 100 }));
    };
  }, [filteredData]);

  // Comorbilidades
  const comorbidities = useMemo(() => {
    const totals = {
      'DMT2': 0,
      'Enf. Vascular Renal': 0,
      'Nefropatías Obstructivas': 0,
      'Nefropatías Autoinmunes': 0,
      'Enf. Poliquística': 0,
      'Otras Glomerulonefritis': 0
    };

    filteredData.forEach(record => {
      if (record.comorbilidades) {
        totals['DMT2'] += record.comorbilidades.dmt2 || 0;
        totals['Enf. Vascular Renal'] += record.comorbilidades.enfVascularRenal || 0;
        totals['Nefropatías Obstructivas'] += record.comorbilidades.nefropatiasObstructivas || 0;
        totals['Nefropatías Autoinmunes'] += record.comorbilidades.nefropatiasAutoinmunes || 0;
        totals['Enf. Poliquística'] += record.comorbilidades.enfPoliquistica || 0;
        totals['Otras Glomerulonefritis'] += record.comorbilidades.otrasGlomerulonefritis || 0;
      }
    });

    return Object.entries(totals)
      .map(([name, value]) => ({ name, value: Math.round(value * 100) / 100 }))
      .sort((a, b) => b.value - a.value);
  }, [filteredData]);

  return {
    data,
    loading,
    error,
    records,
    filteredData,
    filteredStats,
    summary,
    lookups,
    aggregatedByDepartment,
    aggregatedByRegion,
    aggregatedByGrupoEtario,
    criticalityRecords,
    genderDistribution,
    stageDistribution,
    getTopAseguradores,
    getTopDepartments,
    getAgeGroupDistribution,
    comorbidities
  };
}

export default useERCData;
