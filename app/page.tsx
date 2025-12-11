'use client';

import { useState } from 'react';

export default function Home() {
  const [question, setQuestion] = useState('');
  const [response1, setResponse1] = useState('');
  const [response2, setResponse2] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: Implement logic to get responses based on the question
    setResponse1(`Response 1 for: "${question}"`);
    setResponse2(`Response 2 for: "${question}"`);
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
            <button
              type="submit"
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition duration-200"
            >
              Get Responses
            </button>
          </form>
        </div>

        {/* Response Comparison */}
        {(response1 || response2) && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Response 1 */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center mb-4">
                <div className="w-3 h-3 bg-blue-500 rounded-full mr-2"></div>
                <h2 className="text-lg font-semibold text-gray-900">Response A</h2>
              </div>
              <div className="bg-gray-50 rounded-md p-4 min-h-[200px]">
                <p className="text-gray-800 whitespace-pre-wrap">{response1}</p>
              </div>
            </div>

            {/* Response 2 */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center mb-4">
                <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
                <h2 className="text-lg font-semibold text-gray-900">Response B</h2>
              </div>
              <div className="bg-gray-50 rounded-md p-4 min-h-[200px]">
                <p className="text-gray-800 whitespace-pre-wrap">{response2}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
