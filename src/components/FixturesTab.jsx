import { useState } from 'react';

export default function FixturesTab({ fixtures, results, onSaveScore, onEditScore, teams }) {
  if (fixtures.length === 0) {
    return (
      <div className="card-glass rounded-2xl p-8 text-center">
        <div className="flex justify-center mb-3">
          <svg className="w-14 h-14 text-pitch-400" fill="none" stroke="currentColor" strokeWidth="1.2" viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="3"/><circle cx="7" cy="7" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="17" cy="17" r="1.3" fill="currentColor"/><circle cx="17" cy="7" r="1.3" fill="currentColor"/><circle cx="7" cy="17" r="1.3" fill="currentColor"/></svg>
        </div>
        <p className="text-pitch-200 font-display text-xl uppercase tracking-wide">Belum ada jadwal</p>
        <p className="text-pitch-300/60 text-sm mt-1">Tambah tim dan klik "Undi & Buat Jadwal"</p>
      </div>
    );
  }

  const doneCount = fixtures.filter(f => results[f.id]).length;
  const totalCount = fixtures.length;
  const pct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

  const getWinner = () => {
    const t = {};
    teams.forEach(n => { t[n.id]={obj:n,p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0}; });
    fixtures.forEach(f => {
      const r = results[f.id];
      if(!r) return;
      const h=t[f.home], a=t[f.away];
      if(!h || !a) return; // safety check
      h.p++; a.p++;
      const hs = parseInt(r.homeScore, 10) || 0;
      const as = parseInt(r.awayScore, 10) || 0;
      h.gf += hs; h.ga += as;
      a.gf += as; a.ga += hs;
      if(hs > as){h.w++;h.pts+=3;a.l++;}
      else if(as > hs){a.w++;a.pts+=3;h.l++;}
      else{h.d++;h.pts++;a.d++;a.pts++;}
    });
    const s = Object.values(t)
      .sort((a,b) => {
        if(b.pts !== a.pts) return b.pts - a.pts;
        const gdA = a.gf - a.ga, gdB = b.gf - b.ga;
        if(gdB !== gdA) return gdB - gdA;
        return b.gf - a.gf;
      });
    return s.length ? s[0].obj.player : '-';
  };

  return (
    <div>
      <div className="card-glass rounded-2xl p-4 mb-5">
        <div className="flex items-center justify-between mb-2">
          <span className="font-display text-sm uppercase tracking-wider text-pitch-200">Progress Pertandingan</span>
          <span className="font-display font-600 text-gold-300 text-lg">{doneCount}/{totalCount}</span>
        </div>
        <div className="progress-bar h-2"><div className="progress-fill h-2" style={{width: `${pct}%`}}></div></div>
        <div className="flex justify-between mt-1.5 text-xs text-pitch-300">
          <span>{doneCount} selesai</span><span>{totalCount - doneCount} tersisa</span>
        </div>
      </div>

      {doneCount === totalCount && totalCount > 0 && (
        <div className="card-dark border border-gold-500/30 rounded-2xl p-6 text-center mb-5 confetti-anim">
          <div className="flex justify-center mb-2">
            <svg className="w-12 h-12 text-gold-300" fill="none" stroke="currentColor" strokeWidth="1.4" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 2h12v7a6 6 0 01-12 0V2zm0 0H3a1 1 0 00-1 1v2a4 4 0 004 4m12-7h3a1 1 0 011 1v2a4 4 0 01-4 4m-6 7v3m0 0H9m3 0h3"/></svg>
          </div>
          <p className="font-display text-3xl font-800 uppercase tracking-wide text-gold-300">{getWinner()}</p>
          <p className="text-pitch-200 text-sm mt-1">Juara Liga PES!</p>
        </div>
      )}

      {fixtures.map((f, idx) => (
        <MatchCard key={f.id} match={f} index={idx} result={results[f.id]} teams={teams} onSaveScore={onSaveScore} onEditScore={onEditScore} />
      ))}
    </div>
  );
}

function MatchCard({ match, index, result, teams, onSaveScore, onEditScore }) {
  const [homeScore, setHomeScore] = useState(0);
  const [awayScore, setAwayScore] = useState(0);

  const hTeam = teams.find(t => t.id === match.home);
  const aTeam = teams.find(t => t.id === match.away);
  const done = !!result;

  // Parse stored results as integers for display comparison
  const rHomeScore = done ? (parseInt(result.homeScore, 10) || 0) : 0;
  const rAwayScore = done ? (parseInt(result.awayScore, 10) || 0) : 0;

  const handleSave = () => {
    onSaveScore(match.id, parseInt(homeScore, 10) || 0, parseInt(awayScore, 10) || 0);
  };

  if (!hTeam || !aTeam) {
    return (
      <div className="match-card card-dark rounded-2xl p-4 mb-3 border border-red-500/40">
        <p className="text-red-400 text-sm">⚠️ Error: Tim tidak ditemukan (Match {index+1})</p>
      </div>
    );
  }

  return (
    <div className="match-card card-dark rounded-2xl p-4 mb-3 border border-pitch-700/40">
      <div className="flex items-center justify-between mb-3">
        <span className="font-display text-xs uppercase tracking-wider text-pitch-300">Match {index+1}</span>
        {done ? (
          <span className="text-xs bg-pitch-400/20 text-pitch-200 px-2 py-0.5 rounded-full font-body">✓ Selesai</span>
        ) : (
          <span className="text-xs bg-gold-500/10 text-gold-300 px-2 py-0.5 rounded-full font-body">Belum dimainkan</span>
        )}
      </div>
      <div className="grid grid-cols-3 items-center gap-2 mb-3">
        <div className="text-right flex flex-col items-end justify-center">
          <div className="flex items-center gap-2 justify-end mb-1">
            <div className="flex flex-col text-right">
              <span className={`font-display font-600 text-base uppercase tracking-wide leading-tight ${done && rHomeScore > rAwayScore ? 'text-gold-300' : 'text-white'}`}>{hTeam.player}</span>
              <span className="text-[10px] text-pitch-300 leading-none">{hTeam.team}</span>
            </div>
            <img src={hTeam.logo} alt={hTeam.team} className="w-8 h-8 object-contain shrink-0" onError={(e) => e.target.src=`https://ui-avatars.com/api/?name=${encodeURIComponent(hTeam.team)}&background=random&color=fff`} />
          </div>
          {done && rHomeScore > rAwayScore ? (
            <span className="flex items-center justify-end gap-1 text-[11px] text-gold-400">
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg> Menang
            </span>
          ) : done && rHomeScore === rAwayScore ? (
            <span className="text-[11px] text-pitch-300 text-right block">Seri</span>
          ) : done ? (
            <span className="text-[11px] text-red-400/70 text-right block">Kalah</span>
          ) : null}
        </div>
        <div className="text-center">
          {done ? (
            <div className="font-display font-800 text-2xl tracking-wide">{rHomeScore} <span className="text-pitch-300">–</span> {rAwayScore}</div>
          ) : (
            <div className="flex items-center justify-center gap-1 sm:gap-2">
              <input type="number" min="0" max="99" value={homeScore} onChange={e => setHomeScore(e.target.value)} className="score-input" />
              <span className="text-pitch-300 font-display font-600 text-lg">–</span>
              <input type="number" min="0" max="99" value={awayScore} onChange={e => setAwayScore(e.target.value)} className="score-input" />
            </div>
          )}
        </div>
        <div className="text-left flex flex-col items-start justify-center">
          <div className="flex items-center gap-2 justify-start mb-1">
            <img src={aTeam.logo} alt={aTeam.team} className="w-8 h-8 object-contain shrink-0" onError={(e) => e.target.src=`https://ui-avatars.com/api/?name=${encodeURIComponent(aTeam.team)}&background=random&color=fff`} />
            <div className="flex flex-col text-left">
              <span className={`font-display font-600 text-base uppercase tracking-wide leading-tight ${done && rAwayScore > rHomeScore ? 'text-gold-300' : 'text-white'}`}>{aTeam.player}</span>
              <span className="text-[10px] text-pitch-300 leading-none">{aTeam.team}</span>
            </div>
          </div>
          {done && rAwayScore > rHomeScore ? (
            <span className="flex items-center gap-1 text-[11px] text-gold-400">
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg> Menang
            </span>
          ) : done && rHomeScore === rAwayScore ? (
            <span className="text-[11px] text-pitch-300">Seri</span>
          ) : done ? (
            <span className="text-[11px] text-red-400/70">Kalah</span>
          ) : null}
        </div>
      </div>
      {done ? (
        <button onClick={() => onEditScore(match.id)} className="btn-ghost w-full py-2 rounded-lg text-xs flex items-center justify-center gap-2">
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
          Edit Skor
        </button>
      ) : (
        <button onClick={handleSave} className="btn-primary w-full py-2.5 rounded-lg text-sm flex items-center justify-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/></svg>
          Simpan Skor
        </button>
      )}
    </div>
  );
}
