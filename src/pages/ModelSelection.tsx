import React, { useState, useEffect } from 'react';
import { useDataset } from '../context/DatasetContext';
import { api } from '../services/api';
import {
  BrainCircuit,
  Target,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  HelpCircle,
  PlayCircle
} from 'lucide-react';

export const ModelSelection: React.FC = () => {
  const { datasetId, overview, setActiveTab } = useDataset();

  const [targetCol, setTargetCol] = useState<string>('');
  const [recommendation, setRecommendation] = useState<any | null>(null);
  const [modelOptions, setModelOptions] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([]);
  const [selectedModel, setSelectedModel] = useState<string>('random_forest');

  useEffect(() => {
    if (datasetId) {
      loadRecommendation();
    }
  }, [datasetId, targetCol]);

  const loadRecommendation = async () => {
    if (!datasetId) return;
    setLoading(true);
    try {
      const res = await api.recommendMLProblem(datasetId, targetCol || undefined);
      setRecommendation(res.data);
      if (!targetCol && res.data.recommended_target) {
        setTargetCol(res.data.recommended_target);
      }
      setSelectedFeatures(res.data.suggested_features || []);

      const optsRes = await api.getModelOptions(res.data.problem_type);
      setModelOptions(optsRes.data);
      if (optsRes.data.length > 0) {
        setSelectedModel(optsRes.data[0].id);
      }
    } catch (err) {
      console.error('Failed to load ML recommendations', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleFeature = (col: string) => {
    if (selectedFeatures.includes(col)) {
      if (selectedFeatures.length > 1) {
        setSelectedFeatures(selectedFeatures.filter((f) => f !== col));
      }
    } else {
      setSelectedFeatures([...selectedFeatures, col]);
    }
  };

  const handleProceedToTraining = () => {
    // Store selections in session storage
    sessionStorage.setItem(
      'datalens_ml_selection',
      JSON.stringify({
        problem_type: recommendation?.problem_type,
        target_column: targetCol,
        feature_columns: selectedFeatures,
        model_name: selectedModel,
      })
    );
    setActiveTab('ml_training');
  };

  if (!overview) return null;

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold mb-2 border border-indigo-200">
          <BrainCircuit className="w-3.5 h-3.5 text-indigo-600" />
          <span>Machine Learning Intelligence</span>
        </div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
          Machine Learning Problem & Model Selection
        </h1>
        <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
          Define your target outcome, select predictive features while avoiding data leakage, and choose from recommended machine learning architectures.
        </p>
      </div>

      {loading || !recommendation ? (
        <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center text-slate-400">
          Analyzing target characteristics and feature spaces...
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Target & Feature Selection */}
          <div className="lg:col-span-6 space-y-5">
            {/* Target Variable Card */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Target className="w-4 h-4 text-indigo-600" /> Target Variable (Prediction Goal)
                </h3>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-semibold border border-indigo-200 uppercase">
                  {recommendation.problem_type.replace('_', ' ')}
                </span>
              </div>

              <div className="text-xs space-y-2">
                <select
                  value={targetCol}
                  onChange={(e) => setTargetCol(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-2.5 font-semibold text-slate-800 bg-white"
                >
                  {overview.columns?.map((c: any) => (
                    <option key={c.name} value={c.name}>
                      {c.name} ({c.classified_type} · {c.unique_count} unique)
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  {recommendation.explanation}
                </p>
              </div>

              {/* Warnings for IDs or Leakage */}
              {recommendation.potential_id_columns?.length > 0 && (
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1">
                  <span className="font-semibold text-slate-800 block">Identified Non-Predictive / ID Columns:</span>
                  <p className="text-[11px] text-slate-500">
                    Excluded by default to prevent overfitting: {recommendation.potential_id_columns.join(', ')}
                  </p>
                </div>
              )}

              {recommendation.potential_leakage_columns?.length > 0 && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 space-y-1">
                  <div className="flex items-center space-x-1.5 font-bold">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                    <span>Target Leakage Warning</span>
                  </div>
                  <p className="text-[11px]">
                    Columns suspiciously correlated (&gt; 0.98) with target: {recommendation.potential_leakage_columns.join(', ')}. Excluded to protect out-of-sample validity.
                  </p>
                </div>
              )}
            </div>

            {/* Feature Selection Card */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <h3 className="text-sm font-bold text-slate-900">
                  Feature Selection ({selectedFeatures.length} selected)
                </h3>
                <span className="text-[11px] text-slate-400">Toggle columns to include/exclude</span>
              </div>

              <div className="grid grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1">
                {overview.columns
                  ?.filter((c: any) => c.name !== targetCol)
                  .map((col: any) => {
                    const isChecked = selectedFeatures.includes(col.name);
                    return (
                      <label
                        key={col.name}
                        className={`flex items-center space-x-2 p-2 rounded-xl text-xs border cursor-pointer transition-all truncate ${
                          isChecked
                            ? 'bg-blue-50/70 border-blue-200 text-blue-900 font-medium'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleFeature(col.name)}
                          className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="truncate">{col.name}</span>
                      </label>
                    );
                  })}
              </div>
            </div>
          </div>

          {/* Right Column: Model Candidates Selection */}
          <div className="lg:col-span-6 space-y-4">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
                Candidate Model Architectures
              </h3>

              <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
                {modelOptions.map((m) => {
                  const isSelected = selectedModel === m.id;
                  return (
                    <div
                      key={m.id}
                      onClick={() => setSelectedModel(m.id)}
                      className={`p-4 rounded-xl border text-xs cursor-pointer transition-all space-y-2 ${
                        isSelected
                          ? 'border-indigo-500 bg-indigo-50/50 shadow-sm ring-1 ring-indigo-500'
                          : 'border-slate-200 hover:border-indigo-200 hover:bg-slate-50/60'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <h4 className="font-bold text-slate-900 text-sm">{m.name}</h4>
                          {m.is_recommended && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold border border-emerald-200">
                              Recommended
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-slate-400 capitalize">
                          {m.complexity} complexity
                        </span>
                      </div>

                      <p className="text-slate-600 text-[11px] leading-relaxed">
                        <strong>Strengths:</strong> {m.strengths}
                      </p>
                      <p className="text-slate-500 text-[11px]">
                        <strong>Best suited when:</strong> {m.suitable_when}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end">
                <button
                  onClick={handleProceedToTraining}
                  disabled={selectedFeatures.length === 0}
                  className="px-6 py-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-md shadow-indigo-500/20 transition-all flex items-center space-x-2 disabled:opacity-40"
                >
                  <span>Configure Pipeline & Train</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
