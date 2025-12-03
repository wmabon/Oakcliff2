export interface Module1 {
  disturbance: string;
  taxonomy: string;
  classificationError: boolean;
  explanation: string;
}

export interface Module2 {
  impliedGrowthRate: number;
  impliedROIC: number;
  marketBelief: string;
}

export interface Module3 {
  competitorInsights: string[];
  sayDoVariance: 'Positive' | 'Negative' | 'Zero';
  sayDoExplanation: string;
  verificationCheck: string;
}

export interface Bias {
  biasName: string;
  observation: string;
}

export interface Module4 {
  flaggedBiases: Bias[];
}

export interface Module5 {
  narrative: string;
  epidemicStage: 'Incubation' | 'Growth' | 'Peak' | 'Burnout';
  narrativeCoefficient: number; // 0 to 100% of price
}

export interface IrrScenario {
  scenario: string;
  irr: number;
}

export interface Module6 {
  liquidationValue: number;
  currentPrice: number;
  downsideRisk: number; // percentage
  preMortemRootCause: string;
  irrScenarios: IrrScenario[];
}

export interface Module7 {
  verdict: 'Investment' | 'Speculation' | 'Fair Value' | 'Value Trap';
  intrinsicValueLow: number;
  intrinsicValueHigh: number;
  confidence: 'Low' | 'Medium' | 'High';
  variantPerception: string;
}

export interface AnalysisReport {
  ticker: string;
  companyName: string;
  currentPrice: number;
  currency: string;
  module1: Module1;
  module2: Module2;
  module3: Module3;
  module4: Module4;
  module5: Module5;
  module6: Module6;
  module7: Module7;
}

export interface GroundingSource {
  title?: string;
  uri?: string;
}