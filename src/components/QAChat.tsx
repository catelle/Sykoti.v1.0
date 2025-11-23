"use client"
import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';

interface QAResponse {
  success: boolean;
  question: string;
  answer: string;
  sources: string[];
  error?: string;
}

export default function QAChat() {
  const [question, setQuestion] = useState('');
  const [response, setResponse] = useState<QAResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;

    setLoading(true);
    try {
      const res = await fetch('/api/ask-question', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ question }),
      });

      const data = await res.json();
      setResponse(data);
    } catch (error) {
      setResponse({
        success: false,
        question,
        answer: '',
        sources: [],
        error: 'Failed to get answer'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-4">
      <h2 className="text-2xl font-bold mb-4">Ask a Question</h2>
      
      <form onSubmit={handleSubmit} className="mb-6">
        <div className="flex gap-2">
          <Input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask your question..."
            className="flex-1"
            disabled={loading}
          />
          <Button type="submit" disabled={loading || !question.trim()}>
            {loading ? 'Asking...' : 'Ask'}
          </Button>
        </div>
      </form>

      {response && (
        <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
          <h3 className="font-semibold mb-2">Question:</h3>
          <p className="mb-4 text-gray-700 dark:text-gray-300">{response.question}</p>
          
          {response.success ? (
            <>
              <h3 className="font-semibold mb-2">Answer:</h3>
              <p className="mb-4 text-gray-700 dark:text-gray-300">{response.answer}</p>
              
              {response.sources.length > 0 && (
                <>
                  <h3 className="font-semibold mb-2">Sources:</h3>
                  <ul className="list-disc list-inside">
                    {response.sources.map((source, index) => (
                      <li key={index} className="text-blue-600 dark:text-blue-400">
                        <a href={source} target="_blank" rel="noopener noreferrer">
                          {source}
                        </a>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </>
          ) : (
            <div className="text-red-600 dark:text-red-400">
              Error: {response.error}
            </div>
          )}
        </div>
      )}
    </div>
  );
}