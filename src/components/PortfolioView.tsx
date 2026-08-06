import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { MarketItem, Position } from '../types';
import { Wallet, TrendingUp, DollarSign, History, ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface PortfolioViewProps {
  markets: MarketItem[];
  positions: Position[];
  cashBalance: number;
  onSelectMarket: (market: MarketItem) => void;
}

export const PortfolioView: React.FC<PortfolioViewProps> = ({
  markets,
  positions,
  cashBalance,
  onSelectMarket
}) => {
  // Calculate total positions value and unrealized PnL
  const totalPositionsValue = positions.reduce(
    (acc, pos) => acc + pos.amount * pos.currentPrice,
    0
  );
  const totalUnrealizedPnl = positions.reduce((acc, pos) => acc + pos.pnl, 0);
  const totalNetWorth = cashBalance + totalPositionsValue;

  const allocationData = [
    { name: 'Crypto', value: totalPositionsValue * 0.58, color: '#66dabf' },
    { name: 'Tech Stocks', value: totalPositionsValue * 0.32, color: '#2962ff' },
    { name: 'USD Cash', value: cashBalance, color: '#b6c4ff' },
    { name: 'Forex', value: totalPositionsValue * 0.10, color: '#ffb3b0' }
  ];

  return (
    <div className="flex-1 flex flex-col bg-[#131722] pb-16 pt-12 min-h-screen text-[#e5e2e1] select-none">
      {/* Portfolio Header Stats */}
      <div className="bg-[#131722] border-b border-[#2A2E39] p-4 flex flex-col gap-3">
        <div className="flex items-center gap-2 text-xs text-[#868993] font-mono-data uppercase tracking-wider">
          <Wallet className="w-4 h-4 text-[#2962ff]" />
          <span>Total Net Worth</span>
        </div>

        <div className="flex items-baseline justify-between">
          <span className="font-mono-data text-3xl font-bold text-[#e5e2e1]">
            ${totalNetWorth.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </span>
          <span
            className={`font-mono-data text-xs font-bold px-2 py-1 rounded flex items-center gap-1 ${
              totalUnrealizedPnl >= 0
                ? 'text-[#66dabf] bg-[#00201a]'
                : 'text-[#ffb4ab] bg-[#410007]'
            }`}
          >
            {totalUnrealizedPnl >= 0 ? (
              <ArrowUpRight className="w-3.5 h-3.5" />
            ) : (
              <ArrowDownRight className="w-3.5 h-3.5" />
            )}
            {totalUnrealizedPnl >= 0 ? '+' : ''}$
            {totalUnrealizedPnl.toFixed(2)}
          </span>
        </div>

        {/* Breakdown bar */}
        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#2A2E39] text-xs font-mono-data">
          <div>
            <span className="text-[#868993] block text-[10px]">CASH BALANCE</span>
            <span className="text-[#e5e2e1] font-bold">
              ${cashBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </span>
          </div>
          <div>
            <span className="text-[#868993] block text-[10px]">OPEN MARGIN</span>
            <span className="text-[#e5e2e1] font-bold">
              ${totalPositionsValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </span>
          </div>
        </div>
      </div>

      {/* Allocation & Visual Chart */}
      <div className="p-3 grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Pie Chart Card */}
        <div className="bg-[#050505] border border-[#2A2E39] rounded p-3 flex flex-col items-center">
          <div className="w-full flex justify-between items-center text-xs font-bold text-[#b6c4ff] uppercase pb-2 border-b border-[#2A2E39]">
            <span>Asset Allocation</span>
            <span className="text-[#868993] text-[10px]">Real-time</span>
          </div>

          <div className="w-full h-44 relative my-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={allocationData}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={65}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {allocationData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-[#1E222D] border border-[#2A2E39] p-2 rounded text-xs font-mono-data">
                          <span style={{ color: data.color }}>{data.name}</span>
                          : ${data.value.toFixed(2)}
                        </div>
                      );
                    }
                    return null;
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Custom Legend */}
          <div className="grid grid-cols-2 gap-2 w-full text-xs font-mono-data pt-2 border-t border-[#2A2E39]">
            {allocationData.map((item) => (
              <div key={item.name} className="flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-[#868993]">{item.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Position Summary Card */}
        <div className="bg-[#050505] border border-[#2A2E39] rounded p-3 flex flex-col justify-between">
          <div>
            <div className="text-xs font-bold text-[#b6c4ff] uppercase pb-2 border-b border-[#2A2E39] mb-3">
              Performance Summary
            </div>

            <div className="space-y-3 font-mono-data text-xs">
              <div className="flex justify-between items-center bg-[#131722] p-2 rounded">
                <span className="text-[#868993]">Win Rate (30d)</span>
                <span className="text-[#66dabf] font-bold">78.4%</span>
              </div>
              <div className="flex justify-between items-center bg-[#131722] p-2 rounded">
                <span className="text-[#868993]">Total Realized PnL</span>
                <span className="text-[#66dabf] font-bold">+$12,450.00</span>
              </div>
              <div className="flex justify-between items-center bg-[#131722] p-2 rounded">
                <span className="text-[#868993]">Sharpe Ratio</span>
                <span className="text-[#e5e2e1] font-bold">2.41</span>
              </div>
            </div>
          </div>

          <div className="text-[10px] text-[#868993] font-mono-data pt-3 border-t border-[#2A2E39] text-center">
            Trading Account Status: Tier 1 Verified
          </div>
        </div>
      </div>

      {/* Position Holdings List */}
      <div className="p-3">
        <div className="bg-[#050505] border border-[#2A2E39] rounded p-3">
          <div className="text-xs font-bold uppercase tracking-wider text-[#b6c4ff] pb-2 border-b border-[#2A2E39] mb-3">
            Open Portfolio Positions ({positions.length})
          </div>

          {positions.length === 0 ? (
            <div className="p-6 text-center text-xs text-[#868993] font-mono-data">
              No active holdings in portfolio.
            </div>
          ) : (
            <div className="space-y-2">
              {positions.map((pos) => {
                const matchedMarket = markets.find((m) => m.symbol === pos.symbol);
                return (
                  <div
                    key={pos.id}
                    onClick={() => matchedMarket && onSelectMarket(matchedMarket)}
                    className="p-3 bg-[#131722] border border-[#2A2E39] hover:border-[#2962ff] rounded flex items-center justify-between cursor-pointer transition-colors"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono-data font-bold text-sm text-[#e5e2e1]">
                          {pos.symbol}
                        </span>
                        <span
                          className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${
                            pos.type === 'BUY'
                              ? 'bg-[#00201a] text-[#66dabf]'
                              : 'bg-[#410007] text-[#ffb4ab]'
                          }`}
                        >
                          {pos.type} {pos.leverage}x
                        </span>
                      </div>
                      <div className="text-xs text-[#868993] font-mono-data mt-0.5">
                        Amount: {pos.amount} @ ${pos.entryPrice.toFixed(2)}
                      </div>
                    </div>

                    <div className="text-right font-mono-data">
                      <div className="text-sm font-bold text-[#e5e2e1]">
                        ${(pos.amount * pos.currentPrice).toFixed(2)}
                      </div>
                      <div
                        className={`text-xs font-bold ${
                          pos.pnl >= 0 ? 'text-[#66dabf]' : 'text-[#ffb4ab]'
                        }`}
                      >
                        {pos.pnl >= 0 ? '+' : ''}${pos.pnl.toFixed(2)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
