import React, { useState, useEffect } from 'react';
import { MarketItem, NavTab, Position } from './types';
import { INITIAL_MARKETS, INITIAL_POSITIONS } from './data/markets';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { Watchlist } from './components/Watchlist';
import { ChartView } from './components/ChartView';
import { TradeView } from './components/TradeView';
import { PortfolioView } from './components/PortfolioView';
import { SearchModal } from './components/SearchModal';
import { ProfileModal } from './components/ProfileModal';

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('Watchlist');
  const [markets, setMarkets] = useState<MarketItem[]>(INITIAL_MARKETS);
  const [selectedMarket, setSelectedMarket] = useState<MarketItem>(INITIAL_MARKETS[0]);
  const [positions, setPositions] = useState<Position[]>(INITIAL_POSITIONS);
  const [cashBalance, setCashBalance] = useState<number>(45280.00);
  const [tradeInitialSide, setTradeInitialSide] = useState<'BUY' | 'SELL'>('BUY');

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isLiveUpdating, setIsLiveUpdating] = useState(true);

  // Live real-time market price fluctuation simulation
  useEffect(() => {
    if (!isLiveUpdating) return;

    const interval = setInterval(() => {
      setMarkets((prevMarkets) =>
        prevMarkets.map((market) => {
          // 30% chance to update each asset per tick
          if (Math.random() > 0.35) return market;

          const pctChange = (Math.random() - 0.49) * 0.003; // tiny realistic ticks
          const newPrice = Math.max(
            0.0001,
            market.price * (1 + pctChange)
          );
          const priceDiff = newPrice - market.price;
          const newChange24h = market.change24h + (priceDiff / market.price) * 100;

          // Update sparkline
          const newSparkline = [...market.sparklineData.slice(1), newPrice];

          return {
            ...market,
            price: newPrice,
            change24h: newChange24h,
            change24hAmount: market.change24hAmount + priceDiff,
            isUp: newChange24h >= 0,
            sparklineData: newSparkline
          };
        })
      );
    }, 1800);

    return () => clearInterval(interval);
  }, [isLiveUpdating]);

  // Sync selected market with updated price in markets state
  useEffect(() => {
    const updated = markets.find((m) => m.id === selectedMarket.id);
    if (updated) {
      setSelectedMarket(updated);
    }
  }, [markets]);

  // Recalculate position PnLs in real-time
  useEffect(() => {
    setPositions((prevPositions) =>
      prevPositions.map((pos) => {
        const currentMarket = markets.find((m) => m.symbol === pos.symbol);
        if (!currentMarket) return pos;

        const currentPrice = currentMarket.price;
        const priceDiff =
          pos.type === 'BUY'
            ? currentPrice - pos.entryPrice
            : pos.entryPrice - currentPrice;

        const pnl = priceDiff * pos.amount * pos.leverage;
        const pnlPercent = (priceDiff / pos.entryPrice) * 100 * pos.leverage;

        return {
          ...pos,
          currentPrice,
          pnl,
          pnlPercent
        };
      })
    );
  }, [markets]);

  const handleSelectMarket = (market: MarketItem) => {
    setSelectedMarket(market);
    // Tapping a market from watchlist automatically navigates to chart
    if (activeTab === 'Watchlist') {
      setActiveTab('Chart');
    }
  };

  const handleToggleFavorite = (marketId: string) => {
    setMarkets((prev) =>
      prev.map((m) => (m.id === marketId ? { ...m, isFavorite: !m.isFavorite } : m))
    );
  };

  const handleTradeClick = (side: 'BUY' | 'SELL') => {
    setTradeInitialSide(side);
    setActiveTab('Trade');
  };

  const handlePlaceOrder = (order: {
    symbol: string;
    type: 'BUY' | 'SELL';
    amount: number;
    price: number;
    leverage: number;
  }) => {
    const requiredMargin = (order.amount * order.price) / order.leverage;
    if (cashBalance < requiredMargin) {
      alert('Insufficient available margin in wallet.');
      return;
    }

    // Deduct margin from cash balance
    setCashBalance((prev) => prev - requiredMargin);

    const newPosition: Position = {
      id: `pos-${Date.now()}`,
      symbol: order.symbol,
      type: order.type,
      amount: order.amount,
      entryPrice: order.price,
      currentPrice: order.price,
      pnl: 0,
      pnlPercent: 0,
      leverage: order.leverage,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16)
    };

    setPositions((prev) => [newPosition, ...prev]);
  };

  const handleClosePosition = (positionId: string) => {
    const posToClose = positions.find((p) => p.id === positionId);
    if (!posToClose) return;

    const originalMargin = (posToClose.amount * posToClose.entryPrice) / posToClose.leverage;
    const returnedEquity = originalMargin + posToClose.pnl;

    setCashBalance((prev) => Math.max(0, prev + returnedEquity));
    setPositions((prev) => prev.filter((p) => p.id !== positionId));
  };

  const handleResetBalance = () => {
    setCashBalance(100000.00);
    setPositions([]);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#e5e2e1] flex flex-col font-sans max-w-lg md:max-w-4xl mx-auto shadow-2xl relative border-x border-[#2A2E39]">
      {/* Top Bar Header */}
      <Header
        activeTab={activeTab}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenProfile={() => setIsProfileOpen(true)}
        isLiveUpdating={isLiveUpdating}
      />

      {/* Primary Content View Container */}
      <main className="flex-1 flex flex-col min-h-0">
        {activeTab === 'Watchlist' && (
          <Watchlist
            markets={markets}
            selectedMarket={selectedMarket}
            onSelectMarket={handleSelectMarket}
            onToggleFavorite={handleToggleFavorite}
          />
        )}

        {activeTab === 'Chart' && (
          <ChartView
            selectedMarket={selectedMarket}
            onTradeClick={handleTradeClick}
          />
        )}

        {activeTab === 'Trade' && (
          <TradeView
            selectedMarket={selectedMarket}
            markets={markets}
            positions={positions}
            onPlaceOrder={handlePlaceOrder}
            onClosePosition={handleClosePosition}
            initialSide={tradeInitialSide}
          />
        )}

        {activeTab === 'Portfolio' && (
          <PortfolioView
            markets={markets}
            positions={positions}
            cashBalance={cashBalance}
            onSelectMarket={handleSelectMarket}
          />
        )}
      </main>

      {/* Bottom Navigation */}
      <BottomNav activeTab={activeTab} onSelectTab={setActiveTab} />

      {/* Search Modal */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        markets={markets}
        onSelectMarket={handleSelectMarket}
        onToggleFavorite={handleToggleFavorite}
      />

      {/* Profile / Settings Modal */}
      <ProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        cashBalance={cashBalance}
        onResetBalance={handleResetBalance}
        isLiveUpdating={isLiveUpdating}
        onToggleLiveUpdate={() => setIsLiveUpdating(!isLiveUpdating)}
      />
    </div>
  );
}
