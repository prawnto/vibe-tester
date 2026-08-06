export type MarketCategory = 'All' | 'Crypto' | 'Stocks' | 'Forex';

export type NavTab = 'Watchlist' | 'Chart' | 'Trade' | 'Portfolio';

export type TimeInterval = '1M' | '5M' | '15M' | '1H' | '4H' | '1D' | '1W';

export interface MarketItem {
  id: string;
  symbol: string;
  name: string;
  category: 'Crypto' | 'Stocks' | 'Forex';
  price: number;
  change24h: number; // percentage, e.g. 2.45 or -0.85
  change24hAmount: number;
  high24h: number;
  low24h: number;
  volume24h: string;
  isUp: boolean;
  isFavorite?: boolean;
  decimals?: number;
  sparklineData: number[]; // relative price points 0..100
}

export interface OrderBookEntry {
  price: number;
  amount: number;
  total: number;
}

export interface Position {
  id: string;
  symbol: string;
  type: 'BUY' | 'SELL';
  amount: number;
  entryPrice: number;
  currentPrice: number;
  pnl: number;
  pnlPercent: number;
  leverage: number;
  timestamp: string;
}

export interface PortfolioHolding {
  symbol: string;
  name: string;
  category: string;
  amount: number;
  avgBuyPrice: number;
  currentPrice: number;
  totalValue: number;
  allocationPercent: number;
  unrealizedPnl: number;
  unrealizedPnlPercent: number;
}

export interface TradeHistoryItem {
  id: string;
  symbol: string;
  type: 'BUY' | 'SELL';
  amount: number;
  price: number;
  total: number;
  timestamp: string;
  status: 'FILLED' | 'CANCELLED';
}
