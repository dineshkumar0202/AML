import { useState } from 'react';
import { LayoutDashboard, Search, FileText, Settings, ShieldAlert, Moon, Sun, Newspaper, LogOut, User, BookOpen, X, Mail, Phone, Globe, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { AuthProvider, useAuth } from './context/AuthContext';
import Dashboard from './components/Dashboard';
import SearchUPI from './components/SearchUPI';
import ClassifyTransaction from './components/ClassifyTransaction';
import NewsFeed from './components/NewsFeed';
import AwarenessFeed from './components/AwarenessFeed';
import LoginActivity from './components/LoginActivity';
import AdminPanel from './components/AdminPanel';
import SignIn from './components/auth/SignIn';
import SignUp from './components/auth/SignUp';

function AppContent() {
  const { user, logout, isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [darkMode, setDarkMode] = useState(false);
  const [currentPage, setCurrentPage] = useState<'signin' | 'signup' | 'app'>('signin');
  const [showTerms, setShowTerms] = useState(false);
  const [showSupport, setShowSupport] = useState(false);
  const [showCompliance, setShowCompliance] = useState(false);

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    document.documentElement.classList.toggle('dark');
  };

  // Handle navigation from auth pages
  if (typeof window !== 'undefined') {
    const path = window.location.pathname;
    if (path === '/signup' && currentPage !== 'signup') {
      setCurrentPage('signup');
    } else if (path === '/signin' && currentPage !== 'signin') {
      setCurrentPage('signin');
    }
  }

  // Show auth pages if not authenticated
  if (!isAuthenticated) {
    if (currentPage === 'signup') {
      return <SignUp />;
    }
    return <SignIn />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'search':
        return <SearchUPI />;
      case 'classify':
        return <ClassifyTransaction />;
      case 'news':
        return <NewsFeed />;
      case 'awareness':
        return <AwarenessFeed />;
      case 'logins':
        return <LoginActivity />;
      case 'admin':
        return <AdminPanel />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className={`h-screen flex flex-col ${darkMode ? 'dark bg-black text-white' : 'bg-white text-gray-900'}`}>
      {/* Navbar */}
      <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-6 py-4 flex items-center justify-between transition-colors duration-300">
        <div className="flex items-center">
          <ShieldAlert className="w-8 h-8 text-black dark:text-white mr-3" />
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            AML-Guard AI
          </h1>
        </div>

        <div className="flex items-center gap-4">
          {/* User Info */}
          <div className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
            <User className="w-5 h-5 text-black dark:text-white" />
            <span className="text-sm font-medium text-black dark:text-white">
              {user?.name || 'User'}
            </span>
            {user?.role === 'admin' && (
              <span className="ml-2 px-2 py-0.5 bg-black dark:bg-white text-white dark:text-black text-xs font-bold rounded">
                ADMIN
              </span>
            )}
          </div>

          {/* Dark Mode Toggle */}
          <button
            onClick={toggleDarkMode}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-black dark:text-white border border-gray-200 dark:border-gray-700 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
          >
            {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            <span className="text-sm font-medium">
              {darkMode ? 'Light' : 'Dark'}
            </span>
          </button>

          {/* Logout Button */}
          <button
            onClick={logout}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-black dark:text-white border border-gray-200 dark:border-gray-700 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span className="text-sm font-medium">Logout</span>
          </button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <div className="w-64 bg-white dark:bg-black border-r border-gray-200 dark:border-gray-800 flex flex-col transition-colors duration-300 overflow-y-auto">
          <nav className="flex-1 p-4 space-y-2">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`w-full flex items-center p-3 rounded-xl transition-all ${activeTab === 'dashboard'
                ? 'bg-black dark:bg-white text-white dark:text-black font-medium'
                : 'hover:bg-gray-100 dark:hover:bg-gray-900 text-gray-600 dark:text-gray-400'
                }`}
            >
              <LayoutDashboard className="w-5 h-5 mr-3" />
              Dashboard
            </button>

            <button
              onClick={() => setActiveTab('search')}
              className={`w-full flex items-center p-3 rounded-xl transition-all ${activeTab === 'search'
                ? 'bg-black dark:bg-white text-white dark:text-black font-medium'
                : 'hover:bg-gray-100 dark:hover:bg-gray-900 text-gray-600 dark:text-gray-400'
                }`}
            >
              <Search className="w-5 h-5 mr-3" />
              UPI Analysis
            </button>

            <button
              onClick={() => setActiveTab('classify')}
              className={`w-full flex items-center p-3 rounded-xl transition-all ${activeTab === 'classify'
                ? 'bg-black dark:bg-white text-white dark:text-black font-medium'
                : 'hover:bg-gray-100 dark:hover:bg-gray-900 text-gray-600 dark:text-gray-400'
                }`}
            >
              <FileText className="w-5 h-5 mr-3" />
              Analyze Transaction
            </button>

            <button
              onClick={() => setActiveTab('news')}
              className={`w-full flex items-center p-3 rounded-xl transition-all ${activeTab === 'news'
                ? 'bg-black dark:bg-white text-white dark:text-black font-medium'
                : 'hover:bg-gray-100 dark:hover:bg-gray-900 text-gray-600 dark:text-gray-400'
                }`}
            >
              <Newspaper className="w-5 h-5 mr-3" />
              News & Alerts
            </button>

            <button
              onClick={() => setActiveTab('awareness')}
              className={`w-full flex items-center p-3 rounded-xl transition-all ${activeTab === 'awareness'
                ? 'bg-black dark:bg-white text-white dark:text-black font-medium'
                : 'hover:bg-gray-100 dark:hover:bg-gray-900 text-gray-600 dark:text-gray-400'
                }`}
            >
              <BookOpen className="w-5 h-5 mr-3" />
              Awareness Feed
            </button>

            {user?.role === 'admin' && (
              <>
                <button
                  onClick={() => setActiveTab('logins')}
                  className={`w-full flex items-center p-3 rounded-xl transition-all ${activeTab === 'logins'
                    ? 'bg-black dark:bg-white text-white dark:text-black font-medium'
                    : 'hover:bg-gray-100 dark:hover:bg-gray-900 text-gray-600 dark:text-gray-400'
                    }`}
                >
                  <ShieldAlert className="w-5 h-5 mr-3" />
                  User Logins
                </button>

                <button
                  onClick={() => setActiveTab('admin')}
                  className={`w-full flex items-center p-3 rounded-xl transition-all ${activeTab === 'admin'
                    ? 'bg-black dark:bg-white text-white dark:text-black font-medium'
                    : 'hover:bg-gray-100 dark:hover:bg-gray-900 text-gray-600 dark:text-gray-400'
                    }`}
                >
                  <Settings className="w-5 h-5 mr-3" />
                  Admin Panel
                </button>
              </>
            )}
          </nav>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-8 overflow-y-auto bg-gray-50 dark:bg-black flex flex-col">
          {renderContent()}
          
          {/* Footer */}
          <footer className="mt-auto pt-10 pb-6 border-t border-gray-100 dark:border-gray-800">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-gray-500 dark:text-gray-400">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-indigo-600" />
                <span className="font-bold text-gray-900 dark:text-white">AML-Guard AI</span>
                <span>© 2025 All rights reserved.</span>
              </div>
              <div className="flex items-center gap-6">
                <button className="hover:text-indigo-600 transition-colors">Privacy Policy</button>
                <button 
                  onClick={() => setShowTerms(true)}
                  className="hover:text-indigo-600 transition-colors font-semibold"
                >
                  Terms & Conditions
                </button>
                <button 
                  onClick={() => setShowSupport(true)}
                  className="hover:text-indigo-600 transition-colors"
                >
                  Contact Support
                </button>
                <button 
                  onClick={() => setShowCompliance(true)}
                  className="hover:text-indigo-600 transition-colors"
                >
                  Compliance Guide
                </button>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span>System Status: Optimal</span>
              </div>
            </div>
          </footer>
        </div>
      </div>

      {/* Terms & Conditions Modal */}
      <AnimatePresence>
        {showTerms && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white dark:bg-gray-900 w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden border border-gray-100 dark:border-gray-800"
            >
              <div className="p-6 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between bg-gray-50/50 dark:bg-gray-800/50">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-indigo-600 rounded-xl text-white">
                    <FileText className="w-5 h-5" />
                  </div>
                  <h2 className="text-xl font-bold dark:text-white">Terms & Conditions</h2>
                </div>
                <button 
                  onClick={() => setShowTerms(false)}
                  className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full transition-colors text-gray-500"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="p-8 max-h-[60vh] overflow-y-auto space-y-6 text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                <section>
                  <h3 className="font-bold text-gray-900 dark:text-white mb-2 uppercase text-xs tracking-wider">1. Platform Usage</h3>
                  <p>AML-Guard AI is a transaction monitoring and risk analysis tool. By using this platform, you agree to provide accurate information for analysis. The system uses AI models to identify potential financial crimes and suspicious patterns.</p>
                </section>
                
                <section>
                  <h3 className="font-bold text-gray-900 dark:text-white mb-2 uppercase text-xs tracking-wider">2. Data Privacy & Mock Data</h3>
                  <p>All data processed during the demo version is strictly for educational and demonstration purposes. No real Personal Identifiable Information (PII) should be entered. Any risk scores generated are based on synthetic patterns and do not represent real-world legal judgments.</p>
                </section>
                
                <section>
                  <h3 className="font-bold text-gray-900 dark:text-white mb-2 uppercase text-xs tracking-wider">3. Compliance Responsibility</h3>
                  <p>While AML-Guard AI assists in identifying risks, final compliance decisions remain the responsibility of the registered financial institution. This tool is an auxiliary aid and should not be the sole basis for regulatory reporting.</p>
                </section>
                
                <section>
                  <h3 className="font-bold text-gray-900 dark:text-white mb-2 uppercase text-xs tracking-wider">4. Prohibited Activities</h3>
                  <p>Users are prohibited from attempting to bypass security filters, reverse-engineer the AI models, or use the platform for any illegal purpose. All administrative actions are logged and monitored.</p>
                </section>
                
                <section className="p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-2xl border border-indigo-100 dark:border-indigo-900/30">
                  <p className="text-indigo-600 dark:text-indigo-400 font-medium italic">
                    "Protecting the integrity of the financial system through advanced AI technology."
                  </p>
                </section>
              </div>
              
              <div className="p-6 border-t border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/50 flex justify-end">
                <button 
                  onClick={() => setShowTerms(false)}
                  className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-lg shadow-indigo-600/20 transition-all active:scale-95"
                >
                  I Understand
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Contact Support Modal */}
      <AnimatePresence>
        {showSupport && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white dark:bg-gray-900 w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden border border-gray-100 dark:border-gray-800"
            >
              <div className="p-6 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
                <h2 className="text-xl font-bold dark:text-white flex items-center gap-2">
                  <Mail className="w-5 h-5 text-indigo-600" /> Contact Support
                </h2>
                <button onClick={() => setShowSupport(false)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full"><X className="w-5 h-5" /></button>
              </div>
              <div className="p-8 space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-2xl border border-gray-100 dark:border-gray-700">
                    <Mail className="w-6 h-6 text-indigo-600" />
                    <div>
                      <p className="text-xs text-gray-500">Email Support</p>
                      <p className="font-bold dark:text-white">support@amlguard.ai</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-2xl border border-gray-100 dark:border-gray-700">
                    <Phone className="w-6 h-6 text-green-600" />
                    <div>
                      <p className="text-xs text-gray-500">Emergency Hotline</p>
                      <p className="font-bold dark:text-white">+1-800-AML-SAFE</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-2xl border border-gray-100 dark:border-gray-700">
                    <Globe className="w-6 h-6 text-blue-600" />
                    <div>
                      <p className="text-xs text-gray-500">Help Center</p>
                      <p className="font-bold dark:text-white">help.amlguard.ai</p>
                    </div>
                  </div>
                </div>
                <p className="text-xs text-center text-gray-500 leading-relaxed">
                  Our support team is available 24/7 for critical security alerts. Average response time for non-urgent queries is 2 hours.
                </p>
              </div>
              <div className="p-6 bg-gray-50/50 dark:bg-gray-800/50 border-t border-gray-100 dark:border-gray-800 flex justify-end">
                <button onClick={() => setShowSupport(false)} className="px-8 py-2.5 bg-indigo-600 text-white rounded-xl font-bold">Close</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Compliance Guide Modal */}
      <AnimatePresence>
        {showCompliance && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="bg-white dark:bg-gray-900 w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden border border-gray-100 dark:border-gray-800"
            >
              <div className="p-6 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between bg-indigo-600 text-white">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <ShieldCheck className="w-6 h-6" /> AML Compliance Guide
                </h2>
                <button onClick={() => setShowCompliance(false)} className="p-2 hover:bg-white/10 rounded-full"><X className="w-5 h-5" /></button>
              </div>
              <div className="p-8 max-h-[60vh] overflow-y-auto space-y-8">
                <section className="space-y-3">
                  <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    <span className="w-6 h-6 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 rounded flex items-center justify-center text-xs">1</span>
                    Know Your Customer (KYC)
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                    Verify the identity of all customers before establishing a relationship. For high-risk entities, perform Enhanced Due Diligence (EDD) including source of funds verification.
                  </p>
                </section>

                <section className="space-y-3">
                  <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    <span className="w-6 h-6 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 rounded flex items-center justify-center text-xs">2</span>
                    Transaction Monitoring
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                    Continuously monitor transactions for patterns of structuring, smurfing, or unusual velocity. Any transaction exceeding the $10,000 threshold (or equivalent) requires automated logging.
                  </p>
                </section>

                <section className="space-y-3">
                  <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    <span className="w-6 h-6 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 rounded flex items-center justify-center text-xs">3</span>
                    Suspicious Activity Reporting (SAR)
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                    File a SAR within 30 days of detecting suspicious behavior. Do not "tip off" the customer that their activity is under investigation.
                  </p>
                </section>

                <div className="p-4 bg-orange-50 dark:bg-orange-900/10 rounded-2xl border border-orange-100 dark:border-orange-900/30">
                  <p className="text-xs text-orange-700 dark:text-orange-400 font-medium">
                    Disclaimer: This guide is a simplified summary. Refer to official RBI and FATF documentation for complete regulatory frameworks.
                  </p>
                </div>
              </div>
              <div className="p-6 border-t border-gray-100 dark:border-gray-800 flex justify-end">
                <button onClick={() => setShowCompliance(false)} className="px-10 py-3 bg-indigo-600 text-white rounded-xl font-bold shadow-lg shadow-indigo-600/20 transition-all active:scale-95">
                  Confirm Review
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
