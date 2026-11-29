import React, { useState, useEffect } from 'react';
import { useDataset } from '../context/DatasetContext';
import { api } from '../services/api';
import {
  PlayCircle,
  Sliders,
  ShieldCheck,
  Cpu,
  RefreshCw,
  ArrowRight,
  Sparkles,
  Layers
} from 'lucide-react';

export const ModelTraining: React.FC = () => {
  const { datasetId, overview, setActiveTab, showToast } = useDataset();

  const [mlConfig, setMlConfig] = useState<any>(() => {
    const cached = sessionStorage.getItem('datalens_ml_selection');
    return cached
      ? JSON.parse(cached)
      : {
          problem_type: 'classification',
          target_column: '',
          feature_columns: [],
          model_name: 'random_forest',
        };
  });

  const [testSize, setTestSize] = useState<number>(0.2);
  const [randomSeed, setRandomSeed] = useState<number>(42);
  const [useCv, setUseCv] = useState<boolean>(true);
  const [cvFolds, setCvFolds] = useState<number>(5);
  const [scaler, setScaler] = useState<string>('standard');
  const [encoder, setEncoder] = useState<string>('onehot');

  const [isTraining, setIsTraining] = useState<boolean>(false);

  useEffect(() => {
    if (overview && (!mlConfig.target_column || mlConfig.feature_columns.length === 0)) {
      // Auto-populate default if visited directly
      const target = overview.columns[overview.columns.length - 1]?.name;
      const feats = overview.columns.slice(0, -1).map((c: any) => c.name);
      setMlConfig((prev: any) => ({
        ...prev,
        target_column: target,
        feature_columns: feats,
      }));
    }
  }, [overview]);

  const handleStartTraining = async () => {
    if (!datasetId || !mlConfig.target_column) return;
    setIsTraining(true);
    try {
      const trainPayload = {
        problem_type: mlConfig.problem_type,
        target_column: mlConfig.target_column,
        feature_columns: mlConfig.feature_columns,
        model_name: mlConfig.model_name,
        test_size: testSize,
        random_seed: randomSeed,
        use_cv: useCv,
        cv_folds: cvFolds,
        numerical_scaler: scaler,
        categorical_encoder: encoder,
      };

      const res = await api.trainMLModel(datasetId, trainPayload);
      // Store evaluation result in sessionStorage
      sessionStorage.setItem('datalens_last_ml_eval', JSON.stringify(res.data));
      showToast(`Model ${mlConfig.model_name} trained successfully!`, 'success');
      setActiveTab('ml_evaluation');
    } catch (err: any) {
      showToast(err.response?.data?.detail || 'Failed to train machine learning model', 'error');
    } finally {
      setIsTraining(false);
    }
  };

  if (!overview) return null;

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold mb-2 border border-blue-200">
          <Cpu className="w-3.5 h-3.5 text-blue-600" />
          <span>Scikit-Learn Pipeline Engine</span>
        </div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
          Model Training & Preprocessing Studio
        </h1>
        <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
          Configure train/test splits, numerical scaling, categorical encoding, and cross-validation folds. All preprocessing transforms are fitted strictly on training data to prevent data leakage.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Preprocessing Configuration */}
        <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Sliders className="w-4 h-4 text-blue-600" /> Preprocessing & Validation Hyperparameters
            </h3>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold font-mono">
              Model: {mlConfig.model_name}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
            {/* Split Size */}
            <div className="space-y-1.5">
              <label className="block text-slate-700 font-bold">
                Train / Test Split Ratio: <span className="text-blue-600 font-mono">{Math.round((1 - testSize) * 100)}% Train / {Math.round(testSize * 100)}% Test</span>
              </label>
              <input
                type="range"
                min="0.1"
                max="0.4"
                step="0.05"
                value={testSize}
                onChange={(e) => setTestSize(parseFloat(e.target.value))}
                className="w-full accent-blue-600"
              />
              <span className="text-[11px] text-slate-400 block">
                Reserve test data exclusively for final out-of-sample evaluation.
              </span>
            </div>

            {/* Random Seed */}
            <div className="space-y-1.5">
              <label className="block text-slate-700 font-bold">Random Seed (Reproducibility)</label>
              <input
                type="number"
                value={randomSeed}
                onChange={(e) => setRandomSeed(parseInt(e.target.value) || 42)}
                className="w-full border border-slate-300 rounded-lg p-2 font-mono"
              />
              <span className="text-[11px] text-slate-400 block">
                Deterministic pseudo-random partition seed.
              </span>
            </div>

            {/* Numerical Scaling */}
            <div className="space-y-1.5">
              <label className="block text-slate-700 font-bold">Numerical Feature Scaling</label>
              <select
                value={scaler}
                onChange={(e) => setScaler(e.target.value)}
                className="w-full border border-slate-300 rounded-lg p-2 bg-white"
              >
                <option value="standard">StandardScaler (Zero mean, unit variance)</option>
                <option value="minmax">MinMaxScaler (Bound within [0, 1])</option>
                <option value="none">None (Raw values - Trees only)</option>
              </select>
            </div>

            {/* Categorical Encoding */}
            <div className="space-y-1.5">
              <label className="block text-slate-700 font-bold">Categorical Encoding</label>
              <select
                value={encoder}
                onChange={(e) => setEncoder(e.target.value)}
                className="w-full border border-slate-300 rounded-lg p-2 bg-white"
              >
                <option value="onehot">One-Hot Encoding (Ignore unseen categories)</option>
                <option value="ordinal">Ordinal Encoding (Integer indices)</option>
              </select>
            </div>

            {/* Cross Validation */}
            <div className="space-y-1.5 md:col-span-2 pt-2 border-t border-slate-100 flex items-center justify-between">
              <div className="space-y-0.5">
                <label className="text-slate-800 font-bold block">
                  K-Fold Cross-Validation on Training Set
                </label>
                <span className="text-[11px] text-slate-500">
                  Evaluates internal model stability across partitioned folds without leaking test data.
                </span>
              </div>
              <div className="flex items-center space-x-3">
                <select
                  value={cvFolds}
                  onChange={(e) => setCvFolds(parseInt(e.target.value))}
                  disabled={!useCv}
                  className="border border-slate-300 rounded-lg p-1.5 text-xs bg-white font-mono"
                >
                  <option value={3}>3 Folds</option>
                  <option value={5}>5 Folds (Recommended)</option>
                  <option value={10}>10 Folds</option>
                </select>
                <input
                  type="checkbox"
                  checked={useCv}
                  onChange={(e) => setUseCv(e.target.checked)}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-4 h-4"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Execution Summary */}
        <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
              Pipeline Summary
            </h3>

            <div className="space-y-2 text-xs text-slate-700">
              <div className="flex justify-between">
                <span className="text-slate-400">Target Outcome:</span>
                <span className="font-bold text-slate-900">{mlConfig.target_column}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Total Features:</span>
                <span className="font-bold text-slate-900">{mlConfig.feature_columns?.length} features</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Problem Type:</span>
                <span className="font-bold text-indigo-700 uppercase">{mlConfig.problem_type}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Estimator:</span>
                <span className="font-bold text-blue-700">{mlConfig.model_name}</span>
              </div>
            </div>

            <div className="p-3.5 bg-blue-50/70 border border-blue-100 rounded-xl text-[11px] text-blue-900 leading-relaxed flex items-start space-x-2">
              <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <span>
                <strong>Leakage Protected:</strong> Imputers and scalers are fitted exclusively on <code>X_train</code> and applied onto <code>X_test</code>.
              </span>
            </div>
          </div>

          <button
            onClick={handleStartTraining}
            disabled={isTraining}
            className="w-full py-3 px-4 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-md shadow-blue-500/20 transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
          >
            {isTraining ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Training Pipeline in Python...</span>
              </>
            ) : (
              <>
                <PlayCircle className="w-4 h-4" />
                <span>Train Model & Evaluate</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
