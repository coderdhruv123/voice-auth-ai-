import React from 'react';
import { AnalysisResult } from '../types';
import { CheckCircle2, AlertTriangle, Fingerprint, Activity, Info, BarChart3 } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

interface ResultCardProps {
  result: AnalysisResult;
}

export const ResultCard: React.FC<ResultCardProps> = ({ result }) => {

  if (!result) return null;

  const isHuman = result.isHuman;
  const confidenceColor = isHuman ? '#10b981' : '#ef4444'; // Emerald vs Red
  
  // Convert 0.0-1.0 confidence score to percentage for display
  const percentage = Math.round(result.confidence * 100);
  
  const data = [
    { name: 'Confidence', value: percentage },
    { name: 'Uncertainty', value: 100 - percentage },
  ];

  return (
    <div className="w-full animate-in fade-in slide-in-from-bottom-8 duration-700">
      <div className={`
        relative overflow-hidden rounded-2xl border bg-gray-900/80 backdrop-blur-sm p-6 md:p-8
        ${isHuman ? 'border-emerald-900/50 shadow-[0_0_50px_-12px_rgba(16,185,129,0.2)]' : 'border-red-900/50 shadow-[0_0_50px_-12px_rgba(239,68,68,0.2)]'}
      `}>
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row gap-8 items-center md:items-start justify-between mb-8">
          <div>
            <div className="flex items-center gap-3 mb-2">
              {isHuman ? (
                <CheckCircle2 className="w-8 h-8 text-emerald-500" />
              ) : (
                <AlertTriangle className="w-8 h-8 text-red-500" />
              )}
              <h2 className="text-3xl font-bold text-white tracking-tight">
                {isHuman ? 'Human Voice Detected' : 'AI Generation Detected'}
              </h2>
            </div>
            <p className="text-gray-400 max-w-xl">
              Analysis indicates this audio is <span className={isHuman ? "text-emerald-400 font-semibold" : "text-red-400 font-semibold"}>
                {percentage}% likely to be {isHuman ? 'authentic' : 'synthetic'}
              </span>.
            </p>
          </div>

          <div className="w-32 h-32 relative">
             <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data}
                    cx="50%"
                    cy="50%"
                    innerRadius={35}
                    outerRadius={50}
                    startAngle={90}
                    endAngle={-270}
                    dataKey="value"
                    stroke="none"
                  >
                    <Cell fill={confidenceColor} />
                    <Cell fill="#334155" />
                  </Pie>
                </PieChart>
             </ResponsiveContainer>
             <div className="absolute inset-0 flex items-center justify-center flex-col">
                <span className="text-xl font-bold text-white">{percentage}%</span>
             </div>
          </div>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Reasoning */}
          <div className="bg-gray-800/50 rounded-xl p-5 border border-gray-700/50">
            <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Info className="w-4 h-4" />
              Forensic Analysis
            </h3>
            <p className="text-gray-300 leading-relaxed text-sm">
              {result.reasoning || "No reasoning provided by backend"}

            </p>
          </div>

          {/* Artifacts */}
          <div className="bg-gray-800/50 rounded-xl p-5 border border-gray-700/50">
            <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Fingerprint className="w-4 h-4" />
              Detected Features
            </h3>
            <div className="flex flex-wrap gap-2">
              {result.artifacts?.length ? (
                result?.artifacts.map((artifact, idx) => (
                  <span key={idx}
                    className="px-3 py-1 rounded-full text-xs font-medium bg-gray-700 text-gray-200 border border-gray-600">
                    {artifact}
                  </span>
                ))
              ) : (
                <span className="text-gray-500 text-xs">No forensic artifacts detected</span>
              )}
            </div>

              
            
            <div className="mt-4 pt-4 border-t border-gray-700">
               <h4 className="text-xs font-semibold text-gray-500 mb-2">Technical Signals</h4>
               <div className="space-y-2">
                  {result.technicalDetails?.spectralFlatness && (
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-400">Spectral Flatness</span>
                      <span className="text-gray-300 text-right">{result.technicalDetails.spectralFlatness}</span>
                    </div>
                  )}
                  {result.technicalDetails?.pitchConsistency && (
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-400">Pitch Consistency</span>
                      <span className="text-gray-300 text-right">{result.technicalDetails.pitchConsistency}</span>
                    </div>
                  )}
               </div>
            </div>
          </div>
        </div>

        {/* JSON Output View for API look-and-feel */}
        <div className="mt-6">
           <details className="group">
              <summary className="flex items-center gap-2 text-xs font-mono text-gray-500 cursor-pointer hover:text-primary-400 transition-colors">
                 <Activity className="w-3 h-3" />
                 View Raw JSON Response
              </summary>
              <div className="mt-3 p-4 bg-black/50 rounded-lg border border-gray-800 overflow-x-auto">
                 <pre className="text-xs font-mono text-emerald-500 whitespace-pre-wrap">
                    {JSON.stringify(result, null, 2)}
                 </pre>
              </div>
           </details>
        </div>
      </div>
    </div>
  );
};