import { useEffect, useState, useCallback } from 'react';
import { ShieldAlert, BookOpen, Clock, Tag, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '../services/api';

interface AwarenessItem {
  id: number;
  title: string;
  source: string;
  description: string;
  tags: string;
  date: string;
}

function AwarenessFeed() {
  const [items, setItems] = useState<AwarenessItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const fetchItems = useCallback(async (isRefresh = false) => {
    if (isRefresh) setLoading(true);
    try {
      const data = await api.getAwareness();
      setItems(data.awareness || []);
    } catch {
      setItems([
        {
          id: 1,
          title: 'Mule Recruitment Campaign Detected on Social Media',
          source: 'Social Media Monitor',
          date: new Date().toISOString(),
          description: 'Fake job offers targeting gig workers with easy money promises.',
          tags: 'mule, recruitment, scam'
        },
        {
          id: 2,
          title: 'UPI Spoofing Attack Wave Reported',
          source: 'Financial News',
          date: new Date().toISOString(),
          description: 'Attackers impersonating legitimate merchants in UPI requests.',
          tags: 'upi, spoofing, phishing'
        }
      ]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      try {
        const data = await api.getAwareness();
        if (isMounted) setItems(data.awareness || []);
      } catch {
        if (isMounted) {
          setItems([
            {
              id: 1,
              title: 'Mule Recruitment Campaign Detected on Social Media',
              source: 'Social Media Monitor',
              date: new Date().toISOString(),
              description: 'Fake job offers targeting gig workers with easy money promises.',
              tags: 'mule, recruitment, scam'
            }
          ]);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    load();
    return () => { isMounted = false; };
  }, []);

  // Sort items: Put items with selectedTag at the front
  const sortedItems = [...items].sort((a, b) => {
    if (!selectedTag) return 0;
    const aHas = a.tags.toLowerCase().includes(selectedTag.toLowerCase());
    const bHas = b.tags.toLowerCase().includes(selectedTag.toLowerCase());
    if (aHas && !bHas) return -1;
    if (!aHas && bHas) return 1;
    return 0;
  });

  const handleItemClick = (tags: string) => {
    const firstTag = tags.split(',')[0].trim();
    setSelectedTag(selectedTag === firstTag ? null : firstTag);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold dark:text-white flex items-center gap-2">
            <BookOpen className="w-7 h-7 text-indigo-600" /> Fraud Awareness Feed
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Click a card to move related items to the front. {selectedTag && <span>Filtering by: <b className="text-indigo-600">#{selectedTag}</b></span>}
          </p>
        </div>
        <div className="flex gap-2">
          {selectedTag && (
            <button onClick={() => setSelectedTag(null)} className="text-xs text-indigo-600 font-bold hover:underline">Clear Filter</button>
          )}
          <button 
            onClick={() => fetchItems(true)} 
            disabled={loading} 
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 transition-colors text-sm disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </button>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1,2,3,4].map(i => <div key={i} className="h-48 rounded-2xl bg-gray-100 dark:bg-gray-800 animate-pulse" />)}
        </div>
      ) : (
        <motion.div layout className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <AnimatePresence mode="popLayout">
            {sortedItems.map((item) => {
              const isRelated = selectedTag && item.tags.toLowerCase().includes(selectedTag.toLowerCase());
              return (
                <motion.div 
                  key={item.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ 
                    opacity: 1, 
                    scale: 1,
                    borderWidth: isRelated ? '2px' : '1px',
                    borderColor: isRelated ? '#4f46e5' : 'transparent'
                  }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ 
                    layout: { type: "spring", stiffness: 100, damping: 20 },
                    duration: 0.6 
                  }}
                  onClick={() => handleItemClick(item.tags)}
                  className={`cursor-pointer bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-all group relative overflow-hidden`}
                >
                  {isRelated && (
                    <div className="absolute top-0 right-0 p-1 bg-indigo-600 text-white text-[8px] font-bold uppercase px-2 rounded-bl-lg">Related</div>
                  )}
                  <div className="flex items-start justify-between mb-4">
                    <div className={`p-2.5 rounded-xl transition-colors ${isRelated ? 'bg-indigo-600 text-white' : 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white'}`}>
                      <ShieldAlert className="w-5 h-5" />
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{item.source}</span>
                      <div className="flex items-center gap-1 text-[10px] text-gray-500 mt-0.5 justify-end">
                        <Clock className="w-3 h-3" />
                        {new Date(item.date).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {item.title}
                  </h3>
                  
                  <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed mb-6 line-clamp-3">
                    {item.description}
                  </p>
                  
                  <div className="flex flex-wrap gap-2">
                    {item.tags.split(',').map((tag, idx) => (
                      <span key={idx} className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase ${selectedTag === tag.trim() ? 'bg-indigo-600 text-white' : 'bg-gray-50 dark:bg-gray-700/50 text-gray-500 dark:text-gray-400'}`}>
                        <Tag className="w-3 h-3" />
                        {tag.trim()}
                      </span>
                    ))}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}

export default AwarenessFeed;
