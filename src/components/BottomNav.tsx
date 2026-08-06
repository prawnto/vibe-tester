import React from 'react';
import { ListFilter, TrendingUp, ArrowLeftRight, PieChart } from 'lucide-react';
import { NavTab } from '../types';

interface BottomNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onSelectTab }) => {
  const navItems: { tab: NavTab; label: string; icon: React.ReactNode }[] = [
    {
      tab: 'Watchlist',
      label: 'Watchlist',
      icon: <ListFilter className="w-5 h-5" />
    },
    {
      tab: 'Chart',
      label: 'Chart',
      icon: <TrendingUp className="w-5 h-5" />
    },
    {
      tab: 'Trade',
      label: 'Trade',
      icon: <ArrowLeftRight className="w-5 h-5" />
    },
    {
      tab: 'Portfolio',
      label: 'Portfolio',
      icon: <PieChart className="w-5 h-5" />
    }
  ];

  return (
    <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center h-14 bg-[#1c1b1b] border-t border-[#434656]">
      {navItems.map((item) => {
        const isActive = activeTab === item.tab;
        return (
          <button
            key={item.tab}
            onClick={() => onSelectTab(item.tab)}
            className={`flex flex-col items-center justify-center w-full h-full transition-transform active:scale-95 focus:outline-none ${
              isActive
                ? 'text-[#b6c4ff] font-bold'
                : 'text-[#868993] hover:text-[#e5e2e1]'
            }`}
          >
            <div className="flex items-center justify-center">{item.icon}</div>
            <span className="text-[10px] uppercase tracking-wider font-bold mt-1">
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
};
