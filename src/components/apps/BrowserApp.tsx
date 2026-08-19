import React, { useState } from 'react';
import { useOS } from '../../context/OSContext';
import { getTranslation } from '../../utils/translations';
import { Globe, Lock, RotateCw, Home, Plus, X, Search, ShieldCheck, ExternalLink, BookOpen, Code } from 'lucide-react';

interface BrowserTab {
  id: string;
  title: string;
  url: string;
  isInternal?: boolean;
}

export const BrowserApp: React.FC = () => {
  const { settings } = useOS();
  const lang = settings.language || 'tr';
  const t = (key: string, fallback?: string) => getTranslation(lang, key, fallback);
  const isLight = settings.themeMode === 'light';

  const [tabs, setTabs] = useState<BrowserTab[]>([
    {
      id: 'tab-1',
      title: 'Cloud Start',
      url: 'cloud://start',
      isInternal: true
    }
  ]);
  const [activeTabId, setActiveTabId] = useState('tab-1');
  const [urlInput, setUrlInput] = useState('cloud://start');
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const activeTab = tabs.find((t) => t.id === activeTabId) || tabs[0];

  const handleNavigate = (targetUrl: string) => {
    let finalUrl = targetUrl.trim();
    if (!finalUrl) return;

    if (finalUrl === 'cloud://start' || finalUrl === 'about:blank') {
      setUrlInput('cloud://start');
      setTabs((prev) =>
        prev.map((t) => (t.id === activeTabId ? { ...t, url: 'cloud://start', title: 'Cloud Start', isInternal: true } : t))
      );
      return;
    }

    if (!finalUrl.startsWith('http://') && !finalUrl.startsWith('https://') && !finalUrl.startsWith('cloud://')) {
      if (finalUrl.includes('.') && !finalUrl.includes(' ')) {
        finalUrl = 'https://' + finalUrl;
      } else {
        finalUrl = `https://duckduckgo.com/?q=${encodeURIComponent(finalUrl)}`;
      }
    }

    setUrlInput(finalUrl);
    setTabs((prev) =>
      prev.map((t) =>
        t.id === activeTabId
          ? {
              ...t,
              url: finalUrl,
              title: finalUrl.replace(/^https?:\/\//, '').split('/')[0] || 'Web Page',
              isInternal: false
            }
          : t
      )
    );
    setIsLoading(true);
    setTimeout(() => setIsLoading(false), 400);
  };

  const addTab = () => {
    const newId = 'tab_' + Date.now();
    const newTab: BrowserTab = {
      id: newId,
      title: t('browserNewTab', 'New Tab'),
      url: 'cloud://start',
      isInternal: true
    };
    setTabs((prev) => [...prev, newTab]);
    setActiveTabId(newId);
    setUrlInput('cloud://start');
  };

  const closeTab = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (tabs.length === 1) return;
    const nextTabs = tabs.filter((t) => t.id !== id);
    setTabs(nextTabs);
    if (activeTabId === id) {
      const fallbackTab = nextTabs[nextTabs.length - 1];
      setActiveTabId(fallbackTab.id);
      setUrlInput(fallbackTab.url);
    }
  };

  const quickBookmarks = [
    { name: 'DuckDuckGo', url: 'https://duckduckgo.com', icon: Search, desc: 'Search' },
    { name: t('browserWikipedia', 'Wikipedia'), url: 'https://wikipedia.org', icon: BookOpen, desc: 'Encyclopedia' },
    { name: t('browserHackerNews', 'Hacker News'), url: 'https://news.ycombinator.com', icon: Globe, desc: 'Tech News' },
    { name: t('browserGithub', 'GitHub Trends'), url: 'https://github.com/trending', icon: Code, desc: 'Open Source' }
  ];

  return (
    <div
      id="browser-app"
      className={`h-full flex flex-col select-none text-xs font-sans relative ${
        isLight ? 'bg-slate-50 text-slate-800' : 'bg-zinc-950 text-zinc-100'
      }`}
    >
      {/* Tabs Header */}
      <div
        className={`flex items-center gap-1 px-2 pt-1.5 border-b overflow-x-auto shrink-0 ${
          isLight ? 'bg-slate-200/80 border-slate-300' : 'bg-zinc-900 border-zinc-800'
        }`}
      >
        {tabs.map((tab) => {
          const isActive = tab.id === activeTabId;
          return (
            <div
              key={tab.id}
              onClick={() => {
                setActiveTabId(tab.id);
                setUrlInput(tab.url);
              }}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-t-xl max-w-[200px] cursor-pointer transition-all border-t border-x ${
                isActive
                  ? isLight
                    ? 'bg-white border-slate-300 text-sky-600 font-bold shadow-sm'
                    : 'bg-zinc-950 border-zinc-700 text-sky-400 font-bold shadow-sm'
                  : isLight
                  ? 'bg-slate-200/50 border-transparent text-slate-600 hover:bg-slate-300/60'
                  : 'bg-zinc-900/60 border-transparent text-zinc-400 hover:bg-zinc-800'
              }`}
            >
              <Globe size={13} className="text-sky-500 shrink-0" />
              <span className="truncate text-xs">{tab.title}</span>
              {tabs.length > 1 && (
                <button
                  onClick={(e) => closeTab(e, tab.id)}
                  className="p-0.5 rounded text-zinc-400 hover:text-rose-500 transition-colors"
                >
                  <X size={12} />
                </button>
              )}
            </div>
          );
        })}
        <button
          onClick={addTab}
          className={`p-1.5 rounded-lg transition-colors ml-1 ${
            isLight ? 'text-slate-600 hover:bg-slate-300' : 'text-zinc-400 hover:bg-zinc-800 text-white'
          }`}
          title={t('browserNewTab', 'New Tab')}
        >
          <Plus size={14} />
        </button>
      </div>

      {/* URL Controls Bar */}
      <div
        className={`flex items-center gap-2 px-3 py-2 border-b shrink-0 ${
          isLight ? 'bg-white border-slate-200 shadow-sm' : 'bg-zinc-950 border-zinc-800'
        }`}
      >
        <div className="flex items-center gap-1">
          <button
            onClick={() => handleNavigate(activeTab.url)}
            className="p-1.5 rounded-xl hover:bg-black/5 dark:hover:bg-zinc-800 transition"
            title={t('browserReload', 'Reload')}
          >
            <RotateCw size={14} className={isLoading ? 'animate-spin text-sky-500' : ''} />
          </button>
          <button
            onClick={() => handleNavigate('cloud://start')}
            className="p-1.5 rounded-xl hover:bg-black/5 dark:hover:bg-zinc-800 transition"
            title={t('browserHome', 'Home')}
          >
            <Home size={14} />
          </button>
        </div>

        {/* Address Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleNavigate(urlInput);
          }}
          className={`flex-1 flex items-center gap-2 px-3.5 py-1.5 rounded-xl border focus-within:ring-2 focus-within:ring-sky-500 ${
            isLight ? 'bg-slate-100 border-slate-200' : 'bg-zinc-900 border-zinc-800'
          }`}
        >
          <Lock size={12} className="text-emerald-500 shrink-0" />
          <input
            type="text"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder={t('browserSearchPlaceholder', 'Search or enter URL...')}
            className="w-full bg-transparent text-xs border-none outline-none focus:ring-0 p-0 font-mono select-text"
          />
        </form>
      </div>

      {/* Bookmarks Bar */}
      <div
        className={`flex items-center gap-2 px-3 py-1 border-b text-[11px] overflow-x-auto shrink-0 ${
          isLight ? 'bg-slate-100 border-slate-200 text-slate-600' : 'bg-zinc-900/60 border-zinc-800/80 text-zinc-400'
        }`}
      >
        {quickBookmarks.map((bm, i) => {
          const BookmarkIcon = bm.icon;
          return (
            <button
              key={i}
              onClick={() => handleNavigate(bm.url)}
              className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg hover:bg-black/10 dark:hover:bg-zinc-800 transition shrink-0"
            >
              <BookmarkIcon size={12} className="text-sky-500" />
              <span>{bm.name}</span>
            </button>
          );
        })}
      </div>

      {/* Browser Viewport */}
      <div className="flex-1 relative overflow-y-auto p-6">
        {activeTab.isInternal || activeTab.url === 'cloud://start' ? (
          <div className="max-w-3xl mx-auto space-y-6 text-center">
            <div className="py-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-500/20 text-sky-500 text-xs mb-3 font-semibold">
                <Globe size={14} />
                <span>CloudBrowser v7.0 • Fast Secure Engine</span>
              </div>
              <h2 className={`text-2xl font-bold mb-2 ${isLight ? 'text-slate-900' : 'text-white'}`}>
                {t('app_browser_name', 'CloudBrowser')}
              </h2>
              <p className={`text-xs max-w-md mx-auto ${isLight ? 'text-slate-500' : 'text-zinc-400'}`}>
                {t('app_browser_desc', 'Fast and secure cloud web browser.')}
              </p>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (searchQuery.trim()) {
                    handleNavigate(searchQuery);
                  }
                }}
                className={`max-w-xl mx-auto mt-6 flex items-center gap-2 border rounded-2xl p-1.5 shadow-lg focus-within:ring-2 focus-within:ring-sky-500 ${
                  isLight ? 'bg-white border-slate-200' : 'bg-zinc-900 border-zinc-700'
                }`}
              >
                <Search size={18} className="text-zinc-400 ml-3 shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('browserSearchPlaceholder', 'Search the web or enter URL...')}
                  className="w-full bg-transparent border-none outline-none text-xs px-2 py-1 select-text"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-gradient-to-r from-sky-500 to-blue-600 text-white rounded-xl font-bold text-xs shadow transition"
                >
                  {t('search', 'Search')}
                </button>
              </form>
            </div>

            {/* Quick Bookmarks Grid */}
            <div className="text-left">
              <h3 className={`text-xs font-bold uppercase tracking-wider mb-3 ${isLight ? 'text-slate-500' : 'text-zinc-400'}`}>
                {t('browserQuickLinks', 'Quick Links')}
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {quickBookmarks.map((bm, i) => {
                  const BookmarkIcon = bm.icon;
                  return (
                    <button
                      key={i}
                      onClick={() => handleNavigate(bm.url)}
                      className={`p-3.5 border rounded-2xl text-left transition group ${
                        isLight
                          ? 'bg-white border-slate-200 hover:border-sky-400 hover:shadow-md'
                          : 'bg-zinc-900/70 border-zinc-800 hover:border-sky-500/50 hover:bg-zinc-900'
                      }`}
                    >
                      <div className="w-8 h-8 rounded-xl bg-sky-500/10 text-sky-500 flex items-center justify-center mb-2 group-hover:scale-105 transition">
                        <BookmarkIcon size={16} />
                      </div>
                      <div className={`font-bold text-xs truncate ${isLight ? 'text-slate-900' : 'text-white'}`}>{bm.name}</div>
                      <div className="text-[10px] text-zinc-500 truncate mt-0.5">{bm.desc}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center">
            <div className="w-16 h-16 rounded-2xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-500 mb-4 shadow">
              <Globe size={32} />
            </div>
            <h3 className={`text-base font-bold mb-1 ${isLight ? 'text-slate-900' : 'text-white'}`}>{activeTab.title}</h3>
            <p className="text-xs text-zinc-500 max-w-sm mb-4 font-mono">{activeTab.url}</p>
            <div className={`p-4 border rounded-2xl max-w-md text-left text-xs space-y-2 ${
              isLight ? 'bg-white border-slate-200' : 'bg-zinc-900 border-zinc-800'
            }`}>
              <div className="flex items-center gap-2 text-emerald-500 font-semibold">
                <ShieldCheck size={16} />
                <span>Sandbox Security Guard Active</span>
              </div>
              <p className="text-zinc-500 text-[11px]">
                External web pages with frame protection headers can be safely visited in an external tab.
              </p>
              <div className="pt-2">
                <button
                  onClick={() => window.open(activeTab.url, '_blank')}
                  className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition flex items-center gap-2 shadow"
                >
                  <ExternalLink size={13} />
                  <span>{t('downloadToDevice', 'Open in External Tab')}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
