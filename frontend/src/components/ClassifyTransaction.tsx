import { useState } from 'react';
import { ShieldCheck, AlertOctagon, Loader2, CheckCircle2, XCircle, ThumbsUp, ThumbsDown, Download, RefreshCw, ArrowLeft } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, LineChart, Line, XAxis, YAxis, CartesianGrid } from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import { jsPDF } from 'jspdf';
import { toPng } from 'html-to-image';
import { api } from '../services/api';
import RiskAnalysisLoader from './RiskAnalysisLoader';

interface AnalysisResult {
  transaction_id: string;
  risk_score: number;
  is_suspicious: boolean;
  flags: string[];
  explanation: string;
  status: string;
  history?: { date: string; amount: number }[];
}

function ClassifyTransaction() {
  const [formData, setFormData] = useState({ sender: '', receiver: '', amount: '' });
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [feedbackSent, setFeedbackSent] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownloadPDF = async () => {
    if (!result) return;
    
    const elem = document.getElementById('pdf-content');
    if (!elem) {
      alert("Error: PDF content element not found on page.");
      return;
    }
    
    setIsDownloading(true);
    
    try {
      const isDark = document.documentElement.classList.contains('dark');
      
      const imgData = await toPng(elem, {
        backgroundColor: isDark ? '#111827' : '#ffffff',
        pixelRatio: 2,
        skipFonts: false,
        style: { margin: '0' }
      });
      
      const pdf = new jsPDF('p', 'mm', 'a4');
      
      const pdfWidth = typeof pdf.internal.pageSize.getWidth === 'function' 
        ? pdf.internal.pageSize.getWidth() 
        : pdf.internal.pageSize.width;
        
      const pageHeight = typeof pdf.internal.pageSize.getHeight === 'function'
        ? pdf.internal.pageSize.getHeight()
        : pdf.internal.pageSize.height;
        
      const pdfHeight = (elem.offsetHeight * pdfWidth) / elem.offsetWidth;
      
      let heightLeft = pdfHeight;
      let page = 0;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      heightLeft -= pageHeight;
      
      while (heightLeft > 0) {
        page++;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, -(pageHeight * page), pdfWidth, pdfHeight);
        heightLeft -= pageHeight;
      }
      
      pdf.save(`Transaction_Report_${result.transaction_id}.pdf`);
    } catch (err: unknown) {
      const e = err as Error;
      console.error("Failed to generate PDF", e);
      alert(`Download failed: ${e.message || 'Unknown error occurred.'}`);
    } finally {
      setIsDownloading(false);
    }
  };

  const analyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.sender || !formData.receiver || !formData.amount) {
      setError('Please fill in all fields.');
      return;
    }
    setLoading(true);
    setError('');
    setResult(null);
    setFeedbackSent(false);

    try {
      const data = await api.analyzeTransaction({
        sender_upi: formData.sender,
        receiver_upi: formData.receiver,
        amount: parseFloat(formData.amount),
      });
      
      // Simulate deep analysis time to show the loader
      setTimeout(() => {
        setResult(data);
        setLoading(false);
      }, 4000);
      
    } catch (e: unknown) {
      const err = e as Error;
      setError(err.message || 'Analysis failed. Is the backend running?');
      setLoading(false);
    }
  };

  const sendFeedback = async (isCorrect: boolean) => {
    if (!result) return;
    try {
      await api.submitFeedback({
        transaction_id: result.transaction_id,
        is_true_positive: isCorrect ? result.is_suspicious : !result.is_suspicious,
        comments: isCorrect ? 'Analyst confirmed' : 'Analyst disputed flag',
      });
      setFeedbackSent(true);
    } catch {
      // silently ignore
    }
  };

  const riskColor = result
    ? result.risk_score >= 75 ? '#ef4444'
    : result.risk_score >= 50 ? '#f97316'
    : result.risk_score >= 25 ? '#eab308'
    : '#22c55e'
    : '#6b7280';

  const riskLabel = result
    ? result.risk_score >= 75 ? 'Critical Risk'
    : result.risk_score >= 50 ? 'High Risk'
    : result.risk_score >= 25 ? 'Medium Risk'
    : 'Low Risk'
    : '';

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <AnimatePresence>
        {loading && <RiskAnalysisLoader key="loader" />}
      </AnimatePresence>
      
      {!result ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Input Form */}
        <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
          <h2 className="text-xl font-bold mb-6 dark:text-white flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-indigo-600" />
            Analyze Transaction
          </h2>
          <form onSubmit={analyze} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Sender UPI ID / Mobile Number</label>
              <input
                className="w-full p-3 bg-white dark:bg-black border border-gray-300 dark:border-gray-600 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 dark:text-white transition-all"
                placeholder="alice@okhdfc or 9876543210"
                value={formData.sender}
                onChange={e => setFormData({ ...formData, sender: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Receiver UPI ID / Mobile Number</label>
              <input
                className="w-full p-3 bg-white dark:bg-black border border-gray-300 dark:border-gray-600 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 dark:text-white transition-all"
                placeholder="bob@paytm or 9876543210"
                value={formData.receiver}
                onChange={e => setFormData({ ...formData, receiver: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Amount (₹)</label>
              <input
                type="number"
                min="1"
                className="w-full p-3 bg-white dark:bg-black border border-gray-300 dark:border-gray-600 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 dark:text-white transition-all"
                placeholder="50000"
                value={formData.amount}
                onChange={e => setFormData({ ...formData, amount: e.target.value })}
              />
            </div>

            {error && (
              <div className="p-3 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-xl text-sm flex items-center gap-2">
                <XCircle className="w-4 h-4 flex-shrink-0" /> {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-black hover:bg-gray-800 dark:bg-white dark:hover:bg-gray-200 text-white dark:text-black py-3 rounded-xl font-medium transition-all shadow-lg dark:shadow-none disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {loading ? <><Loader2 className="w-5 h-5 animate-spin" /> Analyzing...</> : 'Run Risk Analysis'}
            </button>
          </form>

          {/* Quick test hints - Hidden as requested */}
          {/* 
          <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-700/30 rounded-xl">
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">Quick Test Examples</p>
            <div className="space-y-1">
              {[
                ['alice@okhdfc', 'shop@ybl', '500 → Low Risk'],
                ['user@paytm', 'bob@hdfc', '49000 → Structuring'],
                ['sender@upi', 'suspicious@upi', '1000 → Blacklisted'],
                ['high@okaxis', 'vendor@sbi', '200000 → High Value'],
              ].map(([s, r, label]) => (
                <button
                  key={label}
                  onClick={() => setFormData({ sender: s, receiver: r, amount: label.split('→')[0].trim().replace(/[^0-9]/g, '') })}
                  className="block w-full text-left text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 transition-colors py-0.5"
                >
                  {label}
                </button>
              ))}
            </div>
          </div> 
          */}
        </div>

        {/* Results Placeholder */}
        <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col justify-center min-h-[400px]">
          <div className="text-center text-gray-400 dark:text-gray-500 max-w-[280px] mx-auto">
            <div className="mb-6 relative inline-block">
               <ShieldCheck className="w-16 h-16 mx-auto mb-4 opacity-10" />
               <div className="absolute -top-1 -right-1 text-2xl animate-bounce">⚡</div>
            </div>
            <p className="text-base font-medium mb-2 text-gray-600 dark:text-gray-300">Ready for Analysis</p>
            <p className="text-sm leading-relaxed">Provide transaction details on the left to generate a comprehensive AML risk report.</p>
          </div>
        </div>
      </div>
      ) : (
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <div id="pdf-content" className="space-y-6 pb-4 px-4 pt-4 -mx-4 rounded-xl bg-gray-50 dark:bg-gray-900">
          
          <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
              <h2 className="text-xl font-bold dark:text-white">Transaction Analysis Report</h2>
            </div>
            <button 
              onClick={() => setResult(null)}
              className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Form
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 space-y-5">
              {/* Score header */}
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500 mb-1">Transaction ID</p>
                  <p className="font-mono text-sm dark:text-white">{result.transaction_id}</p>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold" style={{ color: riskColor }}>{result.risk_score}</div>
                  <div className="text-xs font-medium" style={{ color: riskColor }}>{riskLabel}</div>
                </div>
              </div>

              {/* Transaction Summary */}
              <div className="grid grid-cols-2 gap-4 py-3 border-y border-gray-100 dark:border-gray-700">
                <div>
                  <p className="text-[10px] text-gray-400 uppercase font-bold mb-1">Amount</p>
                  <p className="text-sm font-semibold dark:text-white">₹{parseFloat(formData.amount).toLocaleString()}</p>
                </div>
                {result.history && result.history.length > 1 && (
                  <div>
                    <p className="text-[10px] text-gray-400 uppercase font-bold mb-1">Prev Transaction</p>
                    <p className="text-sm font-semibold dark:text-white">₹{result.history[result.history.length - 2].amount.toLocaleString()}</p>
                  </div>
                )}
              </div>

              
              {/* Status badge */}
              <div className={`flex items-center gap-2 p-3 rounded-xl text-sm font-medium ${
                result.is_suspicious
                  ? 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400'
                  : 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400'
              }`}>
                {result.is_suspicious
                  ? <><AlertOctagon className="w-5 h-5" /> FLAGGED — Requires compliance review</>
                  : <><CheckCircle2 className="w-5 h-5" /> CLEARED — Transaction appears normal</>
                }
              </div>

              {/* Flags */}
              {result.flags.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wider">Risk Flags ({result.flags.length})</p>
                  <div className="flex flex-wrap gap-2">
                    {result.flags.map((f, i) => (
                      <span key={i} className="px-3 py-1 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-xs rounded-lg border border-red-100 dark:border-red-800">
                        {f}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col space-y-5">
              {/* AI Explanation */}
              <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-700/50">
                <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wider">AI Explanation</p>
                <p className="text-sm text-gray-700 dark:text-gray-200 leading-relaxed">{result.explanation}</p>
              </div>

              {/* Analyst Feedback */}
              {!feedbackSent ? (
                <div>
                  <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wider">Analyst Feedback</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">Was this assessment correct?</p>
                  <div className="flex gap-2">
                    <button onClick={() => sendFeedback(true)} className="flex items-center gap-1 px-4 py-2 text-sm font-medium bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 rounded-lg hover:bg-green-100 transition-colors">
                      <ThumbsUp className="w-4 h-4" /> Correct
                    </button>
                    <button onClick={() => sendFeedback(false)} className="flex items-center gap-1 px-4 py-2 text-sm font-medium bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 rounded-lg hover:bg-red-100 transition-colors">
                      <ThumbsDown className="w-4 h-4" /> Incorrect
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wider">Analyst Feedback</p>
                  <p className="text-sm font-medium text-green-600 dark:text-green-400 flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5" /> Feedback recorded — helps improve accuracy
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Charts — shown after result */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
            <p className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-4">Risk Score Breakdown</p>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    isAnimationActive={false}
                    data={[
                      { name: 'Risk', value: result.risk_score },
                      { name: 'Safe', value: 100 - result.risk_score },
                    ]}
                    cx="50%" cy="50%" innerRadius={50} outerRadius={70} paddingAngle={3} dataKey="value"
                  >
                    <Cell fill={riskColor} />
                    <Cell fill="#e5e7eb" />
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#111', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <p className="text-center text-2xl font-bold" style={{ color: riskColor }}>{result.risk_score}/100</p>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
            <p className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-4">Simulated Historical Context</p>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={result.history || [
                  { date: 'Prev', amount: 0 },
                  { date: 'Now', amount: parseFloat(formData.amount) || 50000 }
                ]}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
                  <XAxis dataKey="date" stroke="#9ca3af" tick={{ fontSize: 11 }} />
                  <YAxis stroke="#9ca3af" tick={{ fontSize: 11 }} width={50} />
                  <Tooltip contentStyle={{ backgroundColor: '#111', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '12px' }} />
                  <Line isAnimationActive={false} type="monotone" dataKey="amount" stroke="#6366f1" strokeWidth={2} dot={{ r: 3 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
        </div>
        
        {/* Actions */}
        <div className="flex flex-col sm:flex-row justify-center gap-4 mt-8 pb-4">
          <button
            onClick={handleDownloadPDF}
            disabled={isDownloading}
            className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-medium transition-colors shadow-lg shadow-indigo-600/20 disabled:opacity-70"
          >
            {isDownloading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            {isDownloading ? 'Generating PDF...' : 'Download Advisory'}
          </button>
          
          <button
            onClick={() => { setResult(null); setFeedbackSent(false); }}
            className="flex items-center justify-center gap-2 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 px-6 py-3 rounded-xl font-medium transition-colors shadow-sm border border-gray-200 dark:border-gray-700"
          >
            <RefreshCw className="w-4 h-4" /> Analyze Another
          </button>
        </div>

      </motion.div>
      )}
    </div>
  );
}

export default ClassifyTransaction;
