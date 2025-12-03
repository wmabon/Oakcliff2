import React, { useEffect, useState } from 'react';

const STEPS = [
  "Initializing Intellectual Clean Room...",
  "Scanning Sector for Structural Disturbances...",
  "Running Taxonomy Classification Tests...",
  "Calculating Consensus Reverse-DCF...",
  "Simulating Private Investigator Protocols...",
  "Auditing Competitor Earnings Calls...",
  "Checking Management 'Say-Do' Variance...",
  "Running Munger's 25-Bias Forensic Audit...",
  "Modeling Narrative Epidemiology...",
  "Executing Pre-Mortem Stress Test...",
  "Synthesizing Variant Perception..."
];

const LoadingScreen: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStep((prev) => (prev < STEPS.length - 1 ? prev + 1 : prev));
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-ink animate-fade-in">
      <div className="w-16 h-16 border-4 border-gray-200 border-t-emerald-700 rounded-full animate-spin mb-8"></div>
      <div className="text-xl font-serif font-medium mb-2 text-center">
        {STEPS[currentStep]}
      </div>
      <div className="w-64 h-1 bg-gray-200 rounded-full overflow-hidden mt-4">
        <div 
          className="h-full bg-emerald-700 transition-all duration-500 ease-out"
          style={{ width: `${((currentStep + 1) / STEPS.length) * 100}%` }}
        />
      </div>
      <p className="mt-8 text-sm text-gray-500 font-mono">
        Lawrence-Munger Agent Active
      </p>
    </div>
  );
};

export default LoadingScreen;
