import React, { useState, useEffect } from 'react';
import Navigation from './components/Navigation';
import CheckInView from './components/CheckInView';
import HistoryView from './components/HistoryView';
import PatternsView from './components/PatternsView';
import { CheckIn } from './types';
import { getCheckIns, saveCheckIn, deleteCheckIn } from './services/storageService';

function App() {
  const [activeTab, setActiveTab] = useState<'checkin' | 'history' | 'patterns'>('checkin');
  const [checkIns, setCheckIns] = useState<CheckIn[]>([]);

  useEffect(() => {
    setCheckIns(getCheckIns());
  }, []);

  const handleSaveCheckIn = (newCheckIn: CheckIn) => {
    const updated = saveCheckIn(newCheckIn);
    setCheckIns(updated);
  };

  const handleDeleteCheckIn = (id: number) => {
    const updated = deleteCheckIn(id);
    setCheckIns(updated);
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-slate-800">
      <main className="w-full h-full">
        {activeTab === 'checkin' && (
          <CheckInView onSave={handleSaveCheckIn} />
        )}
        {activeTab === 'history' && (
          <HistoryView checkIns={checkIns} onDelete={handleDeleteCheckIn} />
        )}
        {activeTab === 'patterns' && (
          <PatternsView checkIns={checkIns} />
        )}
      </main>
      
      <Navigation activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  );
}

export default App;
