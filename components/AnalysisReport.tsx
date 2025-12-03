import React from 'react';
import { AnalysisReport as ReportType, GroundingSource } from '../types';
import ModuleCard from './ModuleCard';
import { ConsensusChart, DrawdownChart } from './Charts';
import { 
  ArrowTrendingUpIcon, 
  ShieldExclamationIcon, 
  MagnifyingGlassIcon,
  ScaleIcon,
  NewspaperIcon,
  BeakerIcon,
  CheckBadgeIcon
} from '@heroicons/react/24/outline';

interface Props {
  data: ReportType;
  sources: GroundingSource[];
}

const AnalysisReport: React.FC<Props> = ({ data, sources }) => {
  const verdictColor = {
    'Investment': 'bg-emerald-100 text-emerald-800 border-emerald-200',
    'Speculation': 'bg-amber-100 text-amber-800 border-amber-200',
    'Value Trap': 'bg-rose-100 text-rose-800 border-rose-200',
    'Fair Value': 'bg-gray-100 text-gray-800 border-gray-200',
  }[data.module7.verdict];

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in pb-20">
      {/* Header */}
      <div className="bg-white p-8 border-b-4 border-ink shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <ScaleIcon className="w-32 h-32 text-ink" />
        </div>
        <h1 className="text-4xl font-serif font-bold text-ink mb-2">{data.companyName} ({data.ticker})</h1>
        <div className="flex items-center space-x-6 text-sm font-mono text-gray-600">
          <span>Price: {data.currency} {data.currentPrice}</span>
          <span>•</span>
          <span>Analyst Agent: Lawrence-Munger Model</span>
          <span>•</span>
          <span>{new Date().toLocaleDateString()}</span>
        </div>
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Module 1: Disturbance */}
        <ModuleCard number="1" title="Disturbance & Taxonomy" subtitle="The Environment">
          <div className="space-y-4">
            <div>
              <span className="font-bold text-gray-700">Disturbance Detected:</span>
              <p className="text-gray-800 mt-1">{data.module1.disturbance}</p>
            </div>
            <div className="flex items-center space-x-2">
              <span className="font-bold text-gray-700">Taxonomy Label:</span>
              <span className="px-2 py-1 bg-gray-100 font-mono text-sm border rounded">{data.module1.taxonomy}</span>
            </div>
            {data.module1.classificationError && (
               <div className="bg-blue-50 p-3 border border-blue-100 rounded text-sm text-blue-900">
                 <strong>Labeling Error Detected:</strong> {data.module1.explanation}
               </div>
            )}
          </div>
        </ModuleCard>

        {/* Module 2: Consensus Baseline */}
        <ModuleCard number="2" title="Consensus Baseline" subtitle="Reverse-DCF">
          <div className="mb-4 text-sm text-gray-600 italic">
            "{data.module2.marketBelief}"
          </div>
          <ConsensusChart data={data.module2} />
        </ModuleCard>

        {/* Module 3: Primary Research */}
        <ModuleCard number="3" title="Primary Research" subtitle="The Private Eye" className="md:col-span-2">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-gray-50 p-4 rounded border border-gray-100">
              <h4 className="font-bold text-gray-700 mb-2 flex items-center">
                <MagnifyingGlassIcon className="w-4 h-4 mr-2" /> Competitor Intel
              </h4>
              <ul className="list-disc list-inside space-y-2 text-sm text-gray-700">
                {data.module3.competitorInsights.map((insight, i) => (
                  <li key={i}>{insight}</li>
                ))}
              </ul>
            </div>
            <div className="bg-gray-50 p-4 rounded border border-gray-100">
              <h4 className="font-bold text-gray-700 mb-2 flex items-center">
                <CheckBadgeIcon className="w-4 h-4 mr-2" /> Say-Do Analysis
              </h4>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-500">Variance:</span>
                <span className={`text-sm font-bold ${
                  data.module3.sayDoVariance === 'Negative' ? 'text-red-600' : 'text-green-600'
                }`}>{data.module3.sayDoVariance}</span>
              </div>
              <p className="text-xs text-gray-600 leading-relaxed">{data.module3.sayDoExplanation}</p>
            </div>
             <div className="bg-gray-50 p-4 rounded border border-gray-100">
              <h4 className="font-bold text-gray-700 mb-2 flex items-center">
                <BeakerIcon className="w-4 h-4 mr-2" /> Forensic Verification
              </h4>
              <p className="text-sm text-gray-700 leading-relaxed">{data.module3.verificationCheck}</p>
            </div>
          </div>
        </ModuleCard>

        {/* Module 4: Biases */}
        <ModuleCard number="4" title="Munger's Audit" subtitle="Behavioral Biases">
          <ul className="space-y-3">
            {data.module4.flaggedBiases.map((b, i) => (
              <li key={i} className="flex flex-col bg-amber-50 p-3 rounded border border-amber-100">
                <span className="font-bold text-amber-900 text-sm">{b.biasName}</span>
                <span className="text-amber-800 text-xs mt-1">{b.observation}</span>
              </li>
            ))}
          </ul>
        </ModuleCard>

        {/* Module 5: Narrative */}
        <ModuleCard number="5" title="Narrative Epidemiology" subtitle="Shiller Overlay">
          <div className="mb-4">
            <h4 className="font-bold text-gray-700">The Story:</h4>
            <p className="text-gray-600 italic">"{data.module5.narrative}"</p>
          </div>
          <div className="flex items-center justify-between mt-4">
            <div className="flex flex-col">
              <span className="text-xs text-gray-500 uppercase">Epidemic Stage</span>
              <span className="font-serif font-bold text-lg">{data.module5.epidemicStage}</span>
            </div>
            <div className="flex flex-col text-right">
              <span className="text-xs text-gray-500 uppercase">Narrative Coeff.</span>
              <span className="font-mono font-bold text-lg text-blue-600">{data.module5.narrativeCoefficient}%</span>
            </div>
          </div>
          <div className="w-full bg-gray-200 h-2 mt-2 rounded-full overflow-hidden">
             <div 
                className="bg-blue-500 h-full" 
                style={{width: `${data.module5.narrativeCoefficient}%`}}
             />
          </div>
        </ModuleCard>

        {/* Module 6: Stress Test */}
        <ModuleCard number="6" title="Stress Test" subtitle="Pre-Mortem" className="md:col-span-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h4 className="font-bold text-gray-700 mb-2">Liquidation Analysis</h4>
                <DrawdownChart data={data.module6} />
                <div className="mt-4 p-3 bg-red-50 border border-red-100 rounded text-sm text-red-900">
                  <span className="font-bold">Root Cause of Failure:</span> {data.module6.preMortemRootCause}
                </div>
              </div>
              <div className="flex flex-col justify-center">
                 <h4 className="font-bold text-gray-700 mb-4">Dead Money Simulation (Time Arbitrage)</h4>
                 <div className="space-y-4">
                    {data.module6.irrScenarios.map((s, i) => (
                      <div key={i} className="flex items-center justify-between border-b border-gray-100 pb-2">
                         <span className="text-gray-600 text-sm">{s.scenario}</span>
                         <span className={`font-mono font-bold ${s.irr < 15 ? 'text-red-500' : 'text-emerald-600'}`}>
                           {s.irr}% IRR
                         </span>
                      </div>
                    ))}
                 </div>
              </div>
            </div>
        </ModuleCard>

        {/* Module 7: Verdict */}
        <div className="md:col-span-2">
           <div className={`p-8 rounded-sm border-2 shadow-lg ${verdictColor}`}>
             <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
               <div>
                  <h2 className="text-sm font-mono uppercase tracking-widest opacity-70">Final Verdict</h2>
                  <h1 className="text-5xl font-serif font-bold mt-2">{data.module7.verdict}</h1>
               </div>
               <div className="text-right mt-4 md:mt-0">
                  <div className="text-sm uppercase tracking-wider opacity-70">Intrinsic Value Range</div>
                  <div className="text-2xl font-mono font-bold">
                    ${data.module7.intrinsicValueLow} - ${data.module7.intrinsicValueHigh}
                  </div>
                  <div className="text-sm mt-1">Confidence: <strong>{data.module7.confidence}</strong></div>
               </div>
             </div>
             <div className="bg-white bg-opacity-60 p-6 rounded text-gray-900">
               <h3 className="font-bold text-lg mb-2 font-serif">Variant Perception</h3>
               <p className="text-lg leading-relaxed">{data.module7.variantPerception}</p>
             </div>
           </div>
        </div>

        {/* Sources */}
        {sources.length > 0 && (
          <div className="md:col-span-2 mt-8 border-t border-gray-200 pt-8">
            <h3 className="text-sm font-mono uppercase text-gray-500 mb-4">Primary Research Sources</h3>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {sources.map((source, idx) => (
                <li key={idx} className="text-sm truncate">
                  <a href={source.uri} target="_blank" rel="noopener noreferrer" className="text-link-blue hover:underline flex items-center">
                    <NewspaperIcon className="w-4 h-4 mr-2 text-gray-400" />
                    {source.title || source.uri}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default AnalysisReport;
