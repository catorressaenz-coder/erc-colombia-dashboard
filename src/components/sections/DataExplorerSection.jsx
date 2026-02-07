import { useMemo } from 'react';
import { Database, Download } from 'lucide-react';
import { DataTable } from '../charts/DataTable';
import { FilterPanel } from '../filters/FilterPanel';
import { useFilters } from '../../hooks/useFilters';
import { formatNumber, formatRate } from '../../utils/formatters';

export function DataExplorerSection() {
  const { filteredRecords, totalRecords } = useFilters();

  const columns = useMemo(() => [
    {
      accessorKey: 'departamento',
      header: 'Departamento',
      cell: ({ getValue }) => <span className="font-medium text-white">{getValue()}</span>
    },
    {
      accessorKey: 'region',
      header: 'Región',
      cell: ({ getValue }) => <span className="text-gray-400">{getValue()}</span>
    },
    {
      accessorKey: 'asegurador',
      header: 'Asegurador',
      cell: ({ getValue }) => <span className="text-gray-300">{getValue()}</span>
    },
    {
      accessorKey: 'genero',
      header: 'Género',
      cell: ({ getValue }) => (
        <span className={getValue() === 'MASCULINO' ? 'text-blue-400' : 'text-pink-400'}>
          {getValue()}
        </span>
      )
    },
    {
      accessorKey: 'grupoEtario',
      header: 'Grupo Etario',
      cell: ({ getValue }) => getValue()
    },
    {
      accessorKey: 'estadioERC',
      header: 'Estadio',
      cell: ({ getValue }) => (
        <span className="px-2 py-1 bg-purple-500/20 text-purple-400 rounded text-xs">
          {getValue()}
        </span>
      )
    },
    {
      accessorKey: 'pacientesIncidentes',
      header: 'Pacientes',
      cell: ({ getValue }) => formatNumber(getValue())
    },
    {
      accessorKey: 'tasaMortalidad',
      header: 'Mortalidad',
      cell: ({ getValue }) => formatRate(getValue())
    },
    {
      accessorKey: 'tasaPrevalencia',
      header: 'Prevalencia',
      cell: ({ getValue }) => formatRate(getValue())
    },
    {
      accessorKey: 'tasaIncidencia',
      header: 'Incidencia',
      cell: ({ getValue }) => formatRate(getValue())
    }
  ], []);

  const handleExport = () => {
    // Crear CSV
    const headers = columns.map(col => col.header).join(',');
    const rows = filteredRecords.map(record =>
      columns.map(col => {
        const value = record[col.accessorKey];
        return typeof value === 'string' && value.includes(',')
          ? `"${value}"`
          : value;
      }).join(',')
    );
    const csv = [headers, ...rows].join('\n');

    // Descargar
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `erc_colombia_datos_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  return (
    <div className="space-y-6">
      <FilterPanel />

      <div className="card">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
          <div className="flex items-center gap-2">
            <Database className="w-5 h-5 text-blue-400" />
            <div>
              <h3 className="text-lg font-semibold text-white">Explorador de Datos</h3>
              <p className="text-sm text-gray-400">
                {formatNumber(totalRecords)} registros encontrados
              </p>
            </div>
          </div>
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors text-sm"
          >
            <Download className="w-4 h-4" />
            Exportar CSV
          </button>
        </div>
      </div>

      <DataTable
        data={filteredRecords}
        columns={columns}
        searchPlaceholder="Buscar en todos los campos..."
        pageSize={20}
      />
    </div>
  );
}

export default DataExplorerSection;
