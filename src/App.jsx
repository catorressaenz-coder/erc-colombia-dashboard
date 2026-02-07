import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { FilterProvider } from './context/FilterContext';
import { DataProvider } from './context/DataContext';
import { Header } from './components/layout/Header';
import { Navigation } from './components/layout/Navigation';
import { OverviewSection } from './components/sections/OverviewSection';
import { CriticalitySection } from './components/sections/CriticalitySection';
import { AnalysisSection } from './components/sections/AnalysisSection';

function AppContent() {
  return (
    <div className="min-h-screen bg-[#1a1a2e]">
      <Header />
      <Navigation />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <Routes>
          <Route path="/" element={<OverviewSection />} />
          <Route path="/mapa" element={<CriticalitySection />} />
          <Route path="/analisis" element={<AnalysisSection />} />
        </Routes>
      </main>
      <footer className="bg-[#16213e] border-t border-gray-700 py-4 mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center text-sm text-gray-500">
          Dashboard ERC Colombia - Datos epidemiologicos de Enfermedad Renal Cronica
        </div>
      </footer>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter basename="/erc-colombia-dashboard">
      <DataProvider>
        <FilterProvider>
          <AppContent />
        </FilterProvider>
      </DataProvider>
    </BrowserRouter>
  );
}

export default App;
