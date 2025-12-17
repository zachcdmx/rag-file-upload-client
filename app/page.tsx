'use client';

import { useEffect, useState } from 'react';
import { askQuestion, type ComparisonResponse, type ModelSelection, AVAILABLE_MODELS, fetchSuggestedQuestions } from '../lib/api';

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

  useEffect(() => {
    // Fetch suggested questions from a API endpoint
    const loadSuggestedQuestions = async () => {
      try {
        const questions = await fetchSuggestedQuestions();
        if(questions){
          setSuggestedQuestions(questions || []);
        }
      } catch (error) {
        console.error('Failed to fetch suggested questions:', error);
      }
    };

    loadSuggestedQuestions();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;

    setIsLoading(true);
    setError(null);
    
    try {
      const result = await askQuestion(question, models);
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
          <h1 className="text-3xl font-bold text-gray-900">Response Comparison Tool</h1>
          <p className="mt-2 text-gray-600">Ask a question and compare two different responses</p>
        </div>

        {/* Question Form */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label htmlFor="question" className="block text-sm font-medium text-gray-700 mb-2">
                Your Question
              </label>
              { suggestedQuestions.length > 0 && (
                <div className="mb-2">
                  <span className="text-sm text-gray-500">Suggested: </span>
                  {suggestedQuestions.map((sq, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => setQuestion(sq)}
                      className="text-blue-600 hover:underline mr-2 text-sm"
                    >
                      {sq}
                    </button>
                  ))}
                </div>
              ) }
              <input
                type="text"
                id="question"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Enter your question here..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>

            {/* Model Selection */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label htmlFor="withContextModel" className="block text-sm font-medium text-gray-700 mb-2">
                  Model for With Context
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
                  Model for Without Context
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
              {isLoading ? 'Getting Responses...' : 'Get Responses'}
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
                  <h2 className="text-lg font-semibold text-gray-900">With Context</h2>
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
                  <h2 className="text-lg font-semibold text-gray-900">Without Context</h2>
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
