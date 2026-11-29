import React from 'react';
import { DatasetProvider } from './context/DatasetContext';
import { Layout } from './components/layout/Layout';

export function App() {
  return (
    <DatasetProvider>
      <Layout />
    </DatasetProvider>
  );
}

export default App;
