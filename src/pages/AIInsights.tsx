import React, { useState, useEffect } from 'react';
import { useDataset } from '../context/DatasetContext';
import { api } from '../services/api';
import {
  Sparkles,
  Shield,
  Lightbulb,
  CheckCircle2,
  TrendingUp,
  BrainCircuit,
  RefreshCw,
  Info
} from 'lucide-react';

export const AIInsights: React.FC = () => {
  const { datasetId, overview } = useDataset();

  const [aiStatus, setAiStatus] = useState<any | null>(null);
  const [summaryData, setSummaryData] = useState<any | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (datasetId && overview) {
      loadInsights();
    }
  }, [datasetId, overview]);

  const loadInsights = async () => {
    if (!datasetId || !overview) return;
    setLoading(true);
    try {
      const statusRes = await api.getAIStatus();
      setAiStatus(statusRes.data);

      const res = await api.interpretAI(datasetId, {
        context_type: 'dataset_summary',
        metadata: overview,
      });
      setSummaryData(res.data);
    } catch (err) {
      console.error('Failed to load AI insights', err);
    } finally {
      setLoading(false);
    }
  };

  if (!overview) return null;

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold mb-2 border border-blue-200">
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            <span>AI Analytical Copilot</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            AI-Powered Insights & Synthesis
          </h1>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
            High-level executive interpretations, data readiness audits, and strategic data science recommendations powered by Google Gemini.
          </p>
        </div>

        <button
          onClick={loadInsights}
          disabled={loading}
          className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-xl flex items-center space-x-1.5 shadow-sm"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-blue-600' : ''}`} />
          <span>Regenerate Analysis</span>
        </button>
      </div>

      {/* AI Privacy & Engine Notice */}
      <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm flex items-start space-x-3 text-xs text-slate-600">
        <Shield className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="font-bold text-slate-900 flex items-center gap-2">
            <span>AI Privacy Protocol Active</span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold font-mono">
              Engine: {summaryData?.is_gemini_powered ? 'Google Gemini 2.5 Flash' : 'Rule-Based Local Fallback'}
            </span>
          </div>
          <p className="text-[11px] leading-relaxed text-slate-500">
            To safeguard data privacy, raw individual records are never transmitted externally. Only high-level column metadata, calculated statistics, and aggregated metrics are submitted for natural language synthesis.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center text-slate-400">
          Synthesizing AI data science report...
        </div>
      ) : summaryData ? (
        <div className="space-y-6">
          {/* Executive Overview */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
              1. Executive Dataset Summary
            </h3>
            <p className="text-xs text-slate-700 leading-relaxed font-medium">
              {summaryData.summary}
            </p>

            {summaryData.insights?.length > 0 && (
              <div className="space-y-2 pt-2">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Key Statistical Takeaways
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {summaryData.insights.map((ins: string, idx: number) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-700 space-y-1"
                    >
                      <span className="font-bold text-blue-600 block">Takeaway #{idx + 1}</span>
                      <p className="leading-relaxed">{ins}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Practical Implications & Limitations */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
              <div className="flex items-center space-x-2 text-indigo-600">
                <TrendingUp className="w-4 h-4" />
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Practical & Business Implications
                </h3>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                {summaryData.practical_implications}
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
              <div className="flex items-center space-x-2 text-amber-600">
                <Info className="w-4 h-4" />
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Statistical Caveats & Limitations
                </h3>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                {summaryData.limitations}
              </p>
            </div>
          </div>

          {/* Recommended Next Steps */}
          {summaryData.recommended_next_steps?.length > 0 && (
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Recommended Analytical Next Steps
              </h3>
              <div className="space-y-2 text-xs">
                {summaryData.recommended_next_steps.map((step: string, idx: number) => (
                  <div key={idx} className="flex items-start space-x-2 text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                    <span>{step}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
};
