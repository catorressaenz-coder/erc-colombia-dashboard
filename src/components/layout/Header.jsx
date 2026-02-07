import { Activity, Calendar } from 'lucide-react';
import { useDataContext } from '../../context/DataContext';
import { formatDate } from '../../utils/formatters';

export function Header() {
  const { metadata } = useDataContext();

  return (
    <header className="bg-[#16213e] border-b border-gray-700 px-6 py-4">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-500/20 rounded-lg">
            <Activity className="w-6 h-6 text-blue-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">
              Dashboard ERC Colombia
            </h1>
            <p className="text-sm text-gray-400">
              Enfermedad Renal Crónica - Análisis Epidemiológico
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-sm text-gray-400">
          <Calendar className="w-4 h-4" />
          <span>
            Última actualización: {formatDate(metadata?.lastUpdated, 'long')}
          </span>
        </div>
      </div>
    </header>
  );
}

export default Header;
