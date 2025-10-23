import React from 'react';

type Tab = {
  id: string;
  label: string;
};

interface TabsProps {
  tabs: Tab[];
  activeTab: string;
  setActiveTab: (id: string) => void;
}

export const Tabs: React.FC<TabsProps> = ({ tabs, activeTab, setActiveTab }) => {

    const handleClick = (id: string) => {
        setActiveTab(id);
    }
  return (
    <div className="panel-glass grid grid-cols-3 sm:flex sm:justify-center sm:items-center p-1 sm:p-2 sm:space-x-2 md:space-x-4">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => handleClick(tab.id)}
          className={`px-2 py-2 text-base md:text-xl uppercase tracking-widest transition-all duration-300 border-b-4 text-center ${
            activeTab === tab.id
              ? 'border-[#00ff41] text-[#00ff41]'
              : 'border-transparent text-[#00ff41]/60 hover:text-[#00ff41] hover:border-[#00ff41]/50'
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
};
