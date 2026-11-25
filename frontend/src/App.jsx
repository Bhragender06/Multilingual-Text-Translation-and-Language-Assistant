import React, { useState, useEffect, useCallback } from 'react';
import { History as HistoryIcon, Languages, Moon, Settings as SettingsIcon, Sun } from 'lucide-react';
import Home from './pages/Home';
import History from './pages/History';
import Settings from './pages/Settings';
import {
  checkBackendHealth,
  clearAllHistory,
  fetchHistory,
  loadSettings,
  saveSettings,
  toggleFavorite,
} from './services/api';

export default function App() {
  const [page, setPage] = useState('home'); // 'home' | 'history' | 'settings'
  const [settings, setSettings] = useState(() => loadSettings());
  const [backendStatus, setBackendStatus] = useState({ online: false });
  const [history, setHistory] = useState([]);
  const [initialDraft, setInitialDraft] = useState(null);

  // Sync theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.theme]);

  const refreshHistory = useCallback(async () => {
    try {
      const data = await fetchHistory({ settings });
      setHistory(data.items || []);
    } catch {
      // Keep existing list on transient error
    }
  }, [settings]);

  useEffect(() => {
    let active = true;
    checkBackendHealth(settings.backendUrl).then((status) => {
      if (active) setBackendStatus(status);
    });
    refreshHistory();
    return () => {
      active = false;
    };
  }, [settings.backendUrl, refreshHistory]);

  const handleUpdateSettings = (patch) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next);
      return next;
    });
  };

  const handleToggleFavorite = async (entry) => {
    await toggleFavorite({
      translationId: entry.id,
      isFavorite: Boolean(entry.is_favorite),
      settings,
    });
    await refreshHistory();
  };

  const handleClearHistory = async () => {
    await clearAllHistory({ settings });
    setHistory([]);
  };

  const handleSelectEntry = (entry) => {
    setInitialDraft(entry);
    setPage('home');
  };

  const navItems = [
    { id: 'home', label: 'Translator', icon: Languages },
    { id: 'history', label: 'History', icon: HistoryIcon, badge: history.length },
    { id: 'settings', label: 'Settings & Docs', icon: SettingsIcon },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] dark:bg-[#0B0F19] text-slate-900 dark:text-slate-100 transition-colors">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 dark:border-slate-800/90 bg-white/85 dark:bg-slate-950/85 backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setPage('home')}
            className="flex items-center gap-2.5 text-left cursor-pointer"
          >
            <div className="h-9 w-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs">
              <Languages className="h-5 w-5" />
            </div>
            <div>
              <span className="font-display font-bold text-base tracking-tight block leading-none">
                LinguaFlow
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:block mt-0.5">
                NLP Translation Assistant
              </span>
            </div>
          </button>

          <nav className="flex items-center gap-1 bg-slate-100/90 dark:bg-slate-900 p-1 rounded-xl border border-slate-200/60 dark:border-slate-800">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = page === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setPage(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                    active
                      ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                  {typeof item.badge === 'number' && item.badge > 0 && (
                    <span className="rounded-full bg-indigo-100 dark:bg-indigo-950 px-1.5 py-0.2 text-[10px] font-mono text-indigo-700 dark:text-indigo-300">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() =>
              handleUpdateSettings({
                theme: settings.theme === 'dark' ? 'light' : 'dark',
              })
            }
            aria-label="Toggle color theme"
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            {settings.theme === 'dark' ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 py-6 sm:py-8">
        {page === 'home' && (
          <Home
            settings={settings}
            backendStatus={backendStatus}
            history={history}
            initialDraft={initialDraft}
            onClearInitialDraft={() => setInitialDraft(null)}
            onRefreshHistory={refreshHistory}
            onSelectEntry={handleSelectEntry}
            onToggleFavorite={handleToggleFavorite}
            onClearHistory={handleClearHistory}
            onNavigate={setPage}
          />
        )}

        {page === 'history' && (
          <History
            items={history}
            settings={settings}
            onToggleFavorite={handleToggleFavorite}
            onClearHistory={handleClearHistory}
            onRestoreToTranslator={handleSelectEntry}
          />
        )}

        {page === 'settings' && (
          <Settings
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            backendStatus={backendStatus}
            onBackendStatusChange={setBackendStatus}
          />
        )}
      </main>
    </div>
  );
}
