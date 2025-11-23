// "use client"
// import {useEffect, useState} from 'react'
// import Announcements from "@/components/Announcements";
// import AttendanceChart from "@/components/AttendanceChart";
// import CountChart from "@/components/CountChart";
// import EventCalendar from "@/components/EventCalendar";
// import FinanceChart from "@/components/FinanceChart";
// import UserCard from "@/components/UserCard";
// import { useRouter } from 'next/navigation';
// import {useAuthState} from "react-firebase-hooks/auth"
// import { auth, db } from '@/lib/firebaseSetup';
// import { collection, query, where } from 'firebase/firestore';
// import { useCollection } from 'react-firebase-hooks/firestore';
// import { fetchCurrentUserData } from '@/app/action/firebaseClient';



// interface UserData {
//   uid: string;
//   role: string;
//   // Add other fields as necessary
// }

// const AdminPage =  () => {

// const router= useRouter();
// const [user, loading, error]= useAuthState(auth);
// const [isAdmin, setIsAdmin]= useState(false);

//   useEffect(() => {
//     const getUserData = async () => {
//       if (loading) return; // Wait for auth state to load
//       if (error) {
//         console.error("Auth error:", error);
//         router.push("/login");
//         return;
//       }
//       if (user) {
//         const data = await fetchCurrentUserData(user.uid);
//         if (data) {
//           setUserData(data);
//           if (data.role === "admin") {
//             setIsAdmin(true); // Only render admin content if the role is correct
//           } else {
//             console.log("User is not an admin");
//             router.push("/login");
//           }
//         } else {
//           console.log("User data not found");
//           router.push("/login");
//         }
//       }
//     };
  
//     getUserData();
//   }, [user, loading, error, router]);
  


 
  



//   return (
//     <div className="p-4 flex gap-4 flex-col md:flex-row">
//       {/* LEFT */}
//       <div className="w-full lg:w-2/3 flex flex-col gap-8">
//         {/* USER CARDS */}
//         <div className="flex gap-4 justify-between flex-wrap">
//           <UserCard type="Clients" />
//           <UserCard type="Utilisateurs" />
//           <UserCard type="Campagnes" />
          
//         </div>
//         {/* MIDDLE CHARTS */}
//         <div className="flex gap-4 flex-col lg:flex-row">
//           {/* COUNT CHART */}
//           <div className="w-full lg:w-1/3 h-[450px]">
//             <CountChart />
//           </div>
//           {/* ATTENDANCE CHART */}
//           <div className="w-full lg:w-2/3 h-[450px]">
//             <AttendanceChart />
//           </div>
//         </div>
//         {/* BOTTOM CHART */}
//         <div className="w-full h-[500px]">
//           <FinanceChart />
//         </div>
//       </div>
//       {/* RIGHT */}
//       <div className="w-full lg:w-1/3 flex flex-col gap-8">
//         <EventCalendar />
//         <Announcements/>
//       </div>
//     </div>
//   );
// };

// export default AdminPage;

"use client"
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { FirebaseToSupabaseMigrator } from '@/scripts/migrateToSupabase';

export default function MigrationPage() {
  const [isRunning, setIsRunning] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  const [progress, setProgress] = useState(0);

  const addLog = (message: string) => {
    setLogs(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  const runFullMigration = async () => {
    setIsRunning(true);
    setLogs([]);
    setProgress(0);
    
    try {
      addLog('🚀 Starting migration...');
      
      const migrator = new FirebaseToSupabaseMigrator();
      
      addLog('📦 Creating Supabase bucket...');
      await migrator.createBucketIfNotExists();
      setProgress(10);
      
      addLog('🔄 Migrating images...');
      await migrator.migrateAllImages();
      setProgress(100);
      
      addLog('✅ Migration completed successfully!');
    } catch (error) {
      addLog(`❌ Migration failed: ${error}`);
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h1 className="text-2xl font-bold mb-6 text-gray-800">
          🚀 Firebase to Supabase Migration
        </h1>
        
        <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <h3 className="font-semibold text-yellow-800 mb-2">⚠️ Important Notes:</h3>
          <ul className="text-yellow-700 text-sm space-y-1">
            <li>• This will migrate all images from Firebase Storage to Supabase</li>
            <li>• Firestore documents will be updated with new Supabase URLs</li>
            <li>• Make sure your Supabase project is properly configured</li>
          </ul>
        </div>

        <div className="flex gap-4 mb-6">
          <Button
            onClick={runFullMigration}
            disabled={isRunning}
            className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white"
          >
            {isRunning ? '⏳ Migrating...' : '🚀 Start Migration'}
          </Button>
        </div>

        {progress > 0 && (
          <div className="mb-6">
            <div className="flex justify-between text-sm text-gray-600 mb-1">
              <span>Progress</span>
              <span>{progress}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-green-500 to-blue-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>
        )}

        <div className="bg-gray-900 text-green-400 p-4 rounded-lg font-mono text-sm max-h-96 overflow-y-auto">
          <div className="mb-2 text-gray-400">Migration Logs:</div>
          {logs.length === 0 ? (
            <div className="text-gray-500">No logs yet...</div>
          ) : (
            logs.map((log, index) => (
              <div key={index} className="mb-1">
                {log}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}