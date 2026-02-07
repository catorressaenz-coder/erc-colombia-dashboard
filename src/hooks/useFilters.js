import { useMemo } from 'react';
import { useFilterContext } from '../context/FilterContext';
import { useDataContext } from '../context/DataContext';

export function useFilters() {
  const { filters } = useFilterContext();
  const { records } = useDataContext();

  const filteredRecords = useMemo(() => {
    if (!records || records.length === 0) return [];

    return records.filter(record => {
      // Filtro por departamento
      if (filters.departamento !== 'Todos' && record.departamento !== filters.departamento) {
        return false;
      }

      // Filtro por región
      if (filters.region !== 'Todas' && record.region !== filters.region) {
        return false;
      }

      // Filtro por género
      if (filters.genero !== 'Todos' && record.genero !== filters.genero) {
        return false;
      }

      // Filtro por grupos etarios
      if (filters.gruposEtarios.length > 0 && !filters.gruposEtarios.includes(record.grupoEtario)) {
        return false;
      }

      // Filtro por aseguradores
      if (filters.aseguradores.length > 0 && !filters.aseguradores.includes(record.asegurador)) {
        return false;
      }

      // Filtro por estadios ERC
      if (filters.estadiosERC.length > 0 && !filters.estadiosERC.includes(record.estadioERC)) {
        return false;
      }

      return true;
    });
  }, [records, filters]);

  const aggregations = useMemo(() => {
    if (filteredRecords.length === 0) {
      return {
        totalPacientes: 0,
        poblacionTotal: 0,
        avgMortalidad: 0,
        avgPrevalencia: 0,
        avgIncidencia: 0,
        byGender: {},
        byStage: {},
        byDepartment: {},
        byAgeGroup: {},
        byAsegurador: {}
      };
    }

    const byGender = {};
    const byStage = {};
    const byDepartment = {};
    const byAgeGroup = {};
    const byAsegurador = {};

    let totalPacientes = 0;
    let poblacionTotal = 0;
    let sumMortalidad = 0;
    let sumPrevalencia = 0;
    let sumIncidencia = 0;

    filteredRecords.forEach(record => {
      totalPacientes += record.pacientesIncidentes || 0;
      poblacionTotal += record.poblacionTotal || 0;
      sumMortalidad += record.tasaMortalidad || 0;
      sumPrevalencia += record.tasaPrevalencia || 0;
      sumIncidencia += record.tasaIncidencia || 0;

      // Por género
      const genero = record.genero || 'No especificado';
      if (!byGender[genero]) {
        byGender[genero] = { count: 0, pacientes: 0 };
      }
      byGender[genero].count++;
      byGender[genero].pacientes += record.pacientesIncidentes || 0;

      // Por estadio
      const estadio = record.estadioERC || 'No especificado';
      if (!byStage[estadio]) {
        byStage[estadio] = { count: 0, pacientes: 0 };
      }
      byStage[estadio].count++;
      byStage[estadio].pacientes += record.pacientesIncidentes || 0;

      // Por departamento
      const dept = record.departamento || 'No especificado';
      if (!byDepartment[dept]) {
        byDepartment[dept] = {
          count: 0,
          pacientes: 0,
          poblacion: 0,
          mortalidad: [],
          prevalencia: [],
          incidencia: []
        };
      }
      byDepartment[dept].count++;
      byDepartment[dept].pacientes += record.pacientesIncidentes || 0;
      byDepartment[dept].poblacion += record.poblacionTotal || 0;
      byDepartment[dept].mortalidad.push(record.tasaMortalidad || 0);
      byDepartment[dept].prevalencia.push(record.tasaPrevalencia || 0);
      byDepartment[dept].incidencia.push(record.tasaIncidencia || 0);

      // Por grupo etario
      const grupo = record.grupoEtario || 'No especificado';
      if (!byAgeGroup[grupo]) {
        byAgeGroup[grupo] = { count: 0, pacientes: 0 };
      }
      byAgeGroup[grupo].count++;
      byAgeGroup[grupo].pacientes += record.pacientesIncidentes || 0;

      // Por asegurador
      const aseg = record.asegurador || 'No especificado';
      if (!byAsegurador[aseg]) {
        byAsegurador[aseg] = { count: 0, pacientes: 0 };
      }
      byAsegurador[aseg].count++;
      byAsegurador[aseg].pacientes += record.pacientesIncidentes || 0;
    });

    // Calcular promedios para departamentos
    Object.keys(byDepartment).forEach(dept => {
      const d = byDepartment[dept];
      d.avgMortalidad = d.mortalidad.length > 0
        ? d.mortalidad.reduce((a, b) => a + b, 0) / d.mortalidad.length
        : 0;
      d.avgPrevalencia = d.prevalencia.length > 0
        ? d.prevalencia.reduce((a, b) => a + b, 0) / d.prevalencia.length
        : 0;
      d.avgIncidencia = d.incidencia.length > 0
        ? d.incidencia.reduce((a, b) => a + b, 0) / d.incidencia.length
        : 0;
      delete d.mortalidad;
      delete d.prevalencia;
      delete d.incidencia;
    });

    return {
      totalPacientes,
      poblacionTotal,
      avgMortalidad: filteredRecords.length > 0 ? sumMortalidad / filteredRecords.length : 0,
      avgPrevalencia: filteredRecords.length > 0 ? sumPrevalencia / filteredRecords.length : 0,
      avgIncidencia: filteredRecords.length > 0 ? sumIncidencia / filteredRecords.length : 0,
      byGender,
      byStage,
      byDepartment,
      byAgeGroup,
      byAsegurador
    };
  }, [filteredRecords]);

  return {
    filteredRecords,
    aggregations,
    totalRecords: filteredRecords.length
  };
}

export default useFilters;
