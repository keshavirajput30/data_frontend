import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

export interface DatasetContextType {
  datasetId: string | null;
  overview: any | null;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  setDataset: (id: string, ov: any) => void;
  refreshOverview: () => Promise<void>;
  notification: { type: 'success' | 'error' | 'info'; message: string } | null;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  clearDataset: () => void;
  loading: boolean;
}

const DatasetContext = createContext<DatasetContextType | undefined>(undefined);

export const DatasetProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [datasetId, setDatasetId] = useState<string | null>(() => {
    return localStorage.getItem('datalens_dataset_id') || null;
  });
  const [overview, setOverview] = useState<any | null>(null);
  const [activeTab, setActiveTab] = useState<string>('import');
  const [loading, setLoading] = useState<boolean>(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setNotification({ type, message });
    setTimeout(() => {
      setNotification(null);
    }, 4500);
  };

  const refreshOverview = async () => {
    if (!datasetId) return;
    try {
      setLoading(true);
      const res = await api.getOverview(datasetId);
      setOverview(res.data);
    } catch (err: any) {
      console.error('Failed to refresh overview:', err);
      // If dataset expired on server, clear local
      if (err.response?.status === 404) {
        clearDataset();
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (datasetId) {
      refreshOverview();
      if (activeTab === 'import') {
        setActiveTab('overview');
      }
    } else {
      setActiveTab('import');
    }
  }, [datasetId]);

  const setDataset = (id: string, ov: any) => {
    setDatasetId(id);
    setOverview(ov);
    localStorage.setItem('datalens_dataset_id', id);
    setActiveTab('overview');
    showToast(`Dataset '${ov.name}' successfully loaded!`, 'success');
  };

  const clearDataset = () => {
    setDatasetId(null);
    setOverview(null);
    localStorage.removeItem('datalens_dataset_id');
    setActiveTab('import');
    showToast('Ready for new data import.', 'info');
  };

  return (
    <DatasetContext.Provider
      value={{
        datasetId,
        overview,
        activeTab,
        setActiveTab,
        setDataset,
        refreshOverview,
        notification,
        showToast,
        clearDataset,
        loading,
      }}
    >
      {children}
    </DatasetContext.Provider>
  );
};

export const useDataset = () => {
  const context = useContext(DatasetContext);
  if (!context) {
    throw new Error('useDataset must be used within a DatasetProvider');
  }
  return context;
};
