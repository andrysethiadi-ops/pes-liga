export default function Header({ onReset }) {
  return (
    <header className="sticky top-0 z-50 pitch-bg border-b border-pitch-700/50 backdrop-blur-sm">
      <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img src="/logo.png" alt="Liga PES Logo" className="w-10 h-10 rounded-full object-cover shadow-lg shadow-pitch-400/20" />
          <div>
            <h1 className="font-display text-2xl font-800 tracking-wide leading-none text-white uppercase">SAE PES Superleague</h1>
            <p className="text-xs text-pitch-200 font-body">Manajer Turnamen</p>
          </div>
        </div>
        <button onClick={onReset} className="btn-ghost text-xs px-3 py-1.5 rounded-lg flex items-center gap-1.5">
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
          Reset
        </button>
      </div>
    </header>
  );
}
