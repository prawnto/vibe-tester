import React from 'react';
import { Search, User, Activity } from 'lucide-react';
import { NavTab } from '../types';

interface HeaderProps {
  activeTab: NavTab;
  onOpenSearch: () => void;
  onOpenProfile: () => void;
  isLiveUpdating: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onOpenSearch,
  onOpenProfile,
  isLiveUpdating
}) => {
  return (
    <header className="flex items-center justify-between px-3 h-12 w-full z-50 fixed top-0 bg-[#131313] border-b border-[#434656]">
      <button
        onClick={onOpenSearch}
        title="Search markets"
        className="p-2 text-[#b6c4ff] hover:bg-[#2a2a2a] transition-colors rounded flex items-center justify-center focus:outline-none"
      >
        <Search className="w-5 h-5" />
      </button>

      <div className="flex items-center gap-2 font-bold text-[#b6c4ff] text-xl tracking-tight uppercase select-none">
        {activeTab === 'Watchlist' ? 'MARKETS' : activeTab.toUpperCase()}
        {isLiveUpdating && (
          <span
            className="inline-block w-2 h-2 rounded-full bg-[#66dabf] animate-pulse"
            title="Real-time stream active"
          />
        )}
      </div>

      <button
        onClick={onOpenProfile}
        title="Account & Settings"
        className="p-2 text-[#b6c4ff] hover:bg-[#2a2a2a] transition-colors rounded flex items-center justify-center focus:outline-none"
      >
        <User className="w-5 h-5" />
      </button>
    </header>
  );
};
