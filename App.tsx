import React, { useState, useCallback, useEffect } from 'react';
import { Header } from './components/Header';
import { ProTips } from './components/ProTips';
import { ConfigGenerator } from './components/ConfigGenerator';
import { Tabs } from './components/common/Tabs';
import { GfxTool } from './components/GfxTool';
import { MatrixBackground } from './components/MatrixBackground';
import { SystemOptimizer } from './components/SystemOptimizer';
import { DeviceProfile } from './components/DeviceProfile';
import { History } from './components/History';
import { AdBanner } from './components/common/AdBanner';
import { Settings } from './components/Settings';
import { FeedbackProvider } from './contexts/FeedbackContext';
import { FeedbackPopup } from './components/common/FeedbackPopup';

 const TABS = [
    { id: 'pro-tips', label: 'Pro Tips' },
    { id: 'config-generator', label: 'Config' },
    { id: 'gfx-tool', label: 'GFX' },
    { id: 'system-optimizer', label: 'System' },
    { id: 'profile', label: 'Profile'},
    { id: 'settings', label: 'Settings'},
    { id: 'history', label: 'History'},
];

// TODO: Replace these placeholder links with your actual affiliate links.
const SPONSORS = [
    { name: 'Quantum Systems', link: 'https://example.com/quantum' },
    { name: 'Cyberdyne Inc.', link: 'https://example.com/cyberdyne' },
    { name: 'Zero-Day Exploits LLC', link: 'https://example.com/zeroday' },
    { name: 'Glitch Energy Co.', link: 'https://example.com/glitch' }
];
 
 const App: React.FC = () => {
   const [isFxEnabled, setIsFxEnabled] = useState(true);
   const [activeTab, setActiveTab] = useState('pro-tips');
   const [currentSponsor, setCurrentSponsor] = useState(0);

   useEffect(() => {
    const sponsorInterval = setInterval(() => {
        setCurrentSponsor(prev => (prev + 1) % SPONSORS.length);
    }, 5000);

    return () => clearInterval(sponsorInterval);
   }, []);
 
   const toggleFx = useCallback(() => {
      setIsFxEnabled(prev => !prev);
   }, []);
 
    const renderActiveTab = () => {
        switch (activeTab) {
            case 'pro-tips':
                return <ProTips />;
            case 'config-generator':
                return <ConfigGenerator />;
            case 'gfx-tool':
                return <GfxTool />;
            case 'system-optimizer':
                return <SystemOptimizer />;
            case 'profile':
                return <DeviceProfile />;
            case 'settings':
                return <Settings isFxEnabled={isFxEnabled} toggleFx={toggleFx} />;
            case 'history':
                return <History />;
            default:
                return <ProTips />;
        }
    }
 
   return (
     <>
      <FeedbackProvider>
        <MatrixBackground isEnabled={isFxEnabled} />
        <div className={`h-screen flex flex-col text-[#00ff41] selection:bg-[#00ff41] selection:text-black ${!isFxEnabled ? 'low-spec' : ''}`}>
        
        {/* --- Header Section (Non-scrollable) --- */}
        <header className="container mx-auto max-w-7xl px-4 pt-4 md:px-6 md:pt-6 lg:px-8 lg:pt-8 shrink-0">
          <Header />
          <div className="mt-4 md:mt-6">
            <Tabs tabs={TABS} activeTab={activeTab} setActiveTab={setActiveTab} />
          </div>
        </header>

        {/* --- Main Content (Scrollable) --- */}
        <main className="flex-grow overflow-y-auto scrollbar-thin mt-4 md:mt-2">
            <div className="container mx-auto max-w-7xl px-4 pb-4 md:px-6 lg:px-8">
                {renderActiveTab()}
                {/* Regular Ad banner is now shown inside loading screens, can be removed from here if desired */}
                <div className="mt-8">
                    <AdBanner key={activeTab} />
                </div>
            </div>
        </main>

        {/* --- Footer (Non-scrollable, fixed at bottom) --- */}
        <footer className="container mx-auto max-w-7xl text-center text-xs text-[#00ff41]/60 p-2 border-t border-[#00ff41]/20 flex justify-between items-center shrink-0">
             <div>
                <p className="hidden sm:block">Disclaimer: For educational purposes only.</p>
                <p className="sm:hidden text-lg">headshot.exe</p>
             </div>
             <div className="hidden lg:flex items-center gap-2 sponsor-text">
                <span>Sponsored by:</span>
                <a href={SPONSORS[currentSponsor].link} target="_blank" rel="noopener noreferrer" className="font-bold text-sm hover:underline" title={`Visit ${SPONSORS[currentSponsor].name}`}>
                    {SPONSORS[currentSponsor].name}
                </a>
             </div>
             <div className="flex items-center gap-2">
                 <span className="hidden md:inline text-[#00ff41]/80">AI knowledge is continuously updated.</span>
                 <button 
                   onClick={toggleFx} 
                   title={isFxEnabled ? 'Disable Visual Effects' : 'Enable Visual Effects'}
                   className="p-1 border border-transparent hover:border-[#00ff41]/50 rounded-full transition-colors duration-300 lg:hidden" // Hide on large screens
                 >
                    {isFxEnabled ? (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                    ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.866 3.866M21 21L17.134 17.134" /></svg>
                    )}
                 </button>
             </div>
           </footer>
       </div>
       <FeedbackPopup />
      </FeedbackProvider>
     </>
   );
 };
 
 export default App;
