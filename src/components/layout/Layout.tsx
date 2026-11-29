import React from 'react';
import { useDataset } from '../../context/DatasetContext';
import { Header } from './Header';
import { Sidebar } from './Sidebar';

import { DataImport } from '../../pages/DataImport';
import { Overview } from '../../pages/Overview';
import { DataPreview } from '../../pages/DataPreview';
import { DataProfiling } from '../../pages/DataProfiling';
import { DataQuality } from '../../pages/DataQuality';
import { DataCleaning } from '../../pages/DataCleaning';
import { Statistics } from '../../pages/Statistics';
import { VisualizationStudio } from '../../pages/VisualizationStudio';
import { CategoricalAnalysis } from '../../pages/CategoricalAnalysis';
import { Correlation } from '../../pages/Correlation';
import { HypothesisBuilder } from '../../pages/HypothesisBuilder';
import { HypothesisResults } from '../../pages/HypothesisResults';
import { ModelSelection } from '../../pages/ModelSelection';
import { ModelTraining } from '../../pages/ModelTraining';
import { ModelEvaluation } from '../../pages/ModelEvaluation';
import { ModelComparison } from '../../pages/ModelComparison';
import { AIInsights } from '../../pages/AIInsights';
import { Reports } from '../../pages/Reports';

import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export const Layout: React.FC = () => {
  const { activeTab, datasetId, notification } = useDataset();

  const renderActiveContent = () => {
    // If no dataset is loaded, always render the First Page (Data Import)
    if (!datasetId || activeTab === 'import') {
      return <DataImport />;
    }

    switch (activeTab) {
      case 'overview':
        return <Overview />;
      case 'preview':
        return <DataPreview />;
      case 'profiling':
        return <DataProfiling />;
      case 'quality':
        return <DataQuality />;
      case 'cleaning':
        return <DataCleaning />;
      case 'statistics':
        return <Statistics />;
      case 'visualization':
        return <VisualizationStudio />;
      case 'categorical':
        return <CategoricalAnalysis />;
      case 'correlation':
        return <Correlation />;
      case 'hypothesis_builder':
      case 'hypothesis_testing':
        return <HypothesisBuilder />;
      case 'hypothesis_results':
        return <HypothesisResults />;
      case 'ml_selection':
        return <ModelSelection />;
      case 'ml_training':
        return <ModelTraining />;
      case 'ml_evaluation':
        return <ModelEvaluation />;
      case 'ml_comparison':
        return <ModelComparison />;
      case 'ai_insights':
        return <AIInsights />;
      case 'reports':
        return <Reports />;
      default:
        return <Overview />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Header />

      <div className="flex-1 flex">
        <Sidebar />
        <main className="flex-1 overflow-y-auto">
          {renderActiveContent()}
        </main>
      </div>

      {/* Global Notification Toast */}
      {notification && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center space-x-2 px-4 py-3 rounded-xl shadow-xl border bg-white text-xs font-semibold animate-in fade-in slide-in-from-bottom-5 duration-200">
          {notification.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
          {notification.type === 'error' && <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />}
          {notification.type === 'info' && <Info className="w-4 h-4 text-blue-600 shrink-0" />}
          <span className="text-slate-800">{notification.message}</span>
        </div>
      )}
    </div>
  );
};
