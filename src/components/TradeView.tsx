import React, { useState } from 'react';
import { MarketItem, Position } from '../types';
import { ArrowUpRight, ArrowDownRight, Check, X, ShieldAlert } from 'lucide-react';

interface TradeViewProps {
  selectedMarket: MarketItem;
  markets: MarketItem[];
  positions: Position[];
  onPlaceOrder: (order: {
    symbol: string;
    type: 'BUY' | 'SELL';
    amount: number;
    price: number;
    leverage: number;
  }) => void;
  onClosePosition: (positionId: string) => void;
  initialSide?: 'BUY' | 'SELL';
}

export const TradeView: React.FC<TradeViewProps> = ({
  selectedMarket,
  markets,
  positions,
  onPlaceOrder,
  onClosePosition,
  initialSide = 'BUY'
}) => {
  const [side, setSide] = useState<'BUY' | 'SELL'>(initialSide);
  const [orderType, setOrderType] = useState<'MARKET' | 'LIMIT'>('MARKET');
  const [amount, setAmount] = useState<string>('0.1');
  const [limitPrice, setLimitPrice] = useState<string>(
    selectedMarket.price.toString()
  );
  const [leverage, setLeverage] = useState<number>(5);
  const [orderSuccessMsg, setOrderSuccessMsg] = useState<string | null>(null);

  const parsedAmount = parseFloat(amount) || 0;
  const executionPrice =
    orderType === 'LIMIT' ? parseFloat(limitPrice) || selectedMarket.price : selectedMarket.price;
  const totalValue = parsedAmount * executionPrice;
  const requiredMargin = totalValue / leverage;

  const handleOrderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (parsedAmount <= 0) return;

    onPlaceOrder({
      symbol: selectedMarket.symbol,
      type: side,
      amount: parsedAmount,
      price: executionPrice,
      leverage
    });

    setOrderSuccessMsg(
      `${side} order filled for ${parsedAmount} ${selectedMarket.symbol} at $${executionPrice.toFixed(selectedMarket.decimals || 2)}`
    );

    setTimeout(() => {
      setOrderSuccessMsg(null);
    }, 4000);
  };

  // Generate simulated orderbook bids and asks around current price
  const generateOrderBook = () => {
    const base = selectedMarket.price;
    const step = base * 0.0008;

    const asks = [
      { price: base + step * 4, amount: 1.42, total: 0 },
      { price: base + step * 3, amount: 2.15, total: 0 },
      { price: base + step * 2, amount: 0.88, total: 0 },
      { price: base + step * 1, amount: 3.50, total: 0 }
    ].reverse();

    const bids = [
      { price: base - step * 1, amount: 2.10, total: 0 },
      { price: base - step * 2, amount: 4.25, total: 0 },
      { price: base - step * 3, amount: 1.75, total: 0 },
      { price: base - step * 4, amount: 3.90, total: 0 }
    ];

    return { asks, bids };
  };

  const { asks, bids } = generateOrderBook();

  return (
    <div className="flex-1 flex flex-col bg-[#131722] pb-16 pt-12 min-h-screen text-[#e5e2e1] select-none">
      {/* Header bar */}
      <div className="bg-[#131722] border-b border-[#2A2E39] p-3 flex items-center justify-between">
        <div>
          <span className="font-mono-data text-base font-bold text-[#e5e2e1]">
            {selectedMarket.symbol} Terminal
          </span>
          <div className="text-xs text-[#868993] font-mono-data">
            Index: ${selectedMarket.price.toFixed(selectedMarket.decimals || 2)}
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-[10px] uppercase bg-[#1E222D] border border-[#2A2E39] px-2 py-1 rounded font-bold text-[#66dabf]">
            {leverage}x Cross
          </span>
        </div>
      </div>

      {orderSuccessMsg && (
        <div className="bg-[#00382e] text-[#66dabf] p-2.5 text-xs font-mono-data border-b border-[#66dabf]/30 flex items-center justify-between animate-fadeIn">
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-[#66dabf]" />
            <span>{orderSuccessMsg}</span>
          </div>
          <button onClick={() => setOrderSuccessMsg(null)}>
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Main Trading Area Grid */}
      <div className="p-2 grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Order Execution Form Panel */}
        <div className="bg-[#050505] border border-[#2A2E39] p-3 rounded flex flex-col gap-3">
          {/* Side Selector Tabs */}
          <div className="grid grid-cols-2 gap-1 p-0.5 bg-[#131722] rounded border border-[#2A2E39]">
            <button
              type="button"
              onClick={() => setSide('BUY')}
              className={`py-2 text-xs font-bold uppercase rounded transition-all ${
                side === 'BUY'
                  ? 'bg-[#20a28a] text-white shadow'
                  : 'text-[#868993] hover:text-[#e5e2e1]'
              }`}
            >
              Buy / Long
            </button>
            <button
              type="button"
              onClick={() => setSide('SELL')}
              className={`py-2 text-xs font-bold uppercase rounded transition-all ${
                side === 'SELL'
                  ? 'bg-[#da2237] text-white shadow'
                  : 'text-[#868993] hover:text-[#e5e2e1]'
              }`}
            >
              Sell / Short
            </button>
          </div>

          {/* Order Type Buttons */}
          <div className="flex items-center gap-2 text-xs font-mono-data">
            <button
              type="button"
              onClick={() => setOrderType('MARKET')}
              className={`px-3 py-1 rounded font-bold border transition-colors ${
                orderType === 'MARKET'
                  ? 'border-[#2962ff] text-[#2962ff] bg-[#1E222D]'
                  : 'border-[#2A2E39] text-[#868993]'
              }`}
            >
              Market
            </button>
            <button
              type="button"
              onClick={() => setOrderType('LIMIT')}
              className={`px-3 py-1 rounded font-bold border transition-colors ${
                orderType === 'LIMIT'
                  ? 'border-[#2962ff] text-[#2962ff] bg-[#1E222D]'
                  : 'border-[#2A2E39] text-[#868993]'
              }`}
            >
              Limit
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleOrderSubmit} className="flex flex-col gap-3">
            {orderType === 'LIMIT' && (
              <div>
                <label className="text-[10px] text-[#868993] uppercase font-bold tracking-wider mb-1 block">
                  Limit Price (USD)
                </label>
                <input
                  type="number"
                  step="any"
                  value={limitPrice}
                  onChange={(e) => setLimitPrice(e.target.value)}
                  className="w-full bg-[#131722] border border-[#2A2E39] focus:border-[#2962ff] rounded px-3 py-2 text-sm font-mono-data outline-none text-[#e5e2e1]"
                />
              </div>
            )}

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-[10px] text-[#868993] uppercase font-bold tracking-wider">
                  Amount
                </label>
                <span className="text-[10px] text-[#868993] font-mono-data">
                  Est. Value: ${totalValue.toFixed(2)}
                </span>
              </div>
              <input
                type="number"
                step="any"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-full bg-[#131722] border border-[#2A2E39] focus:border-[#2962ff] rounded px-3 py-2 text-sm font-mono-data outline-none text-[#e5e2e1]"
              />
            </div>

            {/* Quick Amount Buttons */}
            <div className="grid grid-cols-4 gap-1">
              {[0.1, 0.5, 1.0, 2.5].map((val) => (
                <button
                  type="button"
                  key={val}
                  onClick={() => setAmount(val.toString())}
                  className="py-1 bg-[#131722] hover:bg-[#1E222D] border border-[#2A2E39] rounded text-[10px] font-mono-data text-[#868993] hover:text-[#e5e2e1]"
                >
                  {val}
                </button>
              ))}
            </div>

            {/* Leverage Slider */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-[10px] text-[#868993] uppercase font-bold tracking-wider">
                  Leverage Multiplier
                </label>
                <span className="text-xs font-mono-data font-bold text-[#b6c4ff]">
                  {leverage}x
                </span>
              </div>
              <div className="grid grid-cols-5 gap-1">
                {[1, 2, 5, 10, 20].map((lev) => (
                  <button
                    type="button"
                    key={lev}
                    onClick={() => setLeverage(lev)}
                    className={`py-1 rounded text-xs font-mono-data font-bold border transition-colors ${
                      leverage === lev
                        ? 'border-[#2962ff] bg-[#2962ff] text-white'
                        : 'border-[#2A2E39] bg-[#131722] text-[#868993]'
                    }`}
                  >
                    {lev}x
                  </button>
                ))}
              </div>
            </div>

            {/* Margin Requirement Summary */}
            <div className="bg-[#131722] p-2.5 rounded border border-[#2A2E39] space-y-1.5 text-[11px] font-mono-data">
              <div className="flex justify-between text-[#868993]">
                <span>Required Margin:</span>
                <span className="text-[#e5e2e1] font-bold">
                  ${requiredMargin.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between text-[#868993]">
                <span>Max Position Limit:</span>
                <span className="text-[#e5e2e1]">$500,000.00</span>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className={`w-full py-3 rounded font-bold uppercase tracking-wider text-sm transition-all shadow-lg active:scale-95 ${
                side === 'BUY'
                  ? 'bg-[#20a28a] hover:bg-[#66dabf] text-white hover:text-black'
                  : 'bg-[#da2237] hover:bg-[#ffb4ab] text-white hover:text-black'
              }`}
            >
              {side} {selectedMarket.symbol}
            </button>
          </form>
        </div>

        {/* Order Book Mini View Panel */}
        <div className="bg-[#050505] border border-[#2A2E39] p-3 rounded flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-[#2A2E39] mb-2 text-[10px] font-bold text-[#868993] uppercase">
              <span>ORDER BOOK</span>
              <span>PRICE / SIZE</span>
            </div>

            {/* Asks (Sell) */}
            <div className="space-y-1 font-mono-data text-xs">
              {asks.map((ask, idx) => (
                <div
                  key={idx}
                  className="flex justify-between py-0.5 hover:bg-[#1E222D] px-1 rounded cursor-pointer"
                  onClick={() => setLimitPrice(ask.price.toString())}
                >
                  <span className="text-[#ffb4ab]">
                    {ask.price.toFixed(selectedMarket.decimals || 2)}
                  </span>
                  <span className="text-[#868993]">{ask.amount.toFixed(2)}</span>
                </div>
              ))}
            </div>

            {/* Current Price Divider */}
            <div className="my-2 py-1.5 bg-[#131722] border-y border-[#2A2E39] px-2 flex justify-between items-center font-mono-data">
              <span className="text-sm font-bold text-[#e5e2e1]">
                ${selectedMarket.price.toFixed(selectedMarket.decimals || 2)}
              </span>
              <span
                className={`text-[10px] px-1 rounded font-bold ${
                  selectedMarket.change24h >= 0
                    ? 'text-[#66dabf] bg-[#00201a]'
                    : 'text-[#ffb4ab] bg-[#410007]'
                }`}
              >
                {selectedMarket.change24h >= 0 ? '+' : ''}
                {selectedMarket.change24h.toFixed(2)}%
              </span>
            </div>

            {/* Bids (Buy) */}
            <div className="space-y-1 font-mono-data text-xs">
              {bids.map((bid, idx) => (
                <div
                  key={idx}
                  className="flex justify-between py-0.5 hover:bg-[#1E222D] px-1 rounded cursor-pointer"
                  onClick={() => setLimitPrice(bid.price.toString())}
                >
                  <span className="text-[#66dabf]">
                    {bid.price.toFixed(selectedMarket.decimals || 2)}
                  </span>
                  <span className="text-[#868993]">{bid.amount.toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="text-[10px] text-[#868993] border-t border-[#2A2E39] pt-2 mt-3 text-center font-mono-data">
            Click any order book row to set Limit Price
          </div>
        </div>
      </div>

      {/* Active Open Positions Table */}
      <div className="p-2">
        <div className="bg-[#050505] border border-[#2A2E39] rounded p-3">
          <div className="flex justify-between items-center pb-2 border-b border-[#2A2E39] mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#b6c4ff]">
              Active Positions ({positions.length})
            </span>
          </div>

          {positions.length === 0 ? (
            <div className="p-6 text-center text-xs text-[#868993] font-mono-data">
              No open positions. Use the order ticket above to place a trade.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse font-mono-data text-xs">
                <thead>
                  <tr className="border-b border-[#2A2E39] text-[#868993] text-[10px] uppercase">
                    <th className="py-2 px-2">Symbol</th>
                    <th className="py-2 px-2">Side</th>
                    <th className="py-2 px-2">Size</th>
                    <th className="py-2 px-2">Entry Price</th>
                    <th className="py-2 px-2">Current</th>
                    <th className="py-2 px-2 text-right">PnL (USD)</th>
                    <th className="py-2 px-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2A2E39]">
                  {positions.map((pos) => {
                    const isProfit = pos.pnl >= 0;
                    return (
                      <tr key={pos.id} className="hover:bg-[#131722]">
                        <td className="py-2.5 px-2 font-bold text-[#e5e2e1]">
                          {pos.symbol}
                        </td>
                        <td className="py-2.5 px-2">
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                              pos.type === 'BUY'
                                ? 'bg-[#00201a] text-[#66dabf]'
                                : 'bg-[#410007] text-[#ffb4ab]'
                            }`}
                          >
                            {pos.type} {pos.leverage}x
                          </span>
                        </td>
                        <td className="py-2.5 px-2 text-[#e5e2e1]">{pos.amount}</td>
                        <td className="py-2.5 px-2 text-[#868993]">
                          ${pos.entryPrice.toFixed(2)}
                        </td>
                        <td className="py-2.5 px-2 text-[#e5e2e1]">
                          ${pos.currentPrice.toFixed(2)}
                        </td>
                        <td
                          className={`py-2.5 px-2 text-right font-bold ${
                            isProfit ? 'text-[#66dabf]' : 'text-[#ffb4ab]'
                          }`}
                        >
                          {isProfit ? '+' : ''}${pos.pnl.toFixed(2)} (
                          {isProfit ? '+' : ''}
                          {pos.pnlPercent.toFixed(2)}%)
                        </td>
                        <td className="py-2.5 px-2 text-right">
                          <button
                            onClick={() => onClosePosition(pos.id)}
                            className="bg-[#2A2E39] hover:bg-[#da2237] text-white text-[10px] px-2 py-1 rounded transition-colors"
                          >
                            Close
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
