import React from 'react';
import { X, ShieldCheck, RefreshCw, Zap, DollarSign, Activity } from 'lucide-react';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  cashBalance: number;
  onResetBalance: () => void;
  isLiveUpdating: boolean;
  onToggleLiveUpdate: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  onClose,
  cashBalance,
  onResetBalance,
  isLiveUpdating,
  onToggleLiveUpdate
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex flex-col p-4 animate-fadeIn">
      <div className="bg-[#131722] border border-[#434656] rounded-lg w-full max-w-md mx-auto flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="p-3 border-b border-[#2A2E39] flex items-center justify-between bg-[#1E222D]">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#66dabf]" />
            <span className="font-bold text-sm text-[#e5e2e1] uppercase tracking-wider">
              Quant Edge Account
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-[#868993] hover:text-white rounded"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 space-y-4 font-mono-data text-xs">
          {/* User Badge */}
          <div className="bg-[#050505] p-3 border border-[#2A2E39] rounded space-y-1">
            <div className="text-[#868993] text-[10px]">ACCOUNT STATUS</div>
            <div className="text-sm font-bold text-[#e5e2e1]">PRO TRADER #88492</div>
            <div className="text-[10px] text-[#66dabf] flex items-center gap-1 pt-1">
              <span className="w-2 h-2 rounded-full bg-[#66dabf] inline-block"></span>
              Ultra-Low Latency Engine Active
            </div>
          </div>

          {/* Cash Balance Box */}
          <div className="bg-[#050505] p-3 border border-[#2A2E39] rounded space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-[#868993] text-[10px]">SIMULATED CASH</span>
              <button
                onClick={onResetBalance}
                className="text-[10px] text-[#b6c4ff] hover:underline flex items-center gap-1"
              >
                <RefreshCw className="w-3 h-3" /> Reset $100k
              </button>
            </div>
            <div className="text-xl font-bold text-[#e5e2e1]">
              ${cashBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
          </div>

          {/* Realtime Stream Toggle */}
          <div className="bg-[#050505] p-3 border border-[#2A2E39] rounded flex items-center justify-between">
            <div className="space-y-0.5">
              <div className="font-bold text-[#e5e2e1] flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-[#2962ff]" />
                Live Ticker Stream
              </div>
              <div className="text-[10px] text-[#868993]">
                Simulate micro-price fluctuations
              </div>
            </div>

            <button
              onClick={onToggleLiveUpdate}
              className={`px-3 py-1.5 rounded font-bold text-[10px] uppercase transition-colors border ${
                isLiveUpdating
                  ? 'bg-[#00201a] border-[#66dabf] text-[#66dabf]'
                  : 'bg-[#1E222D] border-[#2A2E39] text-[#868993]'
              }`}
            >
              {isLiveUpdating ? 'Streaming' : 'Paused'}
            </button>
          </div>

          {/* Settings & Info */}
          <div className="space-y-2 pt-2 border-t border-[#2A2E39] text-[11px] text-[#868993]">
            <div className="flex justify-between">
              <span>Theme Mode:</span>
              <span className="text-[#e5e2e1]">Technical OLED Dark</span>
            </div>
            <div className="flex justify-between">
              <span>Chart Engine:</span>
              <span className="text-[#e5e2e1]">Vector Recharts GPU</span>
            </div>
            <div className="flex justify-between">
              <span>Market Feeds:</span>
              <span className="text-[#66dabf]">Crypto, Stocks, Forex</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-[#2A2E39] bg-[#050505] text-center text-[10px] text-[#868993]">
          Quant Edge Terminal v2.4 • High Frequency Trading Interface
        </div>
      </div>
    </div>
  );
};
