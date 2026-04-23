import React, { useState } from 'react';
import './App.css';
import LandingHero from './components/LandingHero';
import ImageUpload from './components/ImageUpload';
import NutritionDashboard from './components/NutritionDashboard';
import HistoryViewer from './components/HistoryViewer';
import { LayoutDashboard, History, PlusCircle, Zap } from 'lucide-react';

function App() {
  const [view, setView] = useState('home'); // home, upload, dashboard, history
  const [predictions, setPredictions] = useState(null);
  const [qualityWarning, setQualityWarning] = useState(null);
  const [imageUrl, setImageUrl] = useState(null);
  const [confidence, setConfidence] = useState(0);

  const handlePredictions = (preds, warning, url) => {
    // Pass the raw predictions from the backend directly to the dashboard
    setPredictions(preds);
    setConfidence(preds.average_confidence || 0);
    setQualityWarning(warning);
    setImageUrl(url);
    setView('dashboard');
  };

  const logMeal = async (mealData) => {
    console.log("Logging meal:", mealData);
    // In a real app, this would send to /api/meals/log
    // For now, we'll just go to history
    setView('history');
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-app)' }}>
      {/* Premium Navigation */}
      <nav className="glass-effect" style={{
        position: 'sticky', top: '1.5rem', zIndex: 100, margin: '0 auto',
        maxWidth: '800px', borderRadius: '99px', padding: '0.75rem 2rem',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        marginTop: '1.5rem'
      }}>
        <div className="flex-center" style={{ gap: '0.75rem', cursor: 'pointer' }} onClick={() => setView('home')}>
          <div style={{ background: 'var(--primary)', padding: '0.5rem', borderRadius: '12px', color: 'white' }}>
            <Zap size={20} fill="white" />
          </div>
          <span style={{ fontSize: '1.25rem', fontWeight: 800, letterSpacing: '-0.02em' }}>Calorie<span className="text-gradient">AI</span></span>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            onClick={() => setView('upload')}
            className={`btn-premium ${view === 'upload' || view === 'dashboard' ? 'btn-premium-primary' : 'btn-premium-secondary'}`}
            style={{ padding: '0.6rem 1.5rem' }}
          >
            <PlusCircle size={18} />
            <span>Scan Plate</span>
          </button>
          <button
            onClick={() => setView('history')}
            className={`btn-premium ${view === 'history' ? 'btn-premium-primary' : 'btn-premium-secondary'}`}
            style={{ padding: '0.6rem 1.5rem' }}
          >
            <History size={18} />
            <span>History</span>
          </button>
        </div>
      </nav>

      <main className="container-premium" style={{ marginTop: '4rem' }}>
        {view === 'home' && (
          <div className="animate-fade-in">
            <LandingHero onStart={() => setView('upload')} />
          </div>
        )}

        {view === 'upload' && (
          <div className="max-w-2xl mx-auto">
            <ImageUpload onPredictions={handlePredictions} />
          </div>
        )}

        {view === 'dashboard' && predictions && (
          <NutritionDashboard
            predictions={predictions}
            qualityWarning={qualityWarning}
            imageUrl={imageUrl}
            onLogMeal={logMeal}
            onCancel={() => setView('upload')}
          />
        )}

        {view === 'history' && (
          <HistoryViewer />
        )}
      </main>
    </div>
  );
}

export default App;
