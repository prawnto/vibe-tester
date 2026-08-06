import React, { useState } from 'react';
import { Search, X, ArrowUpRight, ArrowDownRight, Star } from 'lucide-react';
import { MarketItem } from '../types';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  markets: MarketItem[];
  onSelectMarket: (market: MarketItem) => void;
  onToggleFavorite: (marketId: string) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  markets,
  onSelectMarket,
  onToggleFavorite
}) => {
  const [query, setQuery] = useState('');

  if (!isOpen) return null;

  const filtered = markets.filter(
    (m) =>
      m.symbol.toLowerCase().includes(query.toLowerCase()) ||
      m.name.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex flex-col p-4 animate-fadeIn">
      <div className="bg-[#131722] border border-[#434656] rounded-lg w-full max-w-lg mx-auto flex flex-col max-h-[85vh] overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="p-3 border-b border-[#2A2E39] flex items-center justify-between bg-[#1E222D]">
          <span className="font-bold text-sm text-[#b6c4ff] uppercase tracking-wider">
            Quick Market Search
          </span>
          <button
            onClick={onClose}
            className="p-1 text-[#868993] hover:text-white rounded"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Input */}
        <div className="p-3 border-b border-[#2A2E39] relative">
          <Search className="w-4 h-4 absolute left-5 top-1/2 -translate-y-1/2 text-[#868993]" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type symbol or asset name (e.g., BTC, AAPL, NVDA)..."
            className="w-full bg-[#050505] border border-[#434656] focus:border-[#2962ff] text-[#e5e2e1] rounded pl-9 pr-3 py-2 text-sm font-mono-data outline-none"
          />
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto divide-y divide-[#2A2E39] p-1">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#868993]">
              No instruments found for "{query}"
            </div>
          ) : (
            filtered.map((market) => {
              const isPos = market.change24h >= 0;
              return (
                <div
                  key={market.id}
                  onClick={() => {
                    onSelectMarket(market);
                    onClose();
                  }}
                  className="p-3 hover:bg-[#1E222D] flex items-center justify-between cursor-pointer transition-colors group"
                >
                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavorite(market.id);
                      }}
                      className="text-[#868993] hover:text-[#66dabf]"
                    >
                      <Star
                        className={`w-4 h-4 ${
                          market.isFavorite ? 'fill-[#66dabf] text-[#66dabf]' : ''
                        }`}
                      />
                    </button>
                    <div>
                      <div className="font-mono-data font-bold text-sm text-[#e5e2e1] group-hover:text-[#b6c4ff]">
                        {market.symbol}
                      </div>
                      <div className="text-xs text-[#868993]">{market.name}</div>
                    </div>
                  </div>

                  <div className="text-right font-mono-data">
                    <div className="text-sm font-medium text-[#e5e2e1]">
                      ${market.price.toFixed(market.decimals || 2)}
                    </div>
                    <div
                      className={`text-xs font-bold ${
                        isPos ? 'text-[#66dabf]' : 'text-[#ffb4ab]'
                      }`}
                    >
                      {isPos ? '+' : ''}
                      {market.change24h.toFixed(2)}%
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
