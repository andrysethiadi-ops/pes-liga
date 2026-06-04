import { useState, useEffect } from 'react';
import Header from './components/Header';
import Tabs from './components/Tabs';
import SetupTab from './components/SetupTab';
import FixturesTab from './components/FixturesTab';
import StandingsTab from './components/StandingsTab';
import HistoryTab from './components/HistoryTab';

let nextId = Date.now();
function genId() { return `t${nextId++}`; }

export default function App() {
  const [activeTab, setActiveTab] = useState('setup');
  const [teams, setTeams] = useState(() => {
    const saved = localStorage.getItem('liga-pes-teams');
    return saved ? JSON.parse(saved) : [];
  });
  const [fixtures, setFixtures] = useState(() => {
    const saved = localStorage.getItem('liga-pes-fixtures');
    return saved ? JSON.parse(saved) : [];
  });
  const [results, setResults] = useState(() => {
    const saved = localStorage.getItem('liga-pes-results');
    return saved ? JSON.parse(saved) : {};
  });
  const [seasons, setSeasons] = useState(() => {
    const saved = localStorage.getItem('liga-pes-seasons');
    return saved ? JSON.parse(saved) : [];
  });

  // Toast state
  const [toast, setToast] = useState('');

  // Save season modal state
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [seasonName, setSeasonName] = useState('');

  useEffect(() => { localStorage.setItem('liga-pes-teams', JSON.stringify(teams)); }, [teams]);
  useEffect(() => { localStorage.setItem('liga-pes-fixtures', JSON.stringify(fixtures)); }, [fixtures]);
  useEffect(() => { localStorage.setItem('liga-pes-results', JSON.stringify(results)); }, [results]);
  useEffect(() => { localStorage.setItem('liga-pes-seasons', JSON.stringify(seasons)); }, [seasons]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2200);
  };

  const handleAddTeam = (teamObj) => {
    if(teams.find(t => t.player.toLowerCase() === teamObj.player.toLowerCase())) {
      showToast('Pemain sudah ada!');
      return false;
    }
    const newTeam = { ...teamObj, id: genId() };
    setTeams([...teams, newTeam]);
    return true;
  };

  const handleRemoveTeam = (id) => {
    setTeams(teams.filter(t => t.id !== id));
  };

  const shuffle = (arr) => {
    const a = [...arr];
    for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
    return a;
  };

  // Generate double round-robin fixtures (each pair meets TWICE: home & away)
  const handleGenerateFixtures = () => {
    if(teams.length < 2) return;
    const s = shuffle(teams);

    let allPairs = [];
    for(let i=0;i<s.length;i++) {
      for(let j=i+1;j<s.length;j++) {
        allPairs.push([s[i], s[j]]);
        allPairs.push([s[j], s[i]]);
      }
    }
    allPairs = shuffle(allPairs);
  
    const ordered = [];
    const remaining = [...allPairs];
    let lastTeamIds = new Set();
  
    while(remaining.length > 0) {
      let idx = remaining.findIndex(([a,b]) => !lastTeamIds.has(a.id) && !lastTeamIds.has(b.id));
      if(idx === -1) idx = 0;
      const pair = remaining.splice(idx, 1)[0];
      ordered.push(pair);
      lastTeamIds = new Set([pair[0].id, pair[1].id]);
    }
  
    const newFixtures = ordered.map(([home, away], i) => ({
      id: `m${i+1}`,
      home: home.id,
      away: away.id
    }));

    setFixtures(newFixtures);
    setResults({});
    showToast('🎲 Jadwal berhasil diundi! (2 putaran)');
    setActiveTab('fixtures');
  };

  const handleSaveScore = (matchId, homeScore, awayScore) => {
    const h = parseInt(homeScore, 10) || 0;
    const a = parseInt(awayScore, 10) || 0;
    setResults(prev => ({
      ...prev,
      [matchId]: { homeScore: h, awayScore: a }
    }));
    showToast('Skor disimpan!');
  };

  const handleEditScore = (matchId) => {
    setResults(prev => {
      const newResults = {...prev};
      delete newResults[matchId];
      return newResults;
    });
  };

  // ===== SEASON MANAGEMENT =====
  const handleOpenSaveModal = () => {
    const nextSeasonNum = seasons.length + 1;
    setSeasonName(`Season ${nextSeasonNum}`);
    setShowSaveModal(true);
  };

  const handleSaveSeason = () => {
    if (!seasonName.trim()) return;
    
    const newSeason = {
      id: `s${Date.now()}`,
      name: seasonName.trim(),
      savedAt: new Date().toISOString(),
      teams: [...teams],
      fixtures: [...fixtures],
      results: {...results}
    };

    setSeasons(prev => [newSeason, ...prev]);
    setShowSaveModal(false);
    setSeasonName('');
    showToast(`🏆 "${newSeason.name}" berhasil disimpan!`);
  };

  const handleDeleteSeason = (seasonId) => {
    setSeasons(prev => prev.filter(s => s.id !== seasonId));
    showToast('Season dihapus');
  };

  const handleLoadSeason = (season) => {
    if(fixtures.length > 0 && !window.confirm('Muat season ini? Data liga saat ini akan ditimpa.')) return;
    setTeams([...season.teams]);
    setFixtures([...season.fixtures]);
    setResults({...season.results});
    setActiveTab('standings');
    showToast(`📂 "${season.name}" berhasil dimuat!`);
  };

  const handleReset = () => {
    if(fixtures.length > 0 && !window.confirm('Reset semua data? Jadwal dan hasil akan dihapus.')) return;
    setTeams([]);
    setFixtures([]);
    setResults({});
    setActiveTab('setup');
    showToast('Data di-reset');
  };

  // Check if all matches are done
  const allMatchesDone = fixtures.length > 0 && fixtures.every(f => results[f.id]);

  return (
    <div className="min-h-screen text-white font-body">
      <Header onReset={handleReset} />
      <Tabs activeTab={activeTab} setActiveTab={setActiveTab} seasonCount={seasons.length} />
      
      <main className="max-w-3xl mx-auto px-4 py-6">
        {activeTab === 'setup' && (
          <SetupTab 
            teams={teams} 
            onAddTeam={handleAddTeam} 
            onRemoveTeam={handleRemoveTeam}
            onGenerateFixtures={handleGenerateFixtures}
          />
        )}
        {activeTab === 'fixtures' && (
          <FixturesTab 
            fixtures={fixtures}
            results={results}
            teams={teams}
            onSaveScore={handleSaveScore}
            onEditScore={handleEditScore}
          />
        )}
        {activeTab === 'standings' && (
          <StandingsTab 
            teams={teams}
            fixtures={fixtures}
            results={results}
          />
        )}
        {activeTab === 'history' && (
          <HistoryTab 
            seasons={seasons}
            onDeleteSeason={handleDeleteSeason}
            onLoadSeason={handleLoadSeason}
          />
        )}

        {/* Save Season button - shown when all matches are done */}
        {allMatchesDone && (activeTab === 'standings' || activeTab === 'fixtures') && (
          <div className="mt-6">
            <button
              onClick={handleOpenSaveModal}
              className="btn-gold w-full px-6 py-3.5 rounded-xl text-sm flex items-center justify-center gap-2 shadow-lg"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"/>
              </svg>
              Simpan Season ke Histori
            </button>
          </div>
        )}
      </main>

      {/* Save Season Modal */}
      {showSaveModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" onClick={() => setShowSaveModal(false)}>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm"></div>
          <div 
            className="relative card-dark rounded-2xl p-6 w-full max-w-md border border-pitch-700/50 shadow-2xl"
            style={{animation: 'confettiPop 0.3s ease'}}
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gold-500/20 to-gold-500/5 border border-gold-500/20 flex items-center justify-center">
                <svg className="w-5 h-5 text-gold-300" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"/>
                </svg>
              </div>
              <div>
                <h2 className="font-display text-xl font-700 uppercase tracking-wide text-white">Simpan Season</h2>
                <p className="text-xs text-pitch-300">Simpan hasil liga saat ini ke histori</p>
              </div>
            </div>
            
            <div className="mb-5">
              <label className="block text-sm text-pitch-200 mb-1.5 font-body">Nama Season</label>
              <input 
                type="text" 
                className="input-field w-full px-4 py-2.5 rounded-xl text-sm font-body"
                value={seasonName}
                onChange={e => setSeasonName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSaveSeason()}
                maxLength={50}
                placeholder="mis. Season 1, Liga Ramadan 2025..."
                autoFocus
              />
            </div>

            <div className="card-glass rounded-xl p-3 mb-5 text-xs text-pitch-200">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-pitch-300">📋</span>
                <span>{teams.length} tim · {fixtures.length} pertandingan · {Object.keys(results).length} hasil</span>
              </div>
            </div>
            
            <div className="flex gap-2">
              <button 
                onClick={() => setShowSaveModal(false)} 
                className="btn-ghost flex-1 py-2.5 rounded-xl text-sm"
              >
                Batal
              </button>
              <button 
                onClick={handleSaveSeason} 
                disabled={!seasonName.trim()}
                className="btn-gold flex-1 py-2.5 rounded-xl text-sm flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/>
                </svg>
                Simpan
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div 
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-pitch-700 border border-pitch-500/50 text-white text-sm font-body px-5 py-2.5 rounded-full shadow-xl whitespace-nowrap"
          style={{animation: 'toastIn 0.25s ease'}}
        >
          {toast}
        </div>
      )}
    </div>
  );
}
