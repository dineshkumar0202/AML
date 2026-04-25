import { useEffect, useState } from 'react';
import { Newspaper, AlertTriangle, ExternalLink, Loader2, RefreshCw } from 'lucide-react';
import { api } from '../services/api';

interface NewsItem {
  id: number;
  title: string;
  source: string;
  date: string;
  summary: string;
  url: string;
}

interface Alert {
  id: number;
  severity: 'high' | 'medium' | 'low';
  type: string;
  message: string;
  timestamp: string;
}

function NewsFeed() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);

  const SEVERITY_STYLE = {
    high: 'border-red-500 bg-red-50 dark:bg-red-900/10 text-red-700 dark:text-red-400',
    medium: 'border-yellow-500 bg-yellow-50 dark:bg-yellow-900/10 text-yellow-700 dark:text-yellow-400',
    low: 'border-blue-400 bg-blue-50 dark:bg-blue-900/10 text-blue-700 dark:text-blue-400',
  };

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [newsData, alertsData] = await Promise.allSettled([api.news(), api.alerts()]);
      if (newsData.status === 'fulfilled') setNews(newsData.value.news);
      if (alertsData.status === 'fulfilled') setAlerts(alertsData.value.alerts);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const load = async () => {
      await fetchAll();
    };
    load();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold dark:text-white flex items-center gap-2">
          <Newspaper className="w-7 h-7 text-indigo-600" /> AML News & Alerts
        </h1>
        <button onClick={fetchAll} disabled={loading} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 transition-colors text-sm disabled:opacity-50">
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </button>
      </div>

      {/* Live Alerts */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
        <h2 className="text-lg font-semibold mb-4 dark:text-white flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-orange-500" /> Live Security Alerts
        </h2>
        {loading ? (
          <div className="flex items-center justify-center h-24 text-gray-400">
            <Loader2 className="w-6 h-6 animate-spin mr-2" /> Loading alerts...
          </div>
        ) : (
          <div className="space-y-3">
            {alerts.length === 0 ? (
              <p className="text-center text-gray-500 py-4">No active alerts.</p>
            ) : (
              alerts.map(alert => (
                <div key={alert.id} className={`p-4 rounded-xl border-l-4 ${SEVERITY_STYLE[alert.severity]}`}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold uppercase tracking-wide">{alert.severity} — {alert.type}</span>
                    <span className="text-xs opacity-70">{new Date(alert.timestamp).toLocaleTimeString()}</span>
                  </div>
                  <p className="text-sm font-medium">{alert.message}</p>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* News Grid */}
      <div>
        <h2 className="text-lg font-semibold mb-4 dark:text-white">Regulatory & Industry News</h2>
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1,2,3,4].map(i => <div key={i} className="h-40 rounded-2xl bg-gray-100 dark:bg-gray-800 animate-pulse" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {news.map(item => (
              <div key={item.id} className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wide">{item.source}</span>
                  <span className="text-xs text-gray-400">{item.date}</span>
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2 leading-snug line-clamp-2">{item.title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2">{item.summary}</p>
                {item.url && item.url !== '#' && (
                  <a href={item.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 mt-3 text-xs text-indigo-600 dark:text-indigo-400 hover:underline">
                    Read more <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default NewsFeed;
