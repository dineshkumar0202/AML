import { useState, useEffect } from 'react';
import { Settings, Plus, Trash2, Shield, CheckCircle2, XCircle, Newspaper, BellRing, User, BookOpen } from 'lucide-react';
import { api } from '../services/api';

interface Rule {
  id: number;
  rule_id: string;
  description: string;
  source: string;
  category: string;
}

interface FeedbackStats {
  total_feedback: number;
  true_positives: number;
  false_positives: number;
  accuracy: number;
}

interface LoginLog {
  id: number;
  user_name?: string;
  email: string;
  timestamp: string;
  status: 'SUCCESS' | 'FAILED';
}

function AdminPanel() {
  const [rules, setRules] = useState<Rule[]>([]);
  const [feedbackStats, setFeedbackStats] = useState<FeedbackStats | null>(null);
  const [logins, setLogins] = useState<LoginLog[]>([]);
  
  // Rule Form
  const [showRuleForm, setShowRuleForm] = useState(false);
  const [newRule, setNewRule] = useState({ description: '', source: '', category: '' });
  
  // Alert Form
  const [showAlertForm, setShowAlertForm] = useState(false);
  const [newAlert, setNewAlert] = useState({ severity: 'medium', type: '', message: '' });
  
  // News Form
  const [showNewsForm, setShowNewsForm] = useState(false);
  const [newNews, setNewNews] = useState({ title: '', source: '', summary: '', url: '' });

  // Awareness Form
  const [showAwareForm, setShowAwareForm] = useState(false);
  const [newAware, setNewAware] = useState({ title: '', source: '', description: '', tags: '' });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      const [rulesData, statsData, loginsData] = await Promise.allSettled([
        api.listRules(),
        api.feedbackStats(),
        api.listLogins(),
      ]);
      if (rulesData.status === 'fulfilled') setRules(rulesData.value.rules || []);
      if (statsData.status === 'fulfilled') setFeedbackStats(statsData.value);
      if (loginsData.status === 'fulfilled') setLogins(loginsData.value.logins || []);
    } catch {
      setError('Failed to load admin data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const load = async () => {
      await fetchData();
    };
    load();
  }, []);

  const addRule = async () => {
    if (!newRule.description || !newRule.source || !newRule.category) {
      setError('All fields are required.');
      return;
    }
    setSaving(true);
    try {
      const res = await api.addRule(newRule);
      setSuccess(`Rule ${res.rule_id} added successfully.`);
      setNewRule({ description: '', source: '', category: '' });
      setShowRuleForm(false);
      fetchData();
      setTimeout(() => setSuccess(''), 4000);
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : 'Failed to add rule.';
      setError(message);
    } finally {
      setSaving(false);
    }
  };

  const addAlert = async () => {
    if (!newAlert.type || !newAlert.message) {
      setError('Type and message are required.');
      return;
    }
    setSaving(true);
    try {
      await api.addAlert(newAlert);
      setSuccess('Security alert published successfully.');
      setNewAlert({ severity: 'medium', type: '', message: '' });
      setShowAlertForm(false);
      setTimeout(() => setSuccess(''), 4000);
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : 'Failed to add alert.';
      setError(message);
    } finally {
      setSaving(false);
    }
  };

  const addNews = async () => {
    if (!newNews.title || !newNews.source || !newNews.summary) {
      setError('Title, source, and summary are required.');
      return;
    }
    setSaving(true);
    try {
      await api.addNews(newNews);
      setSuccess('News article added successfully.');
      setNewNews({ title: '', source: '', summary: '', url: '' });
      setShowNewsForm(false);
      setTimeout(() => setSuccess(''), 4000);
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : 'Failed to add news.';
      setError(message);
    } finally {
      setSaving(false);
    }
  };

  const addAwareness = async () => {
    if (!newAware.title || !newAware.description) {
      setError('Title and description are required.');
      return;
    }
    setSaving(true);
    try {
      await api.addAwareness(newAware);
      setSuccess('Awareness item added successfully.');
      setNewAware({ title: '', source: '', description: '', tags: '' });
      setShowAwareForm(false);
      setTimeout(() => setSuccess(''), 4000);
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : 'Failed to add awareness item.';
      setError(message);
    } finally {
      setSaving(false);
    }
  };

  const deleteRule = async (ruleId: string) => {
    if (!confirm(`Delete rule ${ruleId}?`)) return;
    try {
      await api.deleteRule(ruleId);
      setRules(rules.filter(r => r.rule_id !== ruleId));
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : 'Failed to delete rule.';
      setError(message);
    }
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Notifications */}
      <div className="fixed top-24 right-8 z-50 space-y-2 pointer-events-none">
        {success && (
          <div className="flex items-center gap-2 p-4 bg-green-600 text-white rounded-xl shadow-lg animate-in slide-in-from-right">
            <CheckCircle2 className="w-5 h-5" /> {success}
          </div>
        )}
        {error && (
          <div className="flex items-center gap-2 p-4 bg-red-600 text-white rounded-xl shadow-lg animate-in slide-in-from-right">
            <XCircle className="w-5 h-5" /> {error}
            <button onClick={() => setError('')} className="ml-auto text-xs underline pointer-events-auto">Dismiss</button>
          </div>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Active Rules</p>
          <p className="text-3xl font-bold dark:text-white">{loading ? '—' : rules.length}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Model Accuracy</p>
          <p className="text-3xl font-bold text-green-600">{feedbackStats ? `${feedbackStats.accuracy.toFixed(1)}%` : '—'}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Total Feedback</p>
          <p className="text-3xl font-bold dark:text-white">{feedbackStats ? feedbackStats.total_feedback : '—'}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Left Column: Rules & Logs */}
        <div className="xl:col-span-2 space-y-6">
          {/* AML Rule Manager */}
          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold dark:text-white flex items-center gap-2">
                <Settings className="w-6 h-6 text-indigo-600" /> AML Rule Manager
              </h2>
              <button onClick={() => setShowRuleForm(!showRuleForm)} className="bg-black dark:bg-white text-white dark:text-black px-4 py-2 rounded-xl font-medium transition-colors flex items-center gap-2 hover:bg-gray-800 dark:hover:bg-gray-100">
                <Plus className="w-4 h-4" /> Add Rule
              </button>
            </div>

            {showRuleForm && (
              <div className="mb-6 p-5 bg-gray-50 dark:bg-gray-700/50 rounded-xl border border-gray-200 dark:border-gray-600 animate-in fade-in slide-in-from-top-2">
                <h3 className="font-semibold mb-4 dark:text-white">New AML Rule</h3>
                <div className="space-y-3">
                  <input placeholder="Rule description..." className="w-full p-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-600 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 dark:text-white text-sm" value={newRule.description} onChange={e => setNewRule({ ...newRule, description: e.target.value })} />
                  <div className="grid grid-cols-2 gap-3">
                    <input placeholder="Source (RBI, FATF...)" className="p-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-600 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 dark:text-white text-sm" value={newRule.source} onChange={e => setNewRule({ ...newRule, source: e.target.value })} />
                    <select className="p-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-600 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 dark:text-white text-sm" value={newRule.category} onChange={e => setNewRule({ ...newRule, category: e.target.value })}>
                      <option value="">Select Category</option>
                      <option value="High Value">High Value</option>
                      <option value="Structuring">Structuring</option>
                      <option value="Geography">Geography</option>
                      <option value="Velocity">Velocity</option>
                    </select>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={addRule} disabled={saving} className="bg-black dark:bg-white text-white dark:text-black px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50">
                      {saving ? 'Saving...' : 'Save Rule'}
                    </button>
                    <button onClick={() => setShowRuleForm(false)} className="px-4 py-2 rounded-lg text-sm bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-white">Cancel</button>
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
              {rules.map(rule => (
                <div key={rule.rule_id} className="flex items-start justify-between p-4 bg-gray-50 dark:bg-gray-700/30 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Shield className="w-4 h-4 text-indigo-500" />
                      <span className="font-mono text-sm text-gray-500">{rule.rule_id}</span>
                      <span className="px-2 py-0.5 text-[10px] rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400 font-bold uppercase">{rule.category}</span>
                    </div>
                    <p className="text-sm text-gray-800 dark:text-white">{rule.description}</p>
                  </div>
                  <button onClick={() => deleteRule(rule.rule_id)} className="ml-4 p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                </div>
              ))}
            </div>
          </div>

          {/* User Logins */}
          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
            <h2 className="text-xl font-bold dark:text-white mb-6 flex items-center gap-2">
              <User className="w-6 h-6 text-indigo-600" /> Recent User Logins
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {logins.slice(0, 8).map(log => (
                <div key={log.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/30 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${log.status === 'SUCCESS' ? 'bg-green-500' : 'bg-red-500'}`} />
                    <div className="min-w-0">
                      <p className="text-xs font-medium dark:text-white truncate">{log.user_name || log.email}</p>
                      <p className="text-[10px] text-gray-500">{new Date(log.timestamp).toLocaleTimeString()}</p>
                    </div>
                  </div>
                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${log.status === 'SUCCESS' ? 'bg-green-100 text-green-700 dark:bg-green-900/30' : 'bg-red-100 text-red-700 dark:bg-red-900/30'}`}>{log.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Broadcast Controls */}
        <div className="space-y-6">
          {/* Post Security Alert */}
          <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-md font-bold dark:text-white flex items-center gap-2">
                <BellRing className="w-4 h-4 text-orange-500" /> Security Alert
              </h2>
              <button onClick={() => setShowAlertForm(!showAlertForm)} className="p-1.5 bg-orange-50 dark:bg-orange-900/20 text-orange-600 rounded-lg hover:bg-orange-100 transition-colors">
                <Plus className="w-4 h-4" />
              </button>
            </div>
            
            {showAlertForm && (
              <div className="space-y-2 mb-4 p-3 bg-orange-50/50 dark:bg-orange-900/10 rounded-xl border border-orange-100 dark:border-orange-900/30">
                <select className="w-full p-2 bg-white dark:bg-gray-900 border border-orange-200 dark:border-orange-900/50 rounded-lg text-xs" value={newAlert.severity} onChange={e => setNewAlert({...newAlert, severity: e.target.value})}>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
                <input placeholder="Type..." className="w-full p-2 bg-white dark:bg-gray-900 border border-orange-200 dark:border-orange-900/50 rounded-lg text-xs" value={newAlert.type} onChange={e => setNewAlert({...newAlert, type: e.target.value})} />
                <textarea placeholder="Message..." className="w-full p-2 bg-white dark:bg-gray-900 border border-orange-200 dark:border-orange-900/50 rounded-lg text-xs h-16" value={newAlert.message} onChange={e => setNewAlert({...newAlert, message: e.target.value})} />
                <button onClick={addAlert} disabled={saving} className="w-full py-2 bg-orange-500 text-white rounded-lg text-xs font-bold disabled:opacity-50">Publish Alert</button>
              </div>
            )}
          </div>

          {/* Add News Article */}
          <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-md font-bold dark:text-white flex items-center gap-2">
                <Newspaper className="w-4 h-4 text-indigo-600" /> News Article
              </h2>
              <button onClick={() => setShowNewsForm(!showNewsForm)} className="p-1.5 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 rounded-lg hover:bg-indigo-100 transition-colors">
                <Plus className="w-4 h-4" />
              </button>
            </div>
            
            {showNewsForm && (
              <div className="space-y-2 mb-4 p-3 bg-indigo-50/50 dark:bg-indigo-900/10 rounded-xl border border-indigo-100 dark:border-indigo-900/30">
                <input placeholder="Title" className="w-full p-2 bg-white dark:bg-gray-900 border border-indigo-200 dark:border-indigo-900/50 rounded-lg text-xs" value={newNews.title} onChange={e => setNewNews({...newNews, title: e.target.value})} />
                <textarea placeholder="Summary..." className="w-full p-2 bg-white dark:bg-gray-900 border border-indigo-200 dark:border-indigo-900/50 rounded-lg text-xs h-16" value={newNews.summary} onChange={e => setNewNews({...newNews, summary: e.target.value})} />
                <button onClick={addNews} disabled={saving} className="w-full py-2 bg-indigo-600 text-white rounded-lg text-xs font-bold disabled:opacity-50">Post News</button>
              </div>
            )}
          </div>

          {/* Add Awareness Feed */}
          <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-md font-bold dark:text-white flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-emerald-600" /> Awareness Item
              </h2>
              <button onClick={() => setShowAwareForm(!showAwareForm)} className="p-1.5 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 rounded-lg hover:bg-emerald-100 transition-colors">
                <Plus className="w-4 h-4" />
              </button>
            </div>
            
            {showAwareForm && (
              <div className="space-y-2 mb-4 p-3 bg-emerald-50/50 dark:bg-emerald-900/10 rounded-xl border border-emerald-100 dark:border-emerald-900/30">
                <input placeholder="Scam Title" className="w-full p-2 bg-white dark:bg-gray-900 border border-emerald-200 dark:border-emerald-900/50 rounded-lg text-xs" value={newAware.title} onChange={e => setNewAware({...newAware, title: e.target.value})} />
                <input placeholder="Source" className="w-full p-2 bg-white dark:bg-gray-900 border border-emerald-200 dark:border-emerald-900/50 rounded-lg text-xs" value={newAware.source} onChange={e => setNewAware({...newAware, source: e.target.value})} />
                <textarea placeholder="Protective measures..." className="w-full p-2 bg-white dark:bg-gray-900 border border-emerald-200 dark:border-emerald-900/50 rounded-lg text-xs h-16" value={newAware.description} onChange={e => setNewAware({...newAware, description: e.target.value})} />
                <input placeholder="Tags (comma separated)" className="w-full p-2 bg-white dark:bg-gray-900 border border-emerald-200 dark:border-emerald-900/50 rounded-lg text-xs" value={newAware.tags} onChange={e => setNewAware({...newAware, tags: e.target.value})} />
                <button onClick={addAwareness} disabled={saving} className="w-full py-2 bg-emerald-600 text-white rounded-lg text-xs font-bold disabled:opacity-50">Add to Feed</button>
              </div>
            )}
            <p className="text-[10px] text-gray-500 mt-2">Publish scam awareness guides and educational content for users.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminPanel;
