import React, { useState, FormEvent } from 'react';
import { analyzeCompany } from './services/geminiService';
import { AnalysisReport as ReportType, GroundingSource } from './types';
import LoadingScreen from './components/LoadingScreen';
import AnalysisReport from './components/AnalysisReport';
import { ArrowRightIcon } from '@heroicons/react/24/solid';

const App: React.FC = () => {
  const [ticker, setTicker] = useState('');
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<ReportType | null>(null);
  const [sources, setSources] = useState<GroundingSource[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!ticker.trim()) return;

    setLoading(true);
    setError(null);
    setReport(null);

    try {
      const { report, sources } = await analyzeCompany(ticker);
      setReport(report);
      setSources(sources);
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f3f4f6] font-sans text-ink">
      {/* Navbar */}
      <nav className="bg-ink text-white p-4 shadow-md sticky top-0 z-50">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-2">
             <div className="w-8 h-8 bg-white rounded-sm flex items-center justify-center">
                <span className="text-ink font-serif font-bold text-xl">L</span>
             </div>
             <span className="font-serif text-lg tracking-wide font-semibold">Lawrence-Munger Analyst</span>
          </div>
          <div className="hidden md:block text-xs font-mono text-gray-400">
            v1.0.4 • CLEAN ROOM PROTOCOL
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="p-4 md:p-8">
        {!report && !loading && (
          <div className="max-w-2xl mx-auto mt-20 text-center animate-fade-in-up">
            <h1 className="text-4xl md:text-5xl font-serif font-bold text-gray-900 mb-6">
              Variant Perception Engine
            </h1>
            <p className="text-lg text-gray-600 mb-10 leading-relaxed">
              Execute a forensic valuation based on the Oakcliff Capital and Munger protocol. 
              Identify structural disturbances, perform primary research, and invert the consensus.
            </p>
            
            <form onSubmit={handleSubmit} className="relative max-w-lg mx-auto">
              <input
                type="text"
                value={ticker}
                onChange={(e) => setTicker(e.target.value)}
                placeholder="Enter Ticker (e.g. NKE, AAPL, COST)"
                className="w-full px-6 py-4 text-lg border-2 border-gray-300 rounded shadow-sm focus:outline-none focus:border-ink focus:ring-1 focus:ring-ink transition-colors font-mono uppercase placeholder:normal-case"
              />
              <button
                type="submit"
                disabled={!ticker}
                className="absolute right-2 top-2 bottom-2 bg-ink text-white px-6 rounded hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center"
              >
                <ArrowRightIcon className="w-5 h-5" />
              </button>
            </form>

            <div className="mt-12 grid grid-cols-3 gap-4 text-left opacity-60">
               <div className="border-l-2 border-gray-300 pl-4">
                 <h3 className="font-bold text-sm uppercase">Disturbance Scan</h3>
                 <p className="text-xs mt-1">Detects hidden structural shifts.</p>
               </div>
               <div className="border-l-2 border-gray-300 pl-4">
                 <h3 className="font-bold text-sm uppercase">Forensic Audit</h3>
                 <p className="text-xs mt-1">Munger's 25-bias checklist.</p>
               </div>
               <div className="border-l-2 border-gray-300 pl-4">
                 <h3 className="font-bold text-sm uppercase">Pre-Mortem</h3>
                 <p className="text-xs mt-1">Kill the thesis before buying.</p>
               </div>
            </div>
          </div>
        )}

        {loading && <LoadingScreen />}

        {error && (
          <div className="max-w-xl mx-auto mt-20 bg-red-50 border-l-4 border-red-500 p-6 rounded shadow-sm">
            <div className="flex items-start">
               <div className="flex-shrink-0">
                 <svg className="h-5 w-5 text-red-500" viewBox="0 0 20 20" fill="currentColor">
                   <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                 </svg>
               </div>
               <div className="ml-3">
                 <h3 className="text-sm font-medium text-red-800">Analysis Failed</h3>
                 <div className="mt-2 text-sm text-red-700">
                   <p>{error}</p>
                   <button 
                     onClick={() => setError(null)}
                     className="mt-4 text-red-800 font-bold hover:underline"
                   >
                     Try Again
                   </button>
                 </div>
               </div>
            </div>
          </div>
        )}

        {report && <AnalysisReport data={report} sources={sources} />}
      </main>
    </div>
  );
};

export default App;
