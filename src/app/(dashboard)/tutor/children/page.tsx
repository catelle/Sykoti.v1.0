"use client"
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { fetchCurrentUserData } from "@/app/action/firebaseClient";
import { auth, db } from "@/lib/firebaseSetup";
import { useAuthState } from "react-firebase-hooks/auth";
import { collection, getDocs, doc, addDoc, deleteDoc, query, where } from 'firebase/firestore';

interface Child {
  id: string;
  name: string;
  age: number;
  parentId: string;
  createdAt: any;
}

export default function ChildrenManagementPage() {
  const [role, setRole] = useState("");
  const [user, loading, error] = useAuthState(auth);
  const [children, setChildren] = useState<Child[]>([]);
  const [newChildName, setNewChildName] = useState("");
  const [newChildAge, setNewChildAge] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [linkedChildren, setLinkedChildren] = useState<any[]>([]);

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
    if (role === 'parent' && user) {
      loadChildren();
    }
  }, [role, user]);

  const loadChildren = async () => {
    if (!user) return;
    try {
      // Load linked children from parentChild collection
      const parentChildQuery = query(
        collection(db, 'parentChild'),
        where('parentId', '==', user.uid)
      );
      const parentChildSnapshot = await getDocs(parentChildQuery);
      const childIds = parentChildSnapshot.docs.map(doc => doc.data().childId);
      
      if (childIds.length > 0) {
        // Get actual user data for each child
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
              email: childData.email,
              ...childData
            });
          }
        }
        setLinkedChildren(childrenData);
      }
    } catch (error) {
      console.error('Error loading children:', error);
    }
  };

  const linkExistingChild = async () => {
    if (!newChildName.trim() || !user) return;
    
    setIsAdding(true);
    try {
      // Find user by email
      const userQuery = query(
        collection(db, 'usersCollection'),
        where('email', '==', newChildName.trim())
      );
      const userSnapshot = await getDocs(userQuery);
      
      if (userSnapshot.empty) {
        alert('Aucun utilisateur trouvé avec cet email');
        return;
      }
      
      const childData = userSnapshot.docs[0];
      const childId = childData.id;
      
      // Check if already linked
      const existingLinkQuery = query(
        collection(db, 'parentChild'),
        where('parentId', '==', user.uid),
        where('childId', '==', childId)
      );
      const existingLinkSnapshot = await getDocs(existingLinkQuery);
      
      if (!existingLinkSnapshot.empty) {
        alert('Cet enfant est déjà lié à votre compte');
        return;
      }
      
      // Create parent-child link
      await addDoc(collection(db, 'parentChild'), {
        parentId: user.uid,
        childId: childId,
        linkedAt: new Date()
      });
      
      setNewChildName("");
      loadChildren();
      alert('Enfant lié avec succès !');
    } catch (error) {
      console.error('Error linking child:', error);
      alert('Erreur lors de la liaison de l\'enfant');
    } finally {
      setIsAdding(false);
    }
  };

  const unlinkChild = async (childId: string) => {
    if (!confirm('Êtes-vous sûr de vouloir délier cet enfant ?')) return;
    
    try {
      const linkQuery = query(
        collection(db, 'parentChild'),
        where('parentId', '==', user?.uid),
        where('childId', '==', childId)
      );
      const linkSnapshot = await getDocs(linkQuery);
      
      if (!linkSnapshot.empty) {
        await deleteDoc(linkSnapshot.docs[0].ref);
        loadChildren();
        alert('Enfant délié avec succès');
      }
    } catch (error) {
      console.error('Error unlinking child:', error);
      alert('Erreur lors du délien');
    }
  };

  if (role !== 'parent') {
    return (
      <div className="p-6 text-center">
        <div className="text-gray-500">Accès réservé aux parents</div>
      </div>
    );
  }

  return (
    <div className="p-3 sm:p-6 bg-gradient-to-br from-rose-50 via-pink-50 to-gray-50 min-h-screen">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 bg-gradient-to-r from-rose-600 to-pink-500 rounded-full flex items-center justify-center">
            <span className="text-white font-bold text-xl">👨‍👩‍👧‍👦</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Gestion des Enfants</h1>
        </div>

        {/* Add Child Form */}
        <div className="bg-white rounded-lg shadow-lg p-4 sm:p-6 mb-6 border border-rose-100">
          <h2 className="text-lg font-semibold mb-4 text-rose-700">Lier un Enfant Existant</h2>
          <div className="flex flex-col gap-4">
            <div className="flex-1">
              <Input
                type="email"
                placeholder="Email de l'enfant sur la plateforme"
                value={newChildName}
                onChange={(e) => setNewChildName(e.target.value)}
                className="border-rose-200 focus:border-rose-500"
              />
            </div>
            <Button
              onClick={linkExistingChild}
              disabled={isAdding || !newChildName.trim()}
              className="bg-gradient-to-r from-blue-600 to-purple-500 hover:from-blue-700 hover:to-purple-600 text-white shadow-lg"
            >
              {isAdding ? 'Liaison...' : '🔗 Lier l\'enfant'}
            </Button>
          </div>
          
          <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
            <p className="text-blue-700 text-sm">
              💡 Entrez l'email que votre enfant utilise sur la plateforme pour le lier à votre compte parent.
            </p>
          </div>
        </div>

        {/* Children List */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden border border-rose-100">
          <div className="bg-gradient-to-r from-rose-600 to-pink-500 text-white p-4">
            <h2 className="text-lg font-semibold">Mes Enfants Liés ({linkedChildren.length})</h2>
          </div>
          
          {linkedChildren.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              <div className="text-4xl mb-4">👶</div>
              <p>Aucun enfant lié pour le moment</p>
              <p className="text-sm mt-2">Liez vos enfants existants sur la plateforme pour suivre leur progression</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {linkedChildren.map((child) => (
                <div key={child.id} className="p-4 flex justify-between items-center hover:bg-gray-50">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                      <span className="text-white font-bold">
                        {child.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-800">{child.name}</h3>
                      <p className="text-sm text-gray-500">{child.email}</p>
                    </div>
                  </div>
                  <Button
                    onClick={() => unlinkChild(child.id)}
                    variant="outline"
                    className="text-red-600 border-red-200 hover:bg-red-50 hover:border-red-300"
                  >
                    🔗 Délier
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>

        {linkedChildren.length > 0 && (
          <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <div className="flex items-start gap-3">
              <span className="text-blue-500 text-lg">ℹ️</span>
              <div>
                <h3 className="font-semibold text-blue-800 mb-1">Information</h3>
                <p className="text-blue-700 text-sm">
                  Vous pouvez maintenant accéder aux modules tuteur pour suivre la progression de vos enfants liés.
                  Seuls les résultats de vos enfants seront visibles dans le suivi des progrès.
                </p>
              </div>
            </div>
          </div>
        )}
        
        {/* Challenges section */}
        {challenges.length > 0 && (
          <div className="mt-6 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
            <div className="flex items-start gap-3">
              <span className="text-yellow-500 text-lg">🏆</span>
              <div>
                <h3 className="font-semibold text-yellow-800 mb-2">Challenges en attente</h3>
                {challenges.map((challenge) => (
                  <div key={challenge.id} className="mb-2 p-2 bg-white rounded border">
                    <p className="text-yellow-700 text-sm">
                      Challenge reçu - Score à battre: {challenge.challengerScore}%
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}