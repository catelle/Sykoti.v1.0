"use client"
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { fetchCurrentUserData } from "@/app/action/firebaseClient";
import { auth, db } from "@/lib/firebaseSetup";
import { useAuthState } from "react-firebase-hooks/auth";
import { collection, getDocs, doc, updateDoc, addDoc, deleteDoc, query, where } from 'firebase/firestore';
import ChildModuleToggle from '@/components/ChildModuleToggle';

interface Module {
  id: string;
  title: string;
  theme: string;
  content: string;
  questions: Question[];
  isActive: boolean;
  presentation?: string;
}

interface Question {
  question: string;
  options: string[];
  correct: number;
}

interface UserProgress {
  userId: string;
  moduleId: string;
  score: number;
  completed: boolean;
  attempts: number;
}

export default function TutorPage() {
  const [role, setRole] = useState("");
  const [user, loading, error] = useAuthState(auth);
  const [modules, setModules] = useState<Module[]>([]);
  const [userModules, setUserModules] = useState<Module[]>([]);
  const [selectedModule, setSelectedModule] = useState<Module | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [score, setScore] = useState(0);
  const [showPresentation, setShowPresentation] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [presentationStep, setPresentationStep] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [viewingModule, setViewingModule] = useState<Module | null>(null);
  const [linkedChildren, setLinkedChildren] = useState<any[]>([]);
  const [challenges, setChallenges] = useState<any[]>([]);
  const [canAssignModules, setCanAssignModules] = useState(true);

  useEffect(() => {
    const getUserData = async () => {
      if (loading) return;
      if (user) {
        const data = await fetchCurrentUserData(user.uid);
        if (data) {
          setRole(data.role);
        }
      }
    };
    getUserData();
  }, [user, loading]);

  useEffect(() => {
    loadModules();
    if (role === 'parent' && user) {
      loadLinkedChildren();
    }
    if (user) {
      loadChallenges();
    }
  }, [role, user]);

  const loadModules = async () => {
    try {
      const modulesSnapshot = await getDocs(collection(db, 'tutorModules'));
      const modulesList = modulesSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Module[];

      if (role === 'admin' || role === 'Sadmin') {
        setModules(modulesList);
      } else if (role === 'parent') {
        setModules(modulesList);
      } else {
        setUserModules(modulesList.filter(module => module.isActive));
      }
    } catch (error) {
      console.error('Error loading modules:', error);
    }
  };

  const toggleModuleActive = async (moduleId: string, isActive: boolean) => {
    try {
      await updateDoc(doc(db, 'tutorModules', moduleId), {
        isActive: !isActive
      });
      loadModules();
    } catch (error) {
      console.error('Error updating module:', error);
    }
  };

  const seedModules = async () => {
    setSeeding(true);
    try {
      const res = await fetch('/api/seed-modules', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        alert('Modules chargés avec succès !');
        loadModules();
      } else {
        alert('Erreur lors du chargement des modules');
      }
    } catch (error) {
      alert('Erreur lors du chargement des modules');
    } finally {
      setSeeding(false);
    }
  };

  const startQuiz = (module: Module) => {
    setSelectedModule(module);
    setCurrentQuestion(0);
    setAnswers([]);
    setShowResults(false);
    setShowPresentation(false);
  };

  const handleAnswer = (answerIndex: number) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestion] = answerIndex;
    setAnswers(newAnswers);

    if (currentQuestion < selectedModule!.questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      calculateScore(newAnswers);
    }
  };

  const calculateScore = async (userAnswers: number[]) => {
    const correct = userAnswers.reduce((acc, answer, index) => {
      return acc + (answer === selectedModule!.questions[index].correct ? 1 : 0);
    }, 0);
    
    const finalScore = Math.round((correct / selectedModule!.questions.length) * 100);
    setScore(finalScore);
    setShowResults(true);

    // Save progress
    if (user) {
      await addDoc(collection(db, 'userProgress'), {
        userId: user.uid,
        moduleId: selectedModule!.id,
        score: finalScore,
        completed: finalScore >= 70,
        timestamp: new Date(),
        attempts: 1
      });
      
      // Check for challenge creation (score > 80%)
      if (finalScore > 80) {
        if (role === 'user') {
          // Child can challenge parent
          const parentQuery = query(
            collection(db, 'parentChild'),
            where('childId', '==', user.uid)
          );
          const parentSnapshot = await getDocs(parentQuery);
          if (!parentSnapshot.empty) {
            const parentId = parentSnapshot.docs[0].data().parentId;
            await createChallenge(selectedModule!.id, user.uid, parentId, finalScore);
          }
        } else if (role === 'parent') {
          // Parent can challenge children
          const childrenQuery = query(
            collection(db, 'parentChild'),
            where('parentId', '==', user.uid)
          );
          const childrenSnapshot = await getDocs(childrenQuery);
          for (const childDoc of childrenSnapshot.docs) {
            const childId = childDoc.data().childId;
            await createChallenge(selectedModule!.id, user.uid, childId, finalScore);
          }
        }
      }
    }
  };

  const showTeachMe = () => {
    setShowPresentation(true);
    setShowResults(false);
    setPresentationStep(0);
    setIsAnimating(true);
  };

  const finishPresentation = () => {
    setShowPresentation(false);
    setCurrentQuestion(0);
    setAnswers([]);
    setPresentationStep(0);
    setIsAnimating(false);
    setViewingModule(null);
    setSelectedModule(null);
  };

  const loadLinkedChildren = async () => {
    if (!user) return;
    try {
      const parentChildQuery = query(
        collection(db, 'parentChild'),
        where('parentId', '==', user.uid)
      );
      const parentChildSnapshot = await getDocs(parentChildQuery);
      const childIds = parentChildSnapshot.docs.map(doc => doc.data().childId);
      
      const childrenData = [];
      for (const childId of childIds) {
        const childQuery = query(
          collection(db, 'usersCollection'),
          where('__name__', '==', childId)
        );
        const childSnapshot = await getDocs(childQuery);
        if (!childSnapshot.empty) {
          const childData = childSnapshot.docs[0].data();
          childrenData.push({
            id: childId,
            name: childData.pseudo,
            email: childData.email
          });
        }
      }
      setLinkedChildren(childrenData);
    } catch (error) {
      console.error('Error loading children:', error);
    }
  };

  const toggleModuleForChild = async (moduleId: string, childId: string, isActive: boolean) => {
    if (!canAssignModules) {
      alert('Vous avez des challenges en attente. Relevez-les avant d\'assigner de nouveaux modules.');
      return;
    }
    
    try {
      const assignmentQuery = query(
        collection(db, 'moduleAssignments'),
        where('moduleId', '==', moduleId),
        where('childId', '==', childId)
      );
      const assignmentSnapshot = await getDocs(assignmentQuery);
      
      if (isActive && !assignmentSnapshot.empty) {
        // Remove assignment
        await deleteDoc(assignmentSnapshot.docs[0].ref);
      } else if (!isActive && assignmentSnapshot.empty) {
        // Add assignment
        await addDoc(collection(db, 'moduleAssignments'), {
          moduleId,
          childId,
          parentId: user?.uid,
          assignedAt: new Date(),
          isActive: true
        });
      }
      
      loadModules();
    } catch (error) {
      console.error('Error toggling module assignment:', error);
    }
  };

  const isModuleAssignedToChild = async (moduleId: string, childId: string) => {
    try {
      const assignmentQuery = query(
        collection(db, 'moduleAssignments'),
        where('moduleId', '==', moduleId),
        where('childId', '==', childId)
      );
      const assignmentSnapshot = await getDocs(assignmentQuery);
      return !assignmentSnapshot.empty;
    } catch (error) {
      return false;
    }
  };

  const viewModuleContent = (module: Module) => {
    setSelectedModule(module);
    setViewingModule(null);
    setCurrentQuestion(0);
    setAnswers([]);
    setShowResults(false);
    setShowPresentation(false);
  };

  const createChallenge = async (moduleId: string, challengerId: string, targetId: string, challengerScore: number) => {
    try {
      await addDoc(collection(db, 'challenges'), {
        moduleId,
        challengerId,
        targetId,
        challengerScore,
        targetScore: null,
        status: 'pending',
        createdAt: new Date()
      });
      loadChallenges();
    } catch (error) {
      console.error('Error creating challenge:', error);
    }
  };

  const loadChallenges = async () => {
    if (!user) return;
    try {
      const challengesQuery = query(
        collection(db, 'challenges'),
        where('targetId', '==', user.uid)
      );
      const challengesSnapshot = await getDocs(challengesQuery);
      const challengesList = challengesSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setChallenges(challengesList);
      
      // Check if parent can assign modules
      if (role === 'parent') {
        const pendingChallenges = challengesList.filter(c => c.status === 'pending');
        setCanAssignModules(pendingChallenges.length === 0);
      }
    } catch (error) {
      console.error('Error loading challenges:', error);
    }
  };

  const nextPresentationStep = () => {
    const content = selectedModule?.content || '';
    const sections = content.split('\n\n').filter(section => section.trim() !== '');
    if (presentationStep < sections.length - 1) {
      setIsAnimating(true);
      setTimeout(() => {
        setPresentationStep(presentationStep + 1);
        setIsAnimating(false);
      }, 300);
    }
  };

  const prevPresentationStep = () => {
    if (presentationStep > 0) {
      setIsAnimating(true);
      setTimeout(() => {
        setPresentationStep(presentationStep - 1);
        setIsAnimating(false);
      }, 300);
    }
  };

  // Group modules by theme for admin view
  const groupedModules = modules.reduce((acc, module) => {
    if (!acc[module.theme]) {
      acc[module.theme] = [];
    }
    acc[module.theme].push(module);
    return acc;
  }, {} as Record<string, Module[]>);

  if (role === 'admin' || role === 'Sadmin' || role === 'parent') {
    return (
      <div className="p-6 bg-gradient-to-br from-rose-50 via-pink-50 to-gray-50 min-h-screen">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-r from-rose-600 to-pink-500 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-lg">📚</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Gestion des Modules Tuteur</h1>
          </div>
          {(role === 'admin' || role === 'Sadmin') && (
            <Button
              onClick={seedModules}
              disabled={seeding}
              className="bg-gradient-to-r from-rose-600 to-pink-500 hover:from-rose-700 hover:to-pink-600 text-white px-4 py-2 rounded-lg text-sm sm:text-base w-full sm:w-auto shadow-lg"
            >
              {seeding ? 'Chargement...' : '🌱 Charger les Modules'}
            </Button>
          )}
        </div>
        
        {Object.entries(groupedModules).map(([theme, themeModules]) => (
          <div key={theme} className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 bg-gradient-to-r from-rose-500 to-pink-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold">🌍</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-semibold text-rose-700">{theme}</h2>
            </div>
            <div className="grid gap-3 sm:gap-4">
              {themeModules.map((module) => (
                <div key={module.id} className="bg-white p-3 sm:p-4 rounded-lg shadow-lg border-l-4 border-rose-500 hover:shadow-xl transition-shadow duration-200">
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3">
                    <div className="flex-1">
                      <h3 className="text-base sm:text-lg font-semibold">{module.title}</h3>
                      <p className="text-gray-600 mt-2 text-sm sm:text-base">{module.content.substring(0, 100)}...</p>
                      <p className="text-xs sm:text-sm text-gray-500 mt-2">
                        {module.questions.length} questions
                      </p>
                    </div>
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
                      <span className={`px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm ${
                        module.isActive 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {module.isActive ? 'Actif' : 'Inactif'}
                      </span>
                      {(role === 'admin' || role === 'Sadmin') && (
                        <Button
                          onClick={() => toggleModuleActive(module.id, module.isActive)}
                          className={`${
                            module.isActive 
                              ? 'bg-red-500 hover:bg-red-600' 
                              : 'bg-green-500 hover:bg-green-600'
                          } text-white text-xs sm:text-sm px-3 py-1 w-full sm:w-auto`}
                        >
                          {module.isActive ? 'Désactiver' : 'Activer'}
                        </Button>
                      )}
                      {role === 'parent' && (
                        <div className="flex flex-col gap-2">
                          <Button
                            onClick={() => viewModuleContent(module)}
                            className="bg-blue-500 hover:bg-blue-600 text-white text-xs sm:text-sm px-3 py-1"
                          >
                            🎯 Faire le quiz
                          </Button>
                          <div className="text-xs text-gray-600">
                            Enfants: {linkedChildren.length}
                          </div>
                          {!canAssignModules && (
                            <div className="text-xs text-red-600 font-semibold">
                              ⚠️ Challenges en attente
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {/* Child assignment section for parents */}
                  {role === 'parent' && linkedChildren.length > 0 && (
                    <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                      <h4 className="text-sm font-semibold mb-2 text-gray-700">
                        Assigner aux enfants:
                        {!canAssignModules && (
                          <span className="ml-2 text-red-600 text-xs">(Bloqué - Challenges en attente)</span>
                        )}
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {linkedChildren.map((child) => (
                          <ChildModuleToggle
                            key={child.id}
                            child={child}
                            module={module}
                            onToggle={toggleModuleForChild}
                            disabled={!canAssignModules}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
        

      </div>
    );
  }

  // User view - Animated Presentation
  if (showPresentation && (selectedModule || viewingModule)) {
    const currentModule = selectedModule || viewingModule;
    const sections = currentModule.content.split('\n\n').filter(section => section.trim() !== '');
    const currentSection = sections[presentationStep] || '';
    const progress = ((presentationStep + 1) / sections.length) * 100;
    
    return (
      <div className="p-3 sm:p-6 max-w-4xl mx-auto bg-gradient-to-br from-rose-50 via-pink-50 to-gray-50 min-h-screen">
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden border border-rose-200">
          {/* Header with progress */}
          <div className="bg-gradient-to-r from-rose-600 to-pink-500 text-white p-4 sm:p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center animate-pulse">
                <span className="text-2xl">🎓</span>
              </div>
              <div>
                <h2 className="text-xl sm:text-2xl font-bold">{currentModule.title}</h2>
                <p className="text-white/80 text-sm">{viewingModule ? 'Aperçu du Contenu' : 'Mode Apprentissage Interactif'}</p>
              </div>
            </div>
            
            {/* Progress bar */}
            <div className="w-full bg-white/20 rounded-full h-2 mb-2">
              <div 
                className="bg-white h-2 rounded-full transition-all duration-500 ease-out"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
            <p className="text-white/80 text-sm">
              Étape {presentationStep + 1} sur {sections.length}
            </p>
          </div>

          {/* Content with animations */}
          <div className="p-6 sm:p-8">
            <div className={`transition-all duration-500 transform ${
              isAnimating ? 'opacity-0 translate-y-4' : 'opacity-100 translate-y-0'
            }`}>
              <div className="bg-gradient-to-r from-rose-100 to-pink-100 p-6 rounded-xl border-l-4 border-rose-500 mb-6">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-gradient-to-r from-rose-600 to-pink-500 rounded-full flex items-center justify-center flex-shrink-0 animate-bounce">
                    <span className="text-white font-bold">💡</span>
                  </div>
                  <div className="text-gray-800 text-sm sm:text-base leading-relaxed">
                    {currentSection.split('\n').map((line, index) => (
                      <p key={index} className={`mb-2 animate-fade-in-up`} style={{ animationDelay: `${index * 0.1}s` }}>
                        {line}
                      </p>
                    ))}
                  </div>
                </div>
              </div>
              
              {/* Fun facts or tips */}
              {presentationStep === 0 && (
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200 animate-slide-in-right">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-lg">🌟</span>
                    <span className="font-semibold text-blue-800">Le savais-tu ?</span>
                  </div>
                  <p className="text-blue-700 text-sm">Cette leçon va t'aider à mieux comprendre et retenir les informations importantes !</p>
                </div>
              )}
            </div>

            {/* Navigation */}
            <div className="flex justify-between items-center mt-8">
              <Button
                onClick={prevPresentationStep}
                disabled={presentationStep === 0}
                className="bg-gray-200 text-gray-700 hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                ← Précédent
              </Button>
              
              <div className="flex gap-2">
                {sections.map((_, index) => (
                  <div
                    key={index}
                    className={`w-3 h-3 rounded-full transition-all duration-300 ${
                      index === presentationStep 
                        ? 'bg-rose-500 scale-125' 
                        : index < presentationStep 
                        ? 'bg-green-500' 
                        : 'bg-gray-300'
                    }`}
                  />
                ))}
              </div>

              {presentationStep < sections.length - 1 ? (
                <Button
                  onClick={nextPresentationStep}
                  className="bg-gradient-to-r from-rose-600 to-pink-500 hover:from-rose-700 hover:to-pink-600 text-white shadow-lg transform hover:scale-105 transition-all duration-200"
                >
                  Suivant →
                </Button>
              ) : (
                <Button
                  onClick={finishPresentation}
                  className="bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white shadow-lg transform hover:scale-105 transition-all duration-200 animate-pulse"
                >
                  {viewingModule ? '← Retour aux modules' : '🚀 Reprendre le Quiz'}
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (selectedModule && !showResults) {
    const question = selectedModule.questions[currentQuestion];
    return (
      <div className="p-3 sm:p-6 max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-4 sm:p-6">
          <div className="mb-4">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 mb-2">
              <span className="text-xs sm:text-sm text-gray-500">
                Question {currentQuestion + 1} sur {selectedModule.questions.length}
              </span>
              <span className="text-xs sm:text-sm font-semibold text-rose-600 truncate">
                {selectedModule.title}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-rose-600 to-pink-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${((currentQuestion + 1) / selectedModule.questions.length) * 100}%` }}
              ></div>
            </div>
          </div>
          
          <h2 className="text-lg sm:text-xl font-semibold mb-4 sm:mb-6">{question.question}</h2>
          
          <div className="space-y-2 sm:space-y-3">
            {question.options.map((option, index) => (
              <Button
                key={index}
                onClick={() => handleAnswer(index)}
                className="w-full text-left p-3 sm:p-4 border border-gray-200 hover:border-rose-300 hover:bg-rose-50 bg-white text-gray-800 text-sm sm:text-base transition-colors duration-200"
                variant="outline"
              >
                {option}
              </Button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (showResults && selectedModule) {
    return (
      <div className="p-3 sm:p-6 max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-4 sm:p-8 text-center">
          <div className={`text-4xl sm:text-6xl font-bold mb-4 ${score >= 70 ? 'text-green-500' : 'text-red-500'}`}>
            {score}%
          </div>
          <h2 className="text-xl sm:text-2xl font-semibold mb-4">
            {score >= 70 ? 'Félicitations!' : 'Continuez vos efforts!'}
          </h2>
          <p className="text-gray-600 mb-6 text-sm sm:text-base">
            Vous avez obtenu {score}% au module "{selectedModule.title}"
          </p>
          
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
            <Button
              onClick={showTeachMe}
              className="bg-blue-500 hover:bg-blue-600 text-white text-sm sm:text-base"
            >
              Enseigne-moi
            </Button>
            <Button
              onClick={() => startQuiz(selectedModule)}
              className="bg-gradient-to-r from-rose-600 to-pink-500 hover:from-rose-700 hover:to-pink-600 text-white text-sm sm:text-base shadow-lg"
            >
              🔄 Recommencer
            </Button>
            <Button
              onClick={() => setSelectedModule(null)}
              variant="outline"
              className="text-sm sm:text-base"
            >
              Retour aux modules
            </Button>
          </div>
          
          {/* Challenge notification */}
          {score > 80 && (
            <div className="mt-6 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-2xl">🏆</span>
                <h3 className="font-semibold text-yellow-800">Excellent score !</h3>
              </div>
              <p className="text-yellow-700 text-sm">
                {role === 'user' 
                  ? 'Vous avez défié votre parent ! Il doit maintenant obtenir au moins le même score.' 
                  : 'Vous avez défié vos enfants ! Ils doivent maintenant relever le défi.'}
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="p-3 sm:p-6 bg-gradient-to-br from-rose-50 via-pink-50 to-gray-50 min-h-screen">
      <div className="flex items-center gap-3 mb-4 sm:mb-6">
        <div className="w-12 h-12 bg-gradient-to-r from-rose-600 to-pink-500 rounded-full flex items-center justify-center">
          <span className="text-white font-bold text-xl">🎓</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Modules de Formation</h1>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {userModules.map((module) => (
          <div key={module.id} className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300 border border-rose-100">
            <div className="bg-gradient-to-r from-rose-600 to-pink-500 p-3 sm:p-4">
              <div className="flex items-center gap-2">
                <span className="text-lg">🌍</span>
                <h3 className="text-white font-semibold text-sm sm:text-base">{module.theme}</h3>
              </div>
            </div>
            <div className="p-3 sm:p-4">
              <h4 className="text-base sm:text-lg font-semibold mb-2">{module.title}</h4>
              <p className="text-gray-600 text-xs sm:text-sm mb-3 sm:mb-4">
                {module.content.substring(0, 80)}...
              </p>
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
                <span className="text-xs sm:text-sm text-gray-500">
                  {module.questions.length} questions
                </span>
                <Button
                  onClick={() => startQuiz(module)}
                  className="bg-gradient-to-r from-rose-600 to-pink-500 hover:from-rose-700 hover:to-pink-600 text-white text-sm w-full sm:w-auto shadow-lg transition-all duration-200 transform hover:scale-105"
                >
                  🚀 Commencer
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}