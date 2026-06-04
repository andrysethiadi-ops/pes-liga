import { useState } from 'react';
import { TEAM_OPTIONS } from '../data/teams';

// Group teams by league for the select dropdown
const groupedTeams = TEAM_OPTIONS.reduce((acc, team) => {
  if (!acc[team.league]) acc[team.league] = [];
  acc[team.league].push(team);
  return acc;
}, {});

export default function SetupTab({ teams, onAddTeam, onRemoveTeam, onGenerateFixtures }) {
  const [playerName, setPlayerName] = useState('');
  const [teamName, setTeamName] = useState('');

  const handleAdd = () => {
    if (!playerName.trim() || !teamName) return;
    const selectedTeam = TEAM_OPTIONS.find(t => t.name === teamName);
    const success = onAddTeam({
      player: playerName.trim(),
      team: teamName,
      logo: selectedTeam?.logo
    });
    if (success) {
      setPlayerName('');
      setTeamName('');
    }
  };

  // Double round-robin: each pair meets twice (home & away)
  const matchesCount = teams.length * (teams.length - 1);

  return (
    <div>
      <div className="card-glass rounded-2xl p-5 mb-5">
        <p className="text-pitch-100 text-sm mb-3 font-body">Tambahkan tim peserta. Sistem akan mengundi pasangan pertandingan secara acak (round-robin <strong>2 putaran</strong> — setiap tim bertemu 2 kali: kandang &amp; tandang).</p>
        <div className="flex flex-col gap-2 mb-4 sm:flex-row">
          <input 
            type="text" 
            placeholder="Nama Pemain (mis. Budi)" 
            maxLength="30"
            className="input-field flex-1 px-4 py-2.5 rounded-xl text-sm font-body"
            value={playerName}
            onChange={e => setPlayerName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAdd()}
          />
          <select 
            className="input-field flex-1 px-4 py-2.5 rounded-xl text-sm font-body"
            value={teamName}
            onChange={e => setTeamName(e.target.value)}
          >
            <option value="" disabled>Pilih Tim Bola</option>
            {Object.entries(groupedTeams).map(([league, leagueTeams]) => (
              <optgroup key={league} label={league}>
                {leagueTeams.map(t => (
                  <option key={`${league}-${t.name}`} value={t.name}>{t.name}</option>
                ))}
              </optgroup>
            ))}
          </select>
          <button onClick={handleAdd} className="btn-primary px-5 py-2.5 rounded-xl text-sm flex items-center justify-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4"/></svg>
            Tambah
          </button>
        </div>
        <div className="flex flex-wrap gap-2 min-h-[32px]">
          {teams.length === 0 ? (
            <span className="text-pitch-300/50 text-sm italic">Belum ada tim...</span>
          ) : (
            teams.map((t, i) => (
              <div key={t.id} className="team-chip flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-body text-white">
                <span className="w-5 h-5 bg-pitch-400/30 rounded-full flex items-center justify-center text-xs text-pitch-200 font-display font-600 shrink-0">{i+1}</span>
                <img src={t.logo} alt={t.team} className="w-6 h-6 object-contain shrink-0" onError={(e) => e.target.src=`https://ui-avatars.com/api/?name=${t.team}&background=random&color=fff`} />
                <div className="flex flex-col leading-none mr-2">
                  <span className="font-600">{t.player}</span>
                  <span className="text-[10px] text-pitch-300 truncate max-w-[100px]" title={t.team}>{t.team}</span>
                </div>
                <button onClick={() => onRemoveTeam(t.id)} className="ml-auto text-pitch-300/50 hover:text-red-400 transition-colors text-base leading-none font-bold">×</button>
              </div>
            ))
          )}
        </div>
      </div>

      {teams.length >= 2 && (
        <div className="card-dark rounded-xl px-4 py-3 mb-5 flex items-center gap-3 text-sm text-pitch-100">
          <span className="text-pitch-300 text-lg">ℹ️</span>
          <span>
            <strong className="text-white">{teams.length} tim</strong> terdaftar — akan ada <strong className="text-gold-300">{matchesCount} pertandingan</strong> (round-robin 2 putaran)
          </span>
        </div>
      )}

      <div className="flex gap-3 flex-wrap">
        <button 
          onClick={onGenerateFixtures} 
          disabled={teams.length < 2}
          className="btn-gold px-6 py-3 rounded-xl text-sm flex items-center gap-2 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="3"/><circle cx="7" cy="7" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/><circle cx="17" cy="17" r="1.2" fill="currentColor"/><circle cx="17" cy="7" r="1.2" fill="currentColor"/><circle cx="7" cy="17" r="1.2" fill="currentColor"/></svg>
          Undi &amp; Buat Jadwal
        </button>
      </div>
    </div>
  );
}
