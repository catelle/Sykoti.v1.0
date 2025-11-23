"use client"
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { db } from "@/lib/firebaseSetup";
import { collection, query, where, getDocs } from 'firebase/firestore';

interface ChildModuleToggleProps {
  child: any;
  module: any;
  onToggle: (moduleId: string, childId: string, isActive: boolean) => void;
  disabled?: boolean;
}

export default function ChildModuleToggle({ child, module, onToggle, disabled = false }: ChildModuleToggleProps) {
  const [isAssigned, setIsAssigned] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAssignment();
  }, [child.id, module.id]);

  const checkAssignment = async () => {
    try {
      const assignmentQuery = query(
        collection(db, 'moduleAssignments'),
        where('moduleId', '==', module.id),
        where('childId', '==', child.id)
      );
      const assignmentSnapshot = await getDocs(assignmentQuery);
      setIsAssigned(!assignmentSnapshot.empty);
    } catch (error) {
      console.error('Error checking assignment:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = () => {
    onToggle(module.id, child.id, isAssigned);
    setIsAssigned(!isAssigned);
  };

  if (loading) {
    return (
      <div className="flex items-center gap-2 p-2 bg-gray-100 rounded text-xs">
        <span>{child.name}</span>
        <span className="text-gray-500">...</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 p-2 bg-white border rounded-lg shadow-sm">
      <div className="w-6 h-6 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
        <span className="text-white font-bold text-xs">
          {child.name.charAt(0).toUpperCase()}
        </span>
      </div>
      <span className="text-xs font-medium">{child.name}</span>
      <Button
        onClick={handleToggle}
        disabled={disabled}
        size="sm"
        className={`text-xs px-2 py-1 ${
          disabled 
            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
            : isAssigned 
            ? 'bg-green-500 hover:bg-green-600 text-white' 
            : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
        }`}
      >
        {isAssigned ? '✓ Assigné' : 'Assigner'}
      </Button>
    </div>
  );
}