import React, { useEffect, useState } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { Farms } from './components/Farms';
import { Fields } from './components/Fields';
import { Diagnosis } from './components/Diagnosis';
import { Chat } from './components/Chat';
import { StorageService } from './services/storageService';
import { Fazenda, Talhao, Diagnostico, ViewState } from './types';

function App() {
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');
  
  // App Global State
  const [fazendas, setFazendas] = useState<Fazenda[]>([]);
  const [talhoes, setTalhoes] = useState<Talhao[]>([]);
  const [diagnosticos, setDiagnosticos] = useState<Diagnostico[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Initial Data Fetch
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    // We don't necessarily set loading to true on refresh to avoid flickering if not needed
    // But for initial load, yes.
    try {
      const [f, t, d] = await Promise.all([
        StorageService.getFazendas(),
        StorageService.getTalhoes(),
        StorageService.getDiagnosticos()
      ]);
      setFazendas(f);
      setTalhoes(t);
      setDiagnosticos(d);
    } catch (error) {
      console.error("Failed to fetch data", error);
    } finally {
      setIsLoading(false);
    }
  };

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="h-full flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-agro-dark"></div>
        </div>
      );
    }

    switch (currentView) {
      case 'dashboard':
        return <Dashboard fazendas={fazendas} talhoes={talhoes} diagnosticos={diagnosticos} />;
      case 'fazendas':
        return <Farms fazendas={fazendas} onUpdate={fetchData} />;
      case 'talhoes':
        return <Fields fazendas={fazendas} talhoes={talhoes} onUpdate={fetchData} />;
      case 'diagnostico':
        return <Diagnosis diagnosticos={diagnosticos} onUpdate={fetchData} />;
      case 'chat':
        return <Chat fazendas={fazendas} talhoes={talhoes} />;
      default:
        return <Dashboard fazendas={fazendas} talhoes={talhoes} diagnosticos={diagnosticos} />;
    }
  };

  return (
    <Layout currentView={currentView} onChangeView={setCurrentView}>
      {renderContent()}
    </Layout>
  );
}

export default App;