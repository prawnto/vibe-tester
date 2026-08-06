import React, { useState } from 'react';
import { Search, X, Star } from 'lucide-react';
import { MarketItem, MarketCategory } from '../types';

interface WatchlistProps {
  markets: MarketItem[];
  selectedMarket: MarketItem;
  onSelectMarket: (market: MarketItem) => void;
  onToggleFavorite: (marketId: string) => void;
}

export const Watchlist: React.FC<WatchlistProps> = ({
  markets,
  selectedMarket,
  onSelectMarket,
  onToggleFavorite
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<MarketCategory>('All');
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  const categories: MarketCategory[] = ['All', 'Crypto', 'Stocks', 'Forex'];

  const filteredMarkets = markets.filter((market) => {
    const matchesSearch =
      market.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
      market.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory =
      selectedCategory === 'All' || market.category === selectedCategory;
    const matchesFavorite = !favoritesOnly || market.isFavorite;

    return matchesSearch && matchesCategory && matchesFavorite;
  });

  const formatPrice = (price: number, decimals: number = 2) => {
    if (decimals === 4) {
      return price.toFixed(4);
    }
    return price.toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });
  };

  return (
    <div className="flex-1 flex flex-col bg-[#131722] pb-16 pt-12 min-h-screen">
      {/* Sticky Search & Filter Panel */}
      <div className="bg-[#131722] border-b border-[#434656] p-2 sticky top-12 z-40">
        {/* Search Input */}
        <div className="relative mb-2">
          <Search className="w-4 h-4 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#868993]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search markets..."
            className="w-full bg-[#050505] border border-[#434656] text-[#e5e2e1] focus:border-[#2962ff] focus:ring-0 rounded pl-8 pr-8 py-1.5 text-xs transition-colors outline-none placeholder:text-[#868993]"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-[#868993] hover:text-white p-1"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Category Filters */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-hide items-center">
          {categories.map((category) => {
            const isActive = selectedCategory === category && !favoritesOnly;
            return (
              <button
                key={category}
                onClick={() => {
                  setSelectedCategory(category);
                  setFavoritesOnly(false);
                }}
                className={`px-3 py-1 text-[10px] font-bold uppercase rounded whitespace-nowrap transition-colors border ${
                  isActive
                    ? 'bg-[#1E222D] border-[#2962ff] text-[#2962ff]'
                    : 'bg-[#1E222D] border-[#2A2E39] text-[#868993] hover:text-[#e5e2e1] hover:border-[#434656]'
                }`}
              >
                {category}
              </button>
            );
          })}

          <button
            onClick={() => setFavoritesOnly(!favoritesOnly)}
            className={`px-3 py-1 text-[10px] font-bold uppercase rounded whitespace-nowrap transition-colors border flex items-center gap-1 ${
              favoritesOnly
                ? 'bg-[#1E222D] border-[#66dabf] text-[#66dabf]'
                : 'bg-[#1E222D] border-[#2A2E39] text-[#868993] hover:text-[#e5e2e1]'
            }`}
          >
            <Star className={`w-3 h-3 ${favoritesOnly ? 'fill-[#66dabf]' : ''}`} />
            Starred
          </button>
        </div>
      </div>

      {/* Markets List Panel */}
      <div className="flex-1 flex flex-col">
        {/* Header Row */}
        <div className="flex items-center justify-between px-3 py-2 border-b border-[#2A2E39] text-[10px] font-bold tracking-wider text-[#868993] uppercase select-none">
          <div className="w-1/3">SYMBOL</div>
          <div className="w-1/4 text-center">CHART</div>
          <div className="w-1/3 text-right">PRICE / 24H</div>
        </div>

        {/* List Items */}
        <div className="flex flex-col divide-y divide-[#2A2E39]">
          {filteredMarkets.length === 0 ? (
            <div className="p-8 text-center text-[#868993] text-sm">
              No market instruments matching "{searchQuery}"
            </div>
          ) : (
            filteredMarkets.map((market) => {
              const isSelected = selectedMarket.id === market.id;
              const isPositive = market.change24h >= 0;

              return (
                <div
                  key={market.id}
                  onClick={() => onSelectMarket(market)}
                  className={`flex items-center justify-between px-3 py-3 hover:bg-[#1E222D] transition-colors cursor-pointer group select-none ${
                    isSelected ? 'bg-[#1E222D]/80 border-l-2 border-l-[#2962ff]' : ''
                  }`}
                >
                  {/* Symbol & Name */}
                  <div className="w-1/3 flex flex-col">
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleFavorite(market.id);
                        }}
                        className="text-[#868993] hover:text-[#66dabf] transition-colors focus:outline-none"
                        title={market.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                      >
                        <Star
                          className={`w-3.5 h-3.5 ${
                            market.isFavorite
                              ? 'fill-[#66dabf] text-[#66dabf]'
                              : 'opacity-0 group-hover:opacity-100'
                          }`}
                        />
                      </button>
                      <span className="font-mono-data text-sm font-semibold text-[#e5e2e1] group-hover:text-[#b6c4ff] transition-colors">
                        {market.symbol}
                      </span>
                    </div>
                    <span className="text-xs text-[#868993] pl-5 truncate">
                      {market.name}
                    </span>
                  </div>

                  {/* Sparkline Chart */}
                  <div className="w-1/4 flex justify-center">
                    <div
                      className={isPositive ? 'sparkline-up' : 'sparkline-down'}
                    />
                  </div>

                  {/* Price & 24h Change */}
                  <div className="w-1/3 flex flex-col items-end">
                    <span className="font-mono-data text-sm font-medium text-[#e5e2e1]">
                      {formatPrice(market.price, market.decimals)}
                    </span>
                    <span
                      className={`font-mono-data text-[11px] font-medium px-1 rounded mt-0.5 ${
                        isPositive
                          ? 'text-[#66dabf] bg-[#00201a]'
                          : 'text-[#ffb4ab] bg-[#410007]'
                      }`}
                    >
                      {isPositive ? `+${market.change24h.toFixed(2)}%` : `${market.change24h.toFixed(2)}%`}
                    </span>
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
