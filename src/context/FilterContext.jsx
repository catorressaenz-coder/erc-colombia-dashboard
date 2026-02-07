import { createContext, useContext, useState, useCallback, useMemo } from 'react';

const FilterContext = createContext(null);

const initialFilters = {
  departamento: 'Todos',
  region: 'Todas',
  genero: 'Todos',
  gruposEtarios: [],
  aseguradores: []
};

export function FilterProvider({ children }) {
  const [filters, setFilters] = useState(initialFilters);

  const updateFilter = useCallback((key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  }, []);

  const updateMultipleFilters = useCallback((updates) => {
    setFilters(prev => ({ ...prev, ...updates }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(initialFilters);
  }, []);

  const hasActiveFilters = useMemo(() => {
    return (
      filters.departamento !== 'Todos' ||
      filters.region !== 'Todas' ||
      filters.genero !== 'Todos' ||
      filters.gruposEtarios.length > 0 ||
      filters.aseguradores.length > 0
    );
  }, [filters]);

  const value = useMemo(() => ({
    filters,
    updateFilter,
    updateMultipleFilters,
    resetFilters,
    hasActiveFilters
  }), [filters, updateFilter, updateMultipleFilters, resetFilters, hasActiveFilters]);

  return (
    <FilterContext.Provider value={value}>
      {children}
    </FilterContext.Provider>
  );
}

export function useFilterContext() {
  const context = useContext(FilterContext);
  if (!context) {
    throw new Error('useFilterContext must be used within a FilterProvider');
  }
  return context;
}

export default FilterContext;
