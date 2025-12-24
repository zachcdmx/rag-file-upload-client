'use client';

import { useEffect, useState } from 'react';
import { askQuestion, type ComparisonResponse, type ModelSelection, AVAILABLE_MODELS, fetchSuggestedQuestions, uploadFile, type UploadResponse, fetchLanguageStrings, type LanguageStrings, DEFAULT_LANGUAGE } from '../../lib/api';

export default function Home() {
  const [suggestedQuestions, setSuggestedQuestions] = useState<string[]>([]);
  const [question, setQuestion] = useState('');
  const [responses, setResponses] = useState<ComparisonResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [models, setModels] = useState<ModelSelection>({
    withContextModel: 'llama-3.1-8b-instant',
    withoutContextModel: 'llama-3.1-8b-instant',
  });
  
  // File upload state
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [uploadStatus, setUploadStatus] = useState<string>('');  
  const [isUploading, setIsUploading] = useState(false);
  const [vectorStoreInfo, setVectorStoreInfo] = useState<{init_size: number; updated_size: number} | null>(null);
  const [includeContext, setIncludeContext] = useState(true);
  
  // Language state
  const [strings, setStrings] = useState<LanguageStrings>(DEFAULT_LANGUAGE);
  const [isLoadingLanguage, setIsLoadingLanguage] = useState(true);

  useEffect(() => {
    const loadAppData = async () => {
      setIsLoadingLanguage(true);
      
      try {
        // Use default language strings - backend loading disabled to save tokens
        // Load suggested questions but keep language strings local
        const [, questions] = await Promise.all([
          Promise.resolve(DEFAULT_LANGUAGE),
          fetchSuggestedQuestions()
        ]);
        
        setStrings(DEFAULT_LANGUAGE);
        if (questions) {
          setSuggestedQuestions(questions || []);
        }
      } catch (error) {
        console.error('Failed to load app data:', error);
        // Keep default language if API fails
      } finally {
        setIsLoadingLanguage(false);
      }
    };

    loadAppData();
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedFile(file);
      setUploadStatus('');
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleFileUpload = async () => {
    if (!uploadedFile) return;

    setIsUploading(true);
    setUploadStatus('');
    setVectorStoreInfo(null);
    
    try {
      const result = await uploadFile(uploadedFile, strings);
      setVectorStoreInfo(result);
      const sizeIncrease = result.updated_size - result.init_size;
      setUploadStatus(`✅ ${strings.uploadSuccessMessage} ${formatFileSize(sizeIncrease)} to vector store.`);
    } catch (err) {
      setUploadStatus(`${strings.uploadErrorPrefix} ${err instanceof Error ? err.message : 'Upload failed'}`);
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;

    setIsLoading(true);
    setError(null);
    
    try {
      const result = await askQuestion(question, models, includeContext);
      setResponses(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">{strings.pageTitle}</h1>
          <p className="mt-2 text-gray-600">{strings.pageSubtitle}</p>
        </div>

        {/* Question Form */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label htmlFor="question" className="block text-sm font-medium text-gray-900 mb-2">
                {strings.questionLabel}
              </label>
              <input
                type="text"
                id="question"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder={strings.questionPlaceholder}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 placeholder-gray-500"
                required
              />
              { suggestedQuestions.length > 0 && (
                <div className="mt-3 p-3 bg-gray-50 rounded-md border">
                  <div className="text-sm font-medium text-gray-900 mb-2">{strings.suggestedQuestionsLabel}</div>
                  <div className="flex flex-wrap gap-2">
                    {suggestedQuestions.map((sq, index) => (
                      <button
                        key={index}
                        type="button"
                        onClick={() => setQuestion(sq)}
                        className="px-3 py-1 text-sm bg-white border border-gray-300 text-gray-800 rounded-md hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 transition-colors duration-200"
                      >
                        {sq}
                      </button>
                    ))}
                  </div>
                </div>
              ) }
            </div>

            {/* File Upload Section - TEMPORARILY COMMENTED OUT
            <div className="mb-6 p-4 bg-gray-50 rounded-md border-2 border-dashed border-gray-300">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <label htmlFor="file-upload" className="block text-sm font-medium text-gray-700 mb-2">
                    {strings.uploadLabel}
                  </label>
                  <input
                    type="file"
                    id="file-upload"
                    accept=".txt"
                    onChange={handleFileChange}
                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                  />
                </div>
                <div className="ml-4 flex items-center">
                  <input
                    type="checkbox"
                    id="include-context"
                    checked={includeContext}
                    onChange={(e) => setIncludeContext(e.target.checked)}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label htmlFor="include-context" className="ml-2 text-sm font-medium text-gray-900">
                    Include Context
                  </label>
                </div>
              </div>
              
              {uploadedFile && (
                <div className="mb-3">
                  <div className="flex items-center justify-between p-3 bg-white rounded border">
                    <div className="flex items-center">
                      <span className="text-gray-600 text-sm">📄 {uploadedFile.name}</span>
                      <span className="text-gray-400 text-xs ml-2">
                        ({(uploadedFile.size / 1024).toFixed(1)} KB)
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleFileUpload}
                      disabled={isUploading}
                      className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isUploading ? strings.uploadingText : strings.uploadButton}
                    </button>
                  </div>
                </div>
              )}
              
              {uploadStatus && (
                <div className="text-sm p-2 rounded bg-white border">
                  {uploadStatus}
                </div>
              )}
              
              {vectorStoreInfo && (
                <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-md">
                  <div className="flex items-center mb-2">
                    <span className="text-blue-800 font-medium text-sm">📊 Vector Store Stats</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="bg-white p-2 rounded border">
                      <div className="text-gray-600 text-xs uppercase tracking-wide">Initial Size</div>
                      <div className="text-gray-900 font-semibold">{formatFileSize(vectorStoreInfo.init_size)}</div>
                    </div>
                    <div className="bg-white p-2 rounded border">
                      <div className="text-gray-600 text-xs uppercase tracking-wide">Current Size</div>
                      <div className="text-gray-900 font-semibold">{formatFileSize(vectorStoreInfo.updated_size)}</div>
                    </div>
                  </div>
                  <div className="mt-2 text-xs text-blue-700">
                    Added: {formatFileSize(vectorStoreInfo.updated_size - vectorStoreInfo.init_size)} 
                    ({((vectorStoreInfo.updated_size - vectorStoreInfo.init_size) / vectorStoreInfo.init_size * 100).toFixed(1)}% increase)
                  </div>
                </div>
              )}
            </div>
            */}

            {/* Model Selection */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label htmlFor="withContextModel" className="block text-sm font-medium text-gray-700 mb-2">
                  {strings.withContextModelLabel}
                </label>
                <select
                  id="withContextModel"
                  value={models.withContextModel}
                  onChange={(e) => setModels(prev => ({ ...prev, withContextModel: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  {AVAILABLE_MODELS.map((model) => (
                    <option key={model.id} value={model.id}>
                      {model.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="withoutContextModel" className="block text-sm font-medium text-gray-700 mb-2">
                  {strings.withoutContextModelLabel}
                </label>
                <select
                  id="withoutContextModel"
                  value={models.withoutContextModel}
                  onChange={(e) => setModels(prev => ({ ...prev, withoutContextModel: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  {AVAILABLE_MODELS.map((model) => (
                    <option key={model.id} value={model.id}>
                      {model.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <button
              type="submit"
              disabled={isLoading || !question.trim()}
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? strings.submitButtonLoading : strings.submitButton}
            </button>
          </form>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-6">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {/* Response Comparison */}
        {responses && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* With Context Response */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-blue-500 rounded-full mr-2"></div>
                  <h2 className="text-lg font-semibold text-gray-900">{strings.withContextHeader}</h2>
                </div>
                <span className="text-sm text-gray-500">
                  {AVAILABLE_MODELS.find(m => m.id === models.withContextModel)?.name}
                </span>
              </div>
              <div className="bg-gray-50 rounded-md p-4 min-h-[200px]">
                <p className="text-gray-800 whitespace-pre-wrap">{responses.withContext}</p>
              </div>
            </div>

            {/* Without Context Response */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
                  <h2 className="text-lg font-semibold text-gray-900">{strings.withoutContextHeader}</h2>
                </div>
                <span className="text-sm text-gray-500">
                  {AVAILABLE_MODELS.find(m => m.id === models.withoutContextModel)?.name}
                </span>
              </div>
              <div className="bg-gray-50 rounded-md p-4 min-h-[200px]">
                <p className="text-gray-800 whitespace-pre-wrap">{responses.withoutContext}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
