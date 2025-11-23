"use client"
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { fetchCurrentUserData } from "@/app/action/firebaseClient";
import { auth } from "@/lib/firebaseSetup";
import { useAuthState } from "react-firebase-hooks/auth";

interface QAResponse {
  success: boolean;
  question: string;
  answer: string;
  sources: string[];
  error?: string;
}

export default function AIPage() {
  const [question, setQuestion] = useState('');
  const [response, setResponse] = useState<QAResponse | null>(null);
  const [questionLoading, setQuestionLoading] = useState(false);
  const [populating, setPopulating] = useState(false);
  const [role, setRole] = useState("");
  const [user, loading, error] = useAuthState(auth);

  useEffect(() => {
    const getUserData = async () => {
      if (loading) return;
      if (error) {
        console.error("Error in auth state:", error);
        setRole("invite");
        return;
      }
      if (user) {
        const data = await fetchCurrentUserData(user.uid);
        if (data) {
          setRole(data.role);
        } else {
          setRole("invite");
        }
      } else {
        setRole("invite");
      }
    };
    getUserData();
  }, [user, loading, error]);

  const handlePopulateWebsites = async () => {
    setPopulating(true);
    try {
      const res = await fetch('/api/populate-websites', {
        method: 'POST',
      });
      const data = await res.json();
      alert(`Populated ${data.results?.filter((r: any) => r.status === 'processed').length || 0} websites`);
    } catch (error) {
      alert('Failed to populate websites');
    } finally {
      setPopulating(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;

    setQuestionLoading(true);
    try {
      const res = await fetch('/api/ask-question-hybrid', {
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
      setQuestionLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-white to-gray-50 dark:from-gray-900 dark:via-gray-800 dark:to-black">
      <div className="max-w-6xl mx-auto p-6">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-rose-600 to-pink-500 rounded-full mb-4">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-rose-600 to-pink-500 bg-clip-text text-transparent mb-2">
            Assistant IA Sécurité
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Votre expert en cybersécurité alimenté par l'IA. Posez vos questions sur la sécurité en ligne et obtenez des réponses personnalisées.
          </p>
        </div>

        {/* Setup Section - Only for Admins */}
        {(role === "admin" || role === "Sadmin") && (
          <div className="mb-8 p-6 bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm rounded-2xl border border-rose-100 dark:border-gray-700 shadow-lg">
            <div className="flex items-center mb-4">
              <div className="w-8 h-8 bg-gradient-to-r from-rose-500 to-pink-500 rounded-lg flex items-center justify-center mr-3">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <h2 className="text-xl font-semibold text-gray-800 dark:text-white">Configuration Admin</h2>
            </div>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              Initialisez la base de données avec les sites web de sécurité en ligne
            </p>
            <div className="flex flex-wrap gap-3">
              <Button 
                onClick={handlePopulateWebsites} 
                disabled={populating}
                className="bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-700 hover:to-rose-800 text-white px-6 py-2 rounded-xl shadow-lg transition-all duration-200 transform hover:scale-105"
              >
                {populating ? 'Chargement...' : 'Charger les Sites de Sécurité'}
              </Button>
              <Button 
                onClick={async () => {
                  setPopulating(true);
                  try {
                    const res = await fetch('/api/manual-populate', { method: 'POST' });
                    const data = await res.json();
                    alert(`Chargement manuel: ${data.results?.filter((r: any) => r.status === 'added').length || 0} ajoutés`);
                  } catch (error) {
                    alert('Échec du chargement manuel');
                  } finally {
                    setPopulating(false);
                  }
                }}
                disabled={populating}
                className="bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 text-white px-6 py-2 rounded-xl shadow-lg transition-all duration-200 transform hover:scale-105"
              >
                Chargement Manuel
              </Button>
            </div>
          </div>
        )}

        {/* Question Form */}
        <div className="mb-8 p-6 bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm rounded-2xl border border-rose-100 dark:border-gray-700 shadow-lg">
          <form onSubmit={handleSubmit}>
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-rose-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <Input
                  type="text"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Posez votre question sur la cybersécurité, les arnaques, la protection en ligne..."
                  className="pl-10 h-12 border-rose-200 focus:border-rose-500 focus:ring-rose-500 rounded-xl"
                  disabled={questionLoading}
                />
              </div>
              <Button 
                type="submit" 
                disabled={questionLoading || !question.trim()}
                className="bg-gradient-to-r from-rose-600 to-pink-500 hover:from-rose-700 hover:to-pink-600 text-white px-8 py-3 h-12 rounded-xl shadow-lg transition-all duration-200 transform hover:scale-105"
              >
                {questionLoading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Analyse...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                    </svg>
                    Demander
                  </div>
                )}
              </Button>
            </div>
          </form>
        </div>

        {/* Sample Questions */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
            <div className="w-6 h-6 bg-gradient-to-r from-rose-500 to-pink-500 rounded-lg flex items-center justify-center">
              <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            Essayez ces questions :
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {[
              "Comment se protéger contre le phishing ?",
              "Quelles sont les arnaques en ligne courantes ?",
              "Comment créer des mots de passe forts ?",
              "Qu'est-ce que l'authentification à deux facteurs ?",
              "Comment sécuriser mes comptes réseaux sociaux ?",
              "Que faire si je suis victime de cybercrime ?"
            ].map((q) => (
              <Button
                key={q}
                variant="outline"
                onClick={() => setQuestion(q)}
                disabled={questionLoading}
                className="p-4 h-auto text-left border-rose-200 hover:border-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-xl transition-all duration-200 transform hover:scale-105"
              >
                <div className="flex items-start gap-2">
                  <div className="w-2 h-2 bg-gradient-to-r from-rose-500 to-pink-500 rounded-full mt-2 flex-shrink-0"></div>
                  <span className="text-sm">{q}</span>
                </div>
              </Button>
            ))}
          </div>
        </div>

        {/* Response */}
        {response && (
          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl border border-rose-100 dark:border-gray-700 shadow-xl overflow-hidden">
            {response.success ? (
              <>
                <div className="bg-gradient-to-r from-rose-600 to-pink-500 p-6">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                      <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-white mb-1">Votre Question :</h3>
                      <p className="text-white/90 text-sm">{response.question}</p>
                    </div>
                  </div>
                </div>

                <div className="p-6">
                  <div className="flex items-start gap-3 mb-4">
                    <div className="w-8 h-8 bg-gradient-to-r from-rose-500 to-pink-500 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                      <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                      </svg>
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-3">Réponse de l'Expert IA :</h3>
                      <div className="prose prose-rose max-w-none text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
                        {response.answer}
                      </div>
                    </div>
                  </div>
                  
                  {response.sources && response.sources.length > 0 && (
                    <div className="mt-6 pt-6 border-t border-rose-100 dark:border-gray-700">
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 bg-gradient-to-r from-rose-500 to-pink-500 rounded-lg flex items-center justify-center flex-shrink-0">
                          <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                          </svg>
                        </div>
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-3">Sources pour Approfondir :</h3>
                          <div className="grid gap-2">
                            {response.sources.map((source, index) => (
                              <a 
                                key={index}
                                href={source} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="flex items-center gap-3 p-3 bg-rose-50 dark:bg-rose-900/20 rounded-xl hover:bg-rose-100 dark:hover:bg-rose-900/30 transition-all duration-200 group"
                              >
                                <div className="w-2 h-2 bg-gradient-to-r from-rose-500 to-pink-500 rounded-full"></div>
                                <span className="text-rose-700 dark:text-rose-300 group-hover:text-rose-800 dark:group-hover:text-rose-200 text-sm">
                                  {source}
                                </span>
                                <svg className="w-4 h-4 text-rose-400 group-hover:text-rose-600 ml-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                </svg>
                              </a>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="p-6">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-red-500 rounded-lg flex items-center justify-center flex-shrink-0">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-red-600 dark:text-red-400 mb-2">Erreur :</h3>
                    <p className="text-red-600 dark:text-red-400">{response.error}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}