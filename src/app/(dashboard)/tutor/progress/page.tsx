"use client"
import { useState, useEffect } from 'react';
import { fetchCurrentUserData } from "@/app/action/firebaseClient";
import { auth, db } from "@/lib/firebaseSetup";
import { useAuthState } from "react-firebase-hooks/auth";
import { collection, getDocs, query, orderBy } from 'firebase/firestore';

interface UserProgress {
  id: string;
  userId: string;
  moduleId: string;
  score: number;
  completed: boolean;
  timestamp: any;
  attempts: number;
  userName?: string;
  moduleTitle?: string;
}

export default function ProgressPage() {
  const [role, setRole] = useState("");
  const [user, loading, error] = useAuthState(auth);
  const [progress, setProgress] = useState<UserProgress[]>([]);
  const [modules, setModules] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);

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
    if (role === 'admin' || role === 'Sadmin' || role === 'parent') {
      loadProgressData();
    }
  }, [role]);

  const loadProgressData = async () => {
    try {
      let progressList: UserProgress[] = [];
      
      if (role === 'parent' && user) {
        // Load linked children first
        const parentChildQuery = query(
          collection(db, 'parentChild'),
          where('parentId', '==', user.uid)
        );
        const parentChildSnapshot = await getDocs(parentChildQuery);
        const childrenIds = parentChildSnapshot.docs.map(doc => doc.data().childId);
        
        if (childrenIds.length > 0) {
          // Load progress only for parent's children
          const progressSnapshot = await getDocs(
            query(collection(db, 'userProgress'), orderBy('timestamp', 'desc'))
          );
          progressList = progressSnapshot.docs
            .map(doc => ({ id: doc.id, ...doc.data() }) as UserProgress)
            .filter(progress => childrenIds.includes(progress.userId));
        }
      } else {
        // Load all progress for admin/Sadmin
        const progressSnapshot = await getDocs(
          query(collection(db, 'userProgress'), orderBy('timestamp', 'desc'))
        );
        progressList = progressSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as UserProgress[];
      }

      // Load modules
      const modulesSnapshot = await getDocs(collection(db, 'tutorModules'));
      const modulesList = modulesSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      // Load users (children for parents, all users for admin)
      let usersList: any[] = [];
      if (role === 'parent' && user) {
        const parentChildQuery = query(
          collection(db, 'parentChild'),
          where('parentId', '==', user.uid)
        );
        const parentChildSnapshot = await getDocs(parentChildQuery);
        const childrenIds = parentChildSnapshot.docs.map(doc => doc.data().childId);
        
        usersList = [];
        for (const childId of childrenIds) {
          const childQuery = query(
            collection(db, 'usersCollection'),
            where('__name__', '==', childId)
          );
          const childSnapshot = await getDocs(childQuery);
          if (!childSnapshot.empty) {
            const childData = childSnapshot.docs[0].data();
            usersList.push({
              id: childId,
              pseudo: childData.pseudo,
              ...childData
            });
          }
        }
      } else {
        const usersSnapshot = await getDocs(collection(db, 'users'));
        usersList = usersSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
      }

      // Combine data
      const enrichedProgress = progressList.map(p => ({
        ...p,
        userName: usersList.find(u => u.id === p.userId)?.pseudo || 'Utilisateur inconnu',
        moduleTitle: modulesList.find(m => m.id === p.moduleId)?.title || 'Module inconnu'
      }));

      setProgress(enrichedProgress);
      setModules(modulesList);
      setUsers(usersList);
    } catch (error) {
      console.error('Error loading progress data:', error);
    }
  };

  const getCompletionStats = () => {
    const totalAttempts = progress.length;
    const completedAttempts = progress.filter(p => p.completed).length;
    const averageScore = progress.reduce((acc, p) => acc + p.score, 0) / totalAttempts || 0;
    
    return {
      totalAttempts,
      completedAttempts,
      completionRate: totalAttempts > 0 ? (completedAttempts / totalAttempts * 100) : 0,
      averageScore: Math.round(averageScore)
    };
  };

  const stats = getCompletionStats();

  if (role !== 'admin' && role !== 'Sadmin' && role !== 'parent') {
    return (
      <div className="p-6">
        <div className="text-center text-gray-500">
          Accès non autorisé
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Suivi des Progrès</h1>
      
      {/* Statistics Cards */}
      <div className="grid md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="text-2xl font-bold text-blue-600">{stats.totalAttempts}</div>
          <div className="text-gray-600">Total Tentatives</div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="text-2xl font-bold text-green-600">{stats.completedAttempts}</div>
          <div className="text-gray-600">Modules Réussis</div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="text-2xl font-bold text-rose-600">{stats.completionRate.toFixed(1)}%</div>
          <div className="text-gray-600">Taux de Réussite</div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="text-2xl font-bold text-purple-600">{stats.averageScore}%</div>
          <div className="text-gray-600">Score Moyen</div>
        </div>
      </div>

      {/* Progress Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold">Historique des Tentatives</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Utilisateur
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Module
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Score
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Statut
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {progress.map((item) => (
                <tr key={item.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {item.userName}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{item.moduleTitle}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className={`text-sm font-semibold ${
                      item.score >= 70 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {item.score}%
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      item.completed 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {item.completed ? 'Réussi' : 'Échoué'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {item.timestamp?.toDate?.()?.toLocaleDateString('fr-FR') || 'Date inconnue'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}