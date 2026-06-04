import { useState } from 'react';

export default function HistoryTab({ seasons, onDeleteSeason, onLoadSeason }) {
  const [expandedId, setExpandedId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  if (seasons.length === 0) {
    return (
      <div className="card-glass rounded-2xl p-8 text-center">
        <div className="flex justify-center mb-3">
          <svg className="w-14 h-14 text-pitch-400" fill="none" stroke="currentColor" strokeWidth="1.2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
        </div>
        <p className="text-pitch-200 font-display text-xl uppercase tracking-wide">Belum ada histori</p>
        <p className="text-pitch-300/60 text-sm mt-1">Selesaikan liga dan simpan sebagai season untuk melihat histori</p>
      </div>
    );
  }

  const getStandings = (season) => {
    const t = {};
    season.teams.forEach(n => { t[n.id]={obj:n,p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0}; });
    season.fixtures.forEach(f => {
      const r = season.results[f.id];
      if(!r) return;
      const h = t[f.home], a = t[f.away];
      if(!h || !a) return;
      h.p++; a.p++;
      const hs = parseInt(r.homeScore, 10) || 0;
      const as = parseInt(r.awayScore, 10) || 0;
      h.gf += hs; h.ga += as;
      a.gf += as; a.ga += hs;
      if(hs > as) { h.w++; h.pts += 3; a.l++; }
      else if(as > hs) { a.w++; a.pts += 3; h.l++; }
      else { h.d++; h.pts++; a.d++; a.pts++; }
    });
    return Object.values(t)
      .sort((a, b) => {
        if(b.pts !== a.pts) return b.pts - a.pts;
        const gdA = a.gf - a.ga, gdB = b.gf - b.ga;
        if(gdB !== gdA) return gdB - gdA;
        return b.gf - a.gf;
      })
      .map(s => ({...s, gd: s.gf - s.ga}));
  };

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div>
      <div className="card-glass rounded-2xl p-4 mb-5">
        <div className="flex items-center justify-between">
          <span className="font-display text-sm uppercase tracking-wider text-pitch-200">
            📚 Total {seasons.length} Season Tersimpan
          </span>
        </div>
      </div>

      <div className="space-y-4">
        {seasons.map((season, sIdx) => {
          const isExpanded = expandedId === season.id;
          const standings = isExpanded ? getStandings(season) : [];
          const doneCount = season.fixtures.filter(f => season.results[f.id]).length;
          const totalCount = season.fixtures.length;
          const champion = (() => {
            const s = getStandings(season);
            return s.length > 0 ? s[0] : null;
          })();

          return (
            <div key={season.id} className="card-dark rounded-2xl overflow-hidden border border-pitch-700/40 transition-all">
              {/* Season header - clickable */}
              <button
                onClick={() => setExpandedId(isExpanded ? null : season.id)}
                className="w-full px-5 py-4 flex items-center gap-4 hover:bg-pitch-800/30 transition-colors text-left"
              >
                {/* Trophy / Number */}
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-gold-500/20 to-gold-500/5 border border-gold-500/20 flex items-center justify-center shrink-0">
                  <span className="font-display font-800 text-gold-300 text-lg">S{seasons.length - sIdx}</span>
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <h3 className="font-display font-700 text-white text-lg uppercase tracking-wide truncate">{season.name}</h3>
                    {doneCount === totalCount && totalCount > 0 && (
                      <span className="text-[10px] bg-gold-500/20 text-gold-300 px-1.5 py-0.5 rounded-full font-body shrink-0">Selesai</span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-xs text-pitch-300">
                    <span>{season.teams.length} tim</span>
                    <span>·</span>
                    <span>{doneCount}/{totalCount} match</span>
                    <span>·</span>
                    <span>{formatDate(season.savedAt)}</span>
                  </div>
                  {champion && (
                    <div className="flex items-center gap-1.5 mt-1">
                      <svg className="w-3.5 h-3.5 text-gold-300" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
                      <img src={champion.obj.logo} alt="" className="w-4 h-4 object-contain" onError={(e) => e.target.style.display='none'} />
                      <span className="text-xs text-gold-300 font-display font-600 uppercase">{champion.obj.player}</span>
                      <span className="text-[10px] text-pitch-400">({champion.pts} pts)</span>
                    </div>
                  )}
                </div>

                {/* Expand arrow */}
                <svg className={`w-5 h-5 text-pitch-400 transition-transform shrink-0 ${isExpanded ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7"/>
                </svg>
              </button>

              {/* Expanded content */}
              {isExpanded && (
                <div className="border-t border-pitch-700/40">
                  {/* Standings table */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-pitch-700/50">
                          <th className="text-left px-4 py-2.5 font-display uppercase tracking-wider text-pitch-300 text-[11px]">#</th>
                          <th className="text-left px-4 py-2.5 font-display uppercase tracking-wider text-pitch-300 text-[11px]">Tim</th>
                          <th className="text-center px-2 py-2.5 font-display uppercase tracking-wider text-pitch-300 text-[11px]">M</th>
                          <th className="text-center px-2 py-2.5 font-display uppercase tracking-wider text-pitch-300 text-[11px]">W</th>
                          <th className="text-center px-2 py-2.5 font-display uppercase tracking-wider text-pitch-300 text-[11px]">D</th>
                          <th className="text-center px-2 py-2.5 font-display uppercase tracking-wider text-pitch-300 text-[11px]">L</th>
                          <th className="text-center px-2 py-2.5 font-display uppercase tracking-wider text-pitch-300 text-[11px]">GD</th>
                          <th className="text-center px-3 py-2.5 font-display uppercase tracking-wider text-gold-400 text-[11px]">Pts</th>
                        </tr>
                      </thead>
                      <tbody>
                        {standings.map((r, i) => (
                          <tr key={r.obj.id} className={`${i === 0 ? 'bg-gold-500/5' : ''} border-b border-pitch-800/50 last:border-0`}>
                            <td className="px-4 py-2 font-display text-sm">
                              {i === 0 ? (
                                <svg className="w-4 h-4 inline text-gold-300" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
                              ) : <span className="text-pitch-300">{i+1}</span>}
                            </td>
                            <td className="px-4 py-2">
                              <div className="flex items-center gap-2">
                                <img src={r.obj.logo} alt="" className="w-5 h-5 object-contain shrink-0" onError={(e) => e.target.src=`https://ui-avatars.com/api/?name=${encodeURIComponent(r.obj.team)}&background=random&color=fff&size=20`} />
                                <div className="flex flex-col">
                                  <span className={`font-display font-600 text-xs uppercase tracking-wide leading-tight ${i === 0 ? 'text-gold-300' : 'text-white'}`}>{r.obj.player}</span>
                                  <span className="text-[9px] text-pitch-400 leading-none">{r.obj.team}</span>
                                </div>
                              </div>
                            </td>
                            <td className="px-2 py-2 text-center font-body text-pitch-200 text-xs">{r.p}</td>
                            <td className="px-2 py-2 text-center font-body text-pitch-100 text-xs">{r.w}</td>
                            <td className="px-2 py-2 text-center font-body text-pitch-200 text-xs">{r.d}</td>
                            <td className="px-2 py-2 text-center font-body text-pitch-300 text-xs">{r.l}</td>
                            <td className={`px-2 py-2 text-center font-body text-xs ${r.gd>0?'text-pitch-200':r.gd<0?'text-red-400/70':'text-pitch-300'}`}>{r.gd>0?'+':''}{r.gd}</td>
                            <td className={`px-3 py-2 text-center font-display font-800 text-sm ${i === 0 ? 'text-gold-300' : 'text-white'}`}>{r.pts}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Action buttons */}
                  <div className="px-5 py-3 border-t border-pitch-700/30 flex gap-2 flex-wrap">
                    <button
                      onClick={() => onLoadSeason(season)}
                      className="btn-ghost text-xs px-3 py-1.5 rounded-lg flex items-center gap-1.5"
                    >
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"/></svg>
                      Muat Season Ini
                    </button>
                    {confirmDeleteId === season.id ? (
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-red-400">Yakin hapus?</span>
                        <button
                          onClick={() => { onDeleteSeason(season.id); setConfirmDeleteId(null); }}
                          className="text-xs px-2.5 py-1.5 rounded-lg bg-red-500/20 border border-red-500/30 text-red-400 hover:bg-red-500/30 transition-colors"
                        >
                          Ya, Hapus
                        </button>
                        <button
                          onClick={() => setConfirmDeleteId(null)}
                          className="text-xs px-2.5 py-1.5 rounded-lg text-pitch-300 hover:text-white transition-colors"
                        >
                          Batal
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setConfirmDeleteId(season.id)}
                        className="text-xs px-3 py-1.5 rounded-lg border border-red-500/20 text-red-400/60 hover:text-red-400 hover:border-red-500/40 transition-colors flex items-center gap-1.5"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                        Hapus
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
