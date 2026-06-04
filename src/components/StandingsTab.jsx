export default function StandingsTab({ teams, fixtures, results }) {
  if (fixtures.length === 0) {
    return (
      <div className="card-glass rounded-2xl p-8 text-center">
        <div className="flex justify-center mb-3">
          <svg className="w-14 h-14 text-pitch-400" fill="none" stroke="currentColor" strokeWidth="1.2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/></svg>
        </div>
        <p className="text-pitch-200 font-display text-xl uppercase tracking-wide">Belum ada data</p>
        <p className="text-pitch-300/60 text-sm mt-1">Buat jadwal dan masukkan hasil pertandingan</p>
      </div>
    );
  }

  const getStandings = () => {
    const t = {};
    teams.forEach(n => { t[n.id]={obj:n,p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0}; });
    fixtures.forEach(f => {
      const r = results[f.id];
      if(!r) return;
      const h = t[f.home], a = t[f.away];
      if(!h || !a) return; // safety check
      h.p++; a.p++;
      // Ensure scores are integers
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
        // 1. Points (descending)
        if(b.pts !== a.pts) return b.pts - a.pts;
        // 2. Goal difference (descending)
        const gdA = a.gf - a.ga, gdB = b.gf - b.ga;
        if(gdB !== gdA) return gdB - gdA;
        // 3. Goals for (descending)
        if(b.gf !== a.gf) return b.gf - a.gf;
        // 4. Alphabetical by player name
        return a.obj.player.localeCompare(b.obj.player);
      })
      .map(s => ({...s, gd: s.gf - s.ga}));
  };

  const rows = getStandings();
  const doneCount = fixtures.filter(f => results[f.id]).length;
  const totalCount = fixtures.length;

  const rankIcons = [
    <svg key="r1" className="w-5 h-5 inline text-gold-300" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>,
    <svg key="r2" className="w-5 h-5 inline text-pitch-200" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>,
    <svg key="r3" className="w-5 h-5 inline text-pitch-400/70" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
  ];

  return (
    <div>
      <div className="card-glass rounded-2xl p-4 mb-5 text-sm text-pitch-200">
        <span>Klasemen diperbarui otomatis · {doneCount}/{totalCount} match selesai</span>
      </div>

      {doneCount === totalCount && totalCount > 0 && (
        <div className="card-dark border border-gold-500/30 rounded-2xl p-5 text-center mb-5 confetti-anim">
          <div className="flex justify-center mb-2">
            <svg className="w-10 h-10 text-gold-300" fill="none" stroke="currentColor" strokeWidth="1.4" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 2h12v7a6 6 0 01-12 0V2zm0 0H3a1 1 0 00-1 1v2a4 4 0 004 4m12-7h3a1 1 0 011 1v2a4 4 0 01-4 4m-6 7v3m0 0H9m3 0h3"/></svg>
          </div>
          <p className="font-display text-2xl font-800 uppercase tracking-wide text-gold-300">{rows[0]?.obj?.player || '-'}</p>
          <p className="text-pitch-200 text-sm">Juara Liga PES!</p>
        </div>
      )}

      <div className="card-dark rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-pitch-700/50">
                <th className="text-left px-4 py-3 font-display uppercase tracking-wider text-pitch-300 text-xs">#</th>
                <th className="text-left px-4 py-3 font-display uppercase tracking-wider text-pitch-300 text-xs">Tim</th>
                <th className="text-center px-2 py-3 font-display uppercase tracking-wider text-pitch-300 text-xs">M</th>
                <th className="text-center px-2 py-3 font-display uppercase tracking-wider text-pitch-300 text-xs">W</th>
                <th className="text-center px-2 py-3 font-display uppercase tracking-wider text-pitch-300 text-xs">D</th>
                <th className="text-center px-2 py-3 font-display uppercase tracking-wider text-pitch-300 text-xs">L</th>
                <th className="text-center px-2 py-3 font-display uppercase tracking-wider text-pitch-300 text-xs">GF</th>
                <th className="text-center px-2 py-3 font-display uppercase tracking-wider text-pitch-300 text-xs">GA</th>
                <th className="text-center px-2 py-3 font-display uppercase tracking-wider text-pitch-300 text-xs">GD</th>
                <th className="text-center px-4 py-3 font-display uppercase tracking-wider text-gold-400 text-xs">Pts</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => {
                const isFirst = i === 0;
                return (
                  <tr key={r.obj.id} className={`${isFirst ? 'rank-1-row' : ''} border-b border-pitch-800/50 last:border-0 hover:bg-pitch-800/20 transition-colors`}>
                    <td className="px-4 py-3 font-display text-base">
                      {rankIcons[i] || <span className="text-pitch-300 text-sm">{i+1}</span>}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <img src={r.obj.logo} alt={r.obj.team} className="w-6 h-6 object-contain shrink-0" onError={(e) => e.target.src=`https://ui-avatars.com/api/?name=${encodeURIComponent(r.obj.team)}&background=random&color=fff`} />
                        <div className="flex flex-col">
                          <span className={`font-display font-600 uppercase tracking-wide leading-tight ${isFirst ? 'text-gold-300' : 'text-white'}`}>{r.obj.player}</span>
                          <span className="text-[10px] text-pitch-300 leading-none">{r.obj.team}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-2 py-3 text-center font-body text-pitch-200">{r.p}</td>
                    <td className="px-2 py-3 text-center font-body text-pitch-100">{r.w}</td>
                    <td className="px-2 py-3 text-center font-body text-pitch-200">{r.d}</td>
                    <td className="px-2 py-3 text-center font-body text-pitch-300">{r.l}</td>
                    <td className="px-2 py-3 text-center font-body text-pitch-200">{r.gf}</td>
                    <td className="px-2 py-3 text-center font-body text-pitch-200">{r.ga}</td>
                    <td className={`px-2 py-3 text-center font-body ${r.gd>0?'text-pitch-200':r.gd<0?'text-red-400/70':'text-pitch-300'}`}>{r.gd>0?'+':''}{r.gd}</td>
                    <td className={`px-4 py-3 text-center font-display font-800 text-lg ${isFirst ? 'text-gold-300' : 'text-white'}`}>{r.pts}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-2 border-t border-pitch-700/30 text-xs text-pitch-300/60 font-body">
          M=Main · W=Menang · D=Seri · L=Kalah · GF=Gol Masuk · GA=Gol Kemasukan · GD=Selisih · Pts=Poin
        </div>
      </div>
    </div>
  );
}
