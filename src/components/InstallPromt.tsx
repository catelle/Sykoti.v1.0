"use client"
import { useEffect, useState } from 'react';
import { useBeforeInstallPrompt } from './BeforeInstall';
import { Button } from './ui/button';


interface BeforeInstallPromptEvent extends Event {
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
  }
  


  
  const InstallButton = () => {
    const deferredPrompt = useBeforeInstallPrompt();
    const [isInstallVisible, setInstallVisible] = useState(false);
  
    const handleInstall = async () => {
      if (!deferredPrompt) return;
  
      deferredPrompt.prompt(); // Show the install prompt
      const choiceResult = await deferredPrompt.userChoice;
      if (choiceResult.outcome === "accepted") {
        console.log("User accepted the install prompt");
      } else {
        console.log("User dismissed the install prompt");
      }
      setInstallVisible(false); // Hide button after user action
    };
  
    // Show button only if prompt is available
    useEffect(() => {
      if (deferredPrompt) setInstallVisible(true);
    }, [deferredPrompt]);
  
    return (
      isInstallVisible && (
        <button
          id="installButton"
          onClick={handleInstall}
          className="fixed bottom-6 right-6 bg-gray-500 text-white w-14 h-14 rounded-full shadow-lg flex items-center justify-center hover:bg-blue-600 z-50 border-none outline-none"
          aria-label="Install App"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
            <polyline points="7 10 12 15 17 10"></polyline>
            <line x1="12" y1="15" x2="12" y2="3"></line>
          </svg>
        </button>
      )
    );
  };
  
  export default InstallButton;
  