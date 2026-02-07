import { Filter, X, RefreshCw } from 'lucide-react';
import { useFilterContext } from '../../context/FilterContext';
import { useDataContext } from '../../context/DataContext';
import { FilterDropdown, MultiSelectDropdown } from '../common/FilterDropdown';
import { cn } from '../../utils/cn';

export function FilterPanel({ className, collapsed = false }) {
  const { filters, updateFilter, resetFilters, hasActiveFilters } = useFilterContext();
  const { lookups } = useDataContext();

  const departmentOptions = ['Todos', ...lookups.departments];
  const regionOptions = ['Todas', ...lookups.regions];
  const genderOptions = ['Todos', 'Femenino', 'Masculino'];

  if (collapsed) {
    return (
      <div className={cn('card', className)}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <span className="text-sm text-gray-400">
              {hasActiveFilters ? 'Filtros activos' : 'Sin filtros'}
            </span>
          </div>
          {hasActiveFilters && (
            <button
              onClick={resetFilters}
              className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1"
            >
              <RefreshCw className="w-3 h-3" />
              Limpiar
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={cn('card', className)}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5 text-blue-400" />
          <h3 className="text-lg font-semibold text-white">Filtros</h3>
        </div>
        {hasActiveFilters && (
          <button
            onClick={resetFilters}
            className="text-sm text-blue-400 hover:text-blue-300 flex items-center gap-1 px-3 py-1 rounded-lg hover:bg-[#1f3460] transition-colors"
          >
            <X className="w-4 h-4" />
            Limpiar filtros
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        <FilterDropdown
          label="Departamento"
          options={departmentOptions}
          value={filters.departamento}
          onChange={(value) => updateFilter('departamento', value)}
          placeholder="Todos"
        />

        <FilterDropdown
          label="Región"
          options={regionOptions}
          value={filters.region}
          onChange={(value) => updateFilter('region', value)}
          placeholder="Todas"
        />

        <FilterDropdown
          label="Género"
          options={genderOptions}
          value={filters.genero}
          onChange={(value) => updateFilter('genero', value)}
          placeholder="Todos"
        />

        <MultiSelectDropdown
          label="Grupos Etarios"
          options={lookups.ageGroups || []}
          value={filters.gruposEtarios}
          onChange={(value) => updateFilter('gruposEtarios', value)}
          placeholder="Todos"
        />

        <MultiSelectDropdown
          label="Aseguradores"
          options={lookups.aseguradores || []}
          value={filters.aseguradores}
          onChange={(value) => updateFilter('aseguradores', value)}
          placeholder="Todos"
        />
      </div>

      {hasActiveFilters && (
        <div className="mt-4 pt-4 border-t border-gray-700">
          <p className="text-sm text-gray-400">
            Filtros aplicados:{' '}
            <span className="text-white">
              {[
                filters.departamento !== 'Todos' && `Depto: ${filters.departamento}`,
                filters.region !== 'Todas' && `Región: ${filters.region}`,
                filters.genero !== 'Todos' && `Género: ${filters.genero}`,
                filters.gruposEtarios.length > 0 && `${filters.gruposEtarios.length} grupos etarios`,
                filters.aseguradores.length > 0 && `${filters.aseguradores.length} aseguradores`
              ]
                .filter(Boolean)
                .join(' | ')}
            </span>
          </p>
        </div>
      )}
    </div>
  );
}

export default FilterPanel;
