import React, { useState } from 'react';
import { Layout } from '../components/Layout';
import { AnalysisForm } from '../components/AnalysisForm';
import { ResultsPlaceholder } from '../components/ResultsPlaceholder';
import { AnalysisStatus, AnalyzeResponse } from '../types';
import { analyzeWebsite, analyzeCode } from '../services/api';

export const Dashboard: React.FC = () => {
  const [status, setStatus] = useState<AnalysisStatus>('idle');
  const [result, setResult] = useState<AnalyzeResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyzeUrl = async (url: string) => {
    setStatus('analyzing');
    setError(null);
    setResult(null);

    try {
      const data = await analyzeWebsite(url);
      setResult(data);
      setStatus('completed');
    } catch (err: any) {
      setError(err.message || 'An error occurred during URL analysis.');
      setStatus('error');
    }
  };

  const handleAnalyzeCode = async (file: File) => {
    setStatus('analyzing');
    setError(null);
    setResult(null);

    try {
      const data = await analyzeCode(file);
      setResult(data);
      setStatus('completed');
    } catch (err: any) {
      setError(err.message || 'An error occurred during source code analysis.');
      setStatus('error');
    }
  };

  return (
    <Layout>
      <div className="space-y-8">
        <AnalysisForm 
          status={status} 
          onAnalyzeUrl={handleAnalyzeUrl} 
          onAnalyzeCode={handleAnalyzeCode} 
        />
        {status === 'error' && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-xl shadow-sm text-center">
            <h3 className="text-lg font-medium mb-1">Analysis Failed</h3>
            <p className="text-sm">{error}</p>
          </div>
        )}
        <ResultsPlaceholder status={status} result={result} />
      </div>
    </Layout>
  );
};
