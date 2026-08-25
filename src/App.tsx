import React, { useState } from 'react';
import { ToastProvider } from './context/ToastContext';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { DashboardPage } from './pages/DashboardPage';
import { AirportsPage } from './pages/AirportsPage';
import { CreateSearchPage } from './pages/CreateSearchPage';
import { SearchesPage } from './pages/SearchesPage';
import { SearchDetailsPage } from './pages/SearchDetailsPage';
import { CreateFlightPage } from './pages/CreateFlightPage';
import { AllFlightsPage } from './pages/AllFlightsPage';
import { FlightSearchPage } from './pages/FlightSearchPage';
import { NavTab } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [selectedSearchId, setSelectedSearchId] = useState<string | null>(null);

  const handleNavigate = (tab: NavTab, params?: { searchId?: string }) => {
    if (params?.searchId) {
      setSelectedSearchId(params.searchId);
    }
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderActiveView = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardPage onNavigate={handleNavigate} />;
      case 'airports':
        return <AirportsPage />;
      case 'search-create':
        return <CreateSearchPage onNavigate={handleNavigate} />;
      case 'searches':
        return <SearchesPage onNavigate={handleNavigate} />;
      case 'search-details':
        return (
          <SearchDetailsPage
            searchId={selectedSearchId || ''}
            onNavigate={handleNavigate}
          />
        );
      case 'flight-create':
        return <CreateFlightPage onNavigate={handleNavigate} />;
      case 'flights':
        return <AllFlightsPage onNavigate={handleNavigate} />;
      case 'flight-explorer':
        return <FlightSearchPage onNavigate={handleNavigate} />;
      default:
        return <DashboardPage onNavigate={handleNavigate} />;
    }
  };

  return (
    <ToastProvider>
      <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col font-sans antialiased selection:bg-blue-500 selection:text-white">
        {/* Top Navigation Bar */}
        <Navbar
          activeTab={activeTab}
          onTabChange={handleNavigate}
          onMenuToggle={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        />

        <div className="flex flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 gap-8">
          {/* Desktop Left Sidebar */}
          <Sidebar
            activeTab={activeTab}
            onTabChange={handleNavigate}
            onSelectTab={handleNavigate}
            isOpen={isMobileMenuOpen}
            isMobileOpen={isMobileMenuOpen}
            onClose={() => setIsMobileMenuOpen(false)}
            onCloseMobile={() => setIsMobileMenuOpen(false)}
          />

          {/* Main Content Area */}
          <main className="flex-1 min-w-0">
            {renderActiveView()}
          </main>
        </div>
      </div>
    </ToastProvider>
  );
}
