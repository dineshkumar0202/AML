import { useState, useEffect, useCallback } from 'react';
import { AlertTriangle, CheckCircle, Loader2, Download, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { jsPDF } from 'jspdf';
import { toPng } from 'html-to-image';
import { api } from '../services/api';
import RiskAnalysisLoader from './RiskAnalysisLoader';

interface UPITransaction {
  transaction_id: string;
  amount: number;
  status: string;
  risk_score: number;
  sender_upi: string;
  receiver_upi: string;
  timestamp: string | null;
}

interface UPISearchResult {
  upi_id: string;
  risk_score: number;
  risk_level: 'HIGH' | 'MEDIUM' | 'LOW';
  risk_flags: string[];
  summary: {
    total_sent: number;
    total_received: number;
    transaction_count: number;
  };
  recent_transactions: UPITransaction[];
}

interface AwarenessItem {
  id: number;
  title: string;
  source: string;
  description: string;
  tags: string;
  date: string;
}

const DEFAULT_AWARENESS: AwarenessItem[] = [
  {
    id: -1,
    title: 'Mule Recruitment Campaign Detected on Social Media',
    source: 'Social Media Monitor',
    date: '2025-01-08T10:00:00Z',
    description: 'Fake job offers targeting gig workers with easy money promises. Scammers are using WhatsApp and Telegram to recruit money mules.',
    tags: 'mule recruitment, job scam'
  },
  {
    id: -2,
    title: 'Investment Scam Ring Uses Fake Trading App',
    source: 'News Alert',
    date: '2025-01-07T09:00:00Z',
    description: 'Promises of high returns via unregistered trading platform. Users are lured through Instagram ads.',
    tags: 'investment scam, fake app'
  },
  {
    id: -3,
    title: 'UPI Spoofing Attack Wave Reported',
    source: 'Financial News',
    date: '2025-01-06T15:00:00Z',
    description: 'Attackers impersonating legitimate merchants in UPI requests. Users are advised to double-check names.',
    tags: 'upi spoofing, phishing'
  }
];

function SearchUPI() {
  const [upiId, setUpiId] = useState('');
  const [result, setResult] = useState<UPISearchResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showResults, setShowResults] = useState(false);
  const [animatedScore, setAnimatedScore] = useState(0);
  const [isDownloading, setIsDownloading] = useState(false);
  const [awarenessItems, setAwarenessItems] = useState<AwarenessItem[]>([]);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  // New layout state
  const [identifierType, setIdentifierType] = useState<'phone' | 'upi'>('phone');
  const [consent, setConsent] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const fetchAwareness = async () => {
      try {
        const data = await api.getAwareness();
        if (isMounted) {
          const dynamicItems = data.awareness || [];
          setAwarenessItems([...dynamicItems, ...DEFAULT_AWARENESS]);
        }
      } catch {
        if (isMounted) setAwarenessItems(DEFAULT_AWARENESS);
      }
    };
    fetchAwareness();
    return () => { isMounted = false; };
  }, []);

  const handleSearch = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consent || !upiId.trim()) return;
    setLoading(true);
    setError('');
    setResult(null);
    setShowResults(false);
    setAnimatedScore(0);
    try {
      const data = await api.searchUPI(upiId.trim());
      setResult(data);
      setTimeout(() => {
        setLoading(false);
        setShowResults(true);
      }, 5000);
    } catch (err: unknown) {
      const e = err as Error;
      setError(e.message || 'Search failed. Is the backend running?');
      setLoading(false);
    }
  }, [consent, upiId]);

  const riskScore = result?.risk_score ?? 36;
  const isRed = riskScore <= 35;
  const isYellow = riskScore > 35 && riskScore <= 75;

  useEffect(() => {
    if (showResults) {
      let frame = 0;
      const duration = 1500;
      const totalFrames = Math.round(duration / (1000 / 60));
      
      const counter = setInterval(() => {
        frame++;
        const progress = frame / totalFrames;
        const easeOut = progress * (2 - progress); 
        const current = Math.round(easeOut * riskScore);
        setAnimatedScore(current > riskScore ? riskScore : current);
        if (frame >= totalFrames) {
          clearInterval(counter);
          setAnimatedScore(riskScore);
        }
      }, 1000 / 60);
      return () => clearInterval(counter);
    }
  }, [showResults, riskScore]);

  const getRiskLabel = () => isRed ? 'High Risk' : isYellow ? 'Medium Risk' : 'Low Risk / Safe';
  const getNarrativeContent = () => isRed ? "High risk detected. Patterns consistent with fraud found." : isYellow ? "Moderate risk detected. Unusual activity patterns found." : "Low risk. No suspicious patterns detected.";
  const getRecommendedActions = () => isRed ? ["Block all transactions", "Report identifier", "Secure account"] : isYellow ? ["Verify details", "Limit transfers", "Update security"] : ["Proceed safely", "Maintain security", "Keep PIN private"];

  const handleDownloadAdvisory = async () => {
    if (!result) return;
    const elem = document.getElementById('pdf-content');
    if (!elem) return;
    setIsDownloading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1600));
      const imgData = await toPng(elem, { pixelRatio: 2 });
      const pdf = new jsPDF('p', 'mm', 'a4');
      pdf.addImage(imgData, 'PNG', 0, 0, 210, (elem.offsetHeight * 210) / elem.offsetWidth);
      pdf.save(`Risk_Advisory_${upiId}.pdf`);
    } catch {
      alert("Failed to generate PDF");
    } finally {
      setIsDownloading(false);
    }
  };

  const awarenessTags = Array.from(new Set(awarenessItems.flatMap(i => i.tags.split(',').map(t => t.trim())))).slice(0, 10);

  const sortedAwareness = [...awarenessItems].sort((a, b) => {
    if (!selectedTag) return 0;
    const aHas = a.tags.toLowerCase().includes(selectedTag.toLowerCase());
    const bHas = b.tags.toLowerCase().includes(selectedTag.toLowerCase());
    if (aHas && !bHas) return -1;
    if (!aHas && bHas) return 1;
    return 0;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      <AnimatePresence>{loading && <RiskAnalysisLoader />}</AnimatePresence>

      {!showResults ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Form */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-gray-800 p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 sticky top-4">
              <h2 className="text-2xl font-bold mb-8 dark:text-white flex items-center gap-2">
                Risk Check
              </h2>
              <form onSubmit={handleSearch} className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Identifier Type</label>
                  <div className="flex gap-2 p-1 bg-gray-100 dark:bg-gray-900 rounded-xl">
                    {(['phone', 'upi'] as const).map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setIdentifierType(type)}
                        className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${
                          identifierType === type ? 'bg-[#1e3a8a] text-white shadow-md' : 'text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-800'
                        }`}
                      >
                        {type.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                    {identifierType === 'phone' ? 'Phone Number' : 'UPI ID'}
                  </label>
                  <input
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder={identifierType === 'phone' ? '+91-9876543210' : 'user@upi'}
                    className="w-full p-4 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none dark:text-white"
                  />
                </div>

                <div className="bg-blue-50/50 dark:bg-blue-900/10 p-4 rounded-xl border border-blue-100 dark:border-blue-900/30 flex gap-3">
                  <AlertTriangle className="w-5 h-5 text-blue-600 flex-shrink-0" />
                  <p className="text-xs text-blue-700 dark:text-blue-400 leading-relaxed">
                    Educational demonstration only. No real personal data is collected or stored.
                  </p>
                </div>

                <label className="flex items-start gap-3 cursor-pointer">
                  <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 w-4 h-4 rounded border-gray-300 text-[#1e3a8a]" />
                  <span className="text-xs text-gray-500 dark:text-gray-400">I consent to process mock analysis for demonstration purposes.</span>
                </label>

                <button
                  type="submit"
                  disabled={!consent || !upiId.trim() || loading}
                  className="w-full py-4 bg-[#7c8db0] hover:bg-[#6b7b9e] text-white rounded-xl font-bold shadow-lg shadow-blue-500/10 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                >
                  {loading && <Loader2 className="w-5 h-5 animate-spin" />}
                  {loading ? 'Analyzing Risk...' : 'Analyze Risk'}
                </button>
                
                {error && <p className="text-xs text-red-500 mt-2">{error}</p>}
              </form>
            </div>
          </div>

          {/* Right Column: Awareness Feed */}
          <div className="lg:col-span-2 space-y-8">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold dark:text-white">Awareness Feed</h2>
              {selectedTag && (
                <button onClick={() => setSelectedTag(null)} className="text-xs text-indigo-600 font-bold hover:underline">Clear Filter</button>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {awarenessTags.map((tag, i) => (
                <button 
                  key={i} 
                  onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
                  className={`px-4 py-2 border rounded-xl text-xs font-bold transition-all shadow-sm ${
                    selectedTag === tag 
                    ? 'bg-indigo-600 text-white border-indigo-600' 
                    : 'bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-indigo-600'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>

            <motion.div layout className="space-y-4">
              <AnimatePresence mode="popLayout">
                {sortedAwareness.map((item) => {
                  const isRelated = selectedTag && item.tags.toLowerCase().includes(selectedTag.toLowerCase());
                  return (
                    <motion.div 
                      key={item.id} 
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ 
                        opacity: 1, 
                        y: 0,
                        scale: isRelated ? 1.02 : 1,
                        borderColor: isRelated ? '#4f46e5' : 'transparent',
                        borderWidth: isRelated ? '2px' : '1px'
                      }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ 
                        layout: { type: "spring", stiffness: 100, damping: 20 },
                        duration: 0.5 
                      }}
                      onClick={() => {
                        const firstTag = item.tags.split(',')[0].trim();
                        setSelectedTag(selectedTag === firstTag ? null : firstTag);
                      }}
                      className="cursor-pointer bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-50 dark:border-gray-700/50 hover:shadow-md transition-all group relative overflow-hidden"
                    >
                      {isRelated && (
                        <div className="absolute top-0 right-0 bg-indigo-600 text-white text-[8px] font-bold px-2 py-0.5 rounded-bl-lg uppercase">Related</div>
                      )}
                      <div className="flex gap-4">
                        <div className={`mt-1 p-2 rounded-lg transition-colors ${isRelated ? 'bg-indigo-600 text-white' : 'bg-orange-50 dark:bg-orange-900/20 text-orange-500 group-hover:bg-orange-500 group-hover:text-white'}`}>
                          <AlertTriangle className="w-5 h-5" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <h3 className="font-bold text-gray-900 dark:text-white group-hover:text-indigo-600 transition-colors">{item.title}</h3>
                            <div className="flex items-center gap-2 text-[10px] text-gray-400 font-mono">
                              <span>{item.source}</span>
                              <span>•</span>
                              <span>{new Date(item.date).toLocaleDateString()}</span>
                            </div>
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">{item.description}</p>
                          <div className="flex gap-2">
                            {item.tags.split(',').map((tag, tIdx) => (
                              <span key={tIdx} className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${selectedTag === tag.trim() ? 'bg-indigo-600 text-white' : 'bg-blue-50 dark:bg-blue-900/20 text-[#1e3a8a] dark:text-blue-400'}`}>
                                {tag.trim()}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </motion.div>
          </div>
        </div>
      ) : (
        /* Results View */
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
           <div id="pdf-content" className="bg-white dark:bg-gray-800 rounded-3xl p-8 border border-gray-100 dark:border-gray-700">
             <div className="flex items-center justify-between mb-8">
               <h1 className="text-2xl font-bold dark:text-white">Analysis Results</h1>
               <span className={`px-4 py-1.5 rounded-full text-xs font-bold text-white ${isRed ? 'bg-red-500' : isYellow ? 'bg-amber-500' : 'bg-green-500'}`}>
                 {getRiskLabel()}
               </span>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
               <div className="space-y-4">
                 <h3 className="font-bold dark:text-white">Risk Score</h3>
                 <div className="text-6xl font-black text-[#1e3a8a] dark:text-white">{animatedScore}</div>
                 <p className="text-sm text-gray-500">{getNarrativeContent()}</p>
               </div>
               <div className="space-y-4">
                  <h3 className="font-bold dark:text-white">Recommendations</h3>
                  <ul className="space-y-2">
                    {getRecommendedActions().map((a, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                        <CheckCircle className="w-4 h-4 text-green-500" /> {a}
                      </li>
                    ))}
                  </ul>
               </div>
             </div>
           </div>
           <div className="flex justify-center gap-4">
              <button 
                onClick={handleDownloadAdvisory} 
                disabled={isDownloading}
                className="px-8 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl font-bold flex items-center gap-2 disabled:opacity-50"
              >
                {isDownloading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                {isDownloading ? 'Generating PDF...' : 'Download Advisory'}
              </button>
              <button onClick={() => setShowResults(false)} className="px-8 py-3 bg-[#1e3a8a] text-white rounded-xl font-bold flex items-center gap-2">
                <RefreshCw className="w-4 h-4" /> New Check
              </button>
           </div>
        </motion.div>
      )}
    </div>
  );
}

export default SearchUPI;
