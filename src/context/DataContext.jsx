import { createContext, useContext, useState, useEffect, useMemo } from 'react';
import ercData from '../data/erc-data.json';

const DataContext = createContext(null);

export function DataProvider({ children }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    try {
      setData(ercData);
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }, []);

  const value = useMemo(() => ({
    data,
    loading,
    error,
    records: data?.records || [],
    summary: data?.summary || {},
    metadata: data?.metadata || {},
    aggregatedByDepartment: data?.aggregatedByDepartment || {},
    aggregatedByRegion: data?.aggregatedByRegion || {},
    aggregatedByGrupoEtario: data?.aggregatedByGrupoEtario || {},
    criticalityRecords: data?.criticalityRecords || { MORADO: [], ROJO: [], AMARILLO: [], AZUL: [] },
    lookups: data?.lookups || {
      departments: [],
      regions: [],
      ageGroups: [],
      aseguradores: []
    }
  }), [data, loading, error]);

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
}

export function useDataContext() {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useDataContext must be used within a DataProvider');
  }
  return context;
}

export default DataContext;
