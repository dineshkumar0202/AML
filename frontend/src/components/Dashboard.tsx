import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { AlertCircle, TrendingUp, Activity, Clock, RefreshCw } from 'lucide-react';
import { api } from '../services/api';

interface Stats {
  total_scanned: number;
  high_risk_alerts: number;
  suspicious_volume: number;
  trend: { date: string; total: number; flagged: number }[];
  recent_alerts: { id: string; upi: string; reason: string; time: string }[];
  accuracy: number;
  total_feedback: number;
}

function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [now, setNow] = useState(() => Date.now());

  const fetchStats = async (showLoader = false) => {
    if (showLoader) setLoading(true);
    try {
      const data = await api.dashboardStats();
      setStats(data);
      setLastUpdated(new Date());
    } catch {
      // If backend not running, show demo data
      setStats({
        total_scanned: 1284,
        high_risk_alerts: 12,
        suspicious_volume: 450000,
        trend: [
          { date: 'Mon', total: 180, flagged: 8 },
          { date: 'Tue', total: 220, flagged: 15 },
          { date: 'Wed', total: 190, flagged: 22 },
          { date: 'Thu', total: 310, flagged: 6 },
          { date: 'Fri', total: 260, flagged: 18 },
          { date: 'Sat', total: 70, flagged: 3 },
          { date: 'Sun', total: 54, flagged: 1 },
        ],
        recent_alerts: [
          { id: 'TXN-982A', upi: 'user_x@upi', reason: 'High Volume Sent', time: new Date(Date.now() - 600000).toISOString() },
          { id: 'TXN-983B', upi: '9876543210@paytm', reason: 'Potential Structuring', time: new Date(Date.now() - 900000).toISOString() },
          { id: 'TXN-985C', upi: 'vendor@ybl', reason: 'High Velocity', time: new Date(Date.now() - 3600000).toISOString() },
        ],
        accuracy: 87.4,
        total_feedback: 142,
      });
      setLastUpdated(new Date());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setTimeout(() => fetchStats(), 0);
    const interval = setInterval(() => {
      setNow(Date.now());
      fetchStats();
    }, 60000); // Auto-refresh every 60s
    return () => clearInterval(interval);
  }, []);

  const formatTime = (iso: string) => {
    const diff = now - new Date(iso).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    return `${Math.floor(mins / 60)}h ago`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold dark:text-white">AML Dashboard</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {lastUpdated ? `Last updated ${formatTime(lastUpdated.toISOString())}` : 'Loading...'}
          </p>
        </div>
        <button
          onClick={() => fetchStats(true)}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          {
            label: 'Total Scanned', value: stats?.total_scanned.toLocaleString() ?? '—',
            icon: Activity, sub: 'All time', color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-900/20'
          },
          {
            label: 'High Risk Alerts', value: stats?.high_risk_alerts.toLocaleString() ?? '—',
            icon: AlertCircle, sub: 'Flagged transactions', color: 'text-red-600', bg: 'bg-red-50 dark:bg-red-900/20'
          },
          {
            label: 'Suspicious Volume', value: stats ? `₹${(stats.suspicious_volume / 100000).toFixed(1)}L` : '—',
            icon: TrendingUp, sub: 'Total flagged value', color: 'text-orange-600', bg: 'bg-orange-50 dark:bg-orange-900/20'
          },
          {
            label: 'Model Accuracy', value: stats ? `${stats.accuracy}%` : '—',
            icon: AlertCircle, sub: `${stats?.total_feedback ?? 0} feedback samples`, color: 'text-green-600', bg: 'bg-green-50 dark:bg-green-900/20'
          },
        ].map((stat, idx) => (
          <div key={idx} className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium text-gray-500 dark:text-gray-400">{stat.label}</span>
              <div className={`p-2 rounded-xl ${stat.bg}`}>
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
              </div>
            </div>
            <p className={`text-3xl font-bold dark:text-white ${loading ? 'opacity-40' : ''}`}>{stat.value}</p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{stat.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
          <h2 className="text-lg font-bold mb-6 dark:text-white flex items-center gap-2">
            <Activity className="w-5 h-5 text-gray-500" />
            Transaction Volume — Last 7 Days
          </h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats?.trend ?? []}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#374151" opacity={0.15} />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} dy={8} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} />
                <Tooltip
                  cursor={{ fill: '#f3f4f6', opacity: 0.1 }}
                  contentStyle={{ backgroundColor: '#111', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                />
                <Bar dataKey="total" name="Total" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={20} />
                <Bar dataKey="flagged" name="Flagged" fill="#ef4444" radius={[4, 4, 0, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex gap-6 mt-2 justify-center">
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <div className="w-3 h-3 rounded bg-indigo-500" /> Total
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <div className="w-3 h-3 rounded bg-red-500" /> Flagged
            </div>
          </div>
        </div>

        {/* Recent Alerts */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
          <h3 className="text-lg font-semibold mb-4 dark:text-white flex items-center gap-2">
            <Clock className="w-5 h-5 text-gray-400" />
            Recent Alerts
          </h3>
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-16 rounded-xl bg-gray-100 dark:bg-gray-700 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {stats?.recent_alerts.length === 0 && (
                <p className="text-sm text-gray-400 text-center py-8">No alerts yet. Start analyzing transactions.</p>
              )}
              {stats?.recent_alerts.map((alert, i) => (
                <div key={i} className="flex items-start p-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                  <div className="w-2 h-2 mt-2 rounded-full bg-red-500 mr-3 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-mono font-medium dark:text-white truncate">{alert.id}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{alert.upi}</p>
                    <p className="text-xs text-red-500 mt-1">{alert.reason}</p>
                  </div>
                  <div className="ml-2 text-xs text-gray-400 flex-shrink-0">{formatTime(alert.time)}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
