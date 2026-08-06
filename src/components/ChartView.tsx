import React, { useState, useMemo } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  ComposedChart,
  Line
} from 'recharts';
import { MarketItem, TimeInterval } from '../types';
import { ArrowUpRight, ArrowDownRight, Layers, RefreshCw } from 'lucide-react';

interface ChartViewProps {
  selectedMarket: MarketItem;
  onTradeClick: (type: 'BUY' | 'SELL') => void;
}

export const ChartView: React.FC<ChartViewProps> = ({
  selectedMarket,
  onTradeClick
}) => {
  const [interval, setInterval] = useState<TimeInterval>('1H');
  const [chartMode, setChartMode] = useState<'area' | 'candles'>('area');
  const [showMA, setShowMA] = useState(true);

  const isPositive = selectedMarket.change24h >= 0;

  // Generate realistic OHLC / series chart data based on selected market and interval
  const chartData = useMemo(() => {
    const pointsCount = interval === '1M' ? 30 : interval === '1D' ? 24 : 40;
    const basePrice = selectedMarket.price;
    const volatility = basePrice * 0.012;
    const result = [];

    let current = basePrice * (1 - selectedMarket.change24h / 100);

    for (let i = 0; i < pointsCount; i++) {
      const timeLabel =
        interval === '1D'
          ? `${i}:00`
          : interval === '1W'
          ? `Day ${i + 1}`
          : `${i * 2}m`;

      const delta = (Math.random() - 0.48) * volatility;
      current += delta;
      const open = current;
      const close = current + (Math.random() - 0.49) * (volatility * 0.5);
      const high = Math.max(open, close) + Math.random() * (volatility * 0.4);
      const low = Math.min(open, close) - Math.random() * (volatility * 0.4);
      const volume = Math.floor(Math.random() * 50000 + 10000);

      result.push({
        time: timeLabel,
        price: parseFloat(close.toFixed(selectedMarket.decimals || 2)),
        open: parseFloat(open.toFixed(selectedMarket.decimals || 2)),
        high: parseFloat(high.toFixed(selectedMarket.decimals || 2)),
        low: parseFloat(low.toFixed(selectedMarket.decimals || 2)),
        close: parseFloat(close.toFixed(selectedMarket.decimals || 2)),
        volume,
        ma20: parseFloat(
          (close * (1 + (Math.sin(i / 3) * 0.005))).toFixed(selectedMarket.decimals || 2)
        )
      });
    }

    // Force the last point to equal selectedMarket.price
    if (result.length > 0) {
      result[result.length - 1].price = selectedMarket.price;
      result[result.length - 1].close = selectedMarket.price;
    }

    return result;
  }, [selectedMarket, interval]);

  const intervals: TimeInterval[] = ['1M', '5M', '15M', '1H', '4H', '1D', '1W'];

  const formatPrice = (val: number) => {
    return val.toLocaleString('en-US', {
      minimumFractionDigits: selectedMarket.decimals || 2,
      maximumFractionDigits: selectedMarket.decimals || 2
    });
  };

  return (
    <div className="flex-1 flex flex-col bg-[#131722] pb-16 pt-12 min-h-screen select-none">
      {/* Ticker Header Summary */}
      <div className="bg-[#131722] border-b border-[#2A2E39] p-3 flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-mono-data text-lg font-bold text-[#e5e2e1]">
              {selectedMarket.symbol}
            </span>
            <span className="text-xs text-[#868993] bg-[#1E222D] px-2 py-0.5 rounded border border-[#2A2E39]">
              {selectedMarket.category}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setShowMA(!showMA)}
              className={`text-[10px] px-2 py-1 rounded font-bold uppercase transition-colors border ${
                showMA
                  ? 'bg-[#1E222D] border-[#2962ff] text-[#2962ff]'
                  : 'bg-[#1E222D] border-[#2A2E39] text-[#868993]'
              }`}
            >
              MA (20)
            </button>
            <button
              onClick={() =>
                setChartMode(chartMode === 'area' ? 'candles' : 'area')
              }
              className="p-1.5 bg-[#1E222D] border border-[#2A2E39] text-[#b6c4ff] hover:text-white rounded"
              title="Toggle Chart View"
            >
              <Layers className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Live Price & Stats */}
        <div className="flex items-baseline justify-between">
          <div className="flex items-baseline gap-2">
            <span className="font-mono-data text-2xl font-bold text-[#e5e2e1]">
              ${formatPrice(selectedMarket.price)}
            </span>
            <span
              className={`font-mono-data text-xs font-semibold flex items-center px-1.5 py-0.5 rounded ${
                isPositive
                  ? 'text-[#66dabf] bg-[#00201a]'
                  : 'text-[#ffb4ab] bg-[#410007]'
              }`}
            >
              {isPositive ? (
                <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" />
              ) : (
                <ArrowDownRight className="w-3.5 h-3.5 mr-0.5" />
              )}
              {isPositive ? '+' : ''}
              {selectedMarket.change24h.toFixed(2)}%
            </span>
          </div>

          <div className="text-right font-mono-data text-[11px] text-[#868993]">
            24h Vol: <span className="text-[#e5e2e1]">{selectedMarket.volume24h}</span>
          </div>
        </div>

        {/* OHLC Bar */}
        <div className="grid grid-cols-4 gap-2 pt-1 border-t border-[#2A2E39]/50 text-[10px] font-mono-data text-[#868993]">
          <div>
            High: <span className="text-[#66dabf]">${formatPrice(selectedMarket.high24h)}</span>
          </div>
          <div>
            Low: <span className="text-[#ffb4ab]">${formatPrice(selectedMarket.low24h)}</span>
          </div>
          <div>
            Change: <span className={isPositive ? 'text-[#66dabf]' : 'text-[#ffb4ab]'}>
              ${selectedMarket.change24hAmount >= 0 ? '+' : ''}{selectedMarket.change24hAmount.toFixed(selectedMarket.decimals || 2)}
            </span>
          </div>
          <div className="text-right">
            Spread: <span className="text-[#e5e2e1]">0.01%</span>
          </div>
        </div>
      </div>

      {/* Interval Selector Bar */}
      <div className="flex items-center justify-between px-3 py-1.5 bg-[#050505] border-b border-[#2A2E39]">
        <div className="flex items-center gap-1 overflow-x-auto scrollbar-hide">
          {intervals.map((item) => (
            <button
              key={item}
              onClick={() => setInterval(item)}
              className={`px-2.5 py-1 text-[11px] font-mono-data font-bold rounded transition-colors ${
                interval === item
                  ? 'bg-[#2962ff] text-white'
                  : 'text-[#868993] hover:text-[#e5e2e1] hover:bg-[#1E222D]'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {/* Main Technical Chart Container */}
      <div className="flex-1 min-h-[320px] max-h-[460px] p-2 relative bg-[#0e0e0e]">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="chartGradientUp" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#66dabf" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#66dabf" stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="chartGradientDown" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ffb4ab" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#ffb4ab" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="time"
              stroke="#434656"
              tick={{ fill: '#868993', fontSize: 10, fontFamily: 'JetBrains Mono' }}
              tickLine={false}
              axisLine={{ stroke: '#2A2E39' }}
            />
            <YAxis
              domain={['auto', 'auto']}
              orientation="right"
              stroke="#434656"
              tick={{ fill: '#868993', fontSize: 10, fontFamily: 'JetBrains Mono' }}
              tickLine={false}
              axisLine={{ stroke: '#2A2E39' }}
              tickFormatter={(v) =>
                v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v.toFixed(selectedMarket.decimals || 2)
              }
            />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload;
                  return (
                    <div className="bg-[#1E222D] border border-[#2A2E39] p-2 rounded shadow-xl text-xs font-mono-data space-y-1">
                      <div className="text-[#868993]">{data.time}</div>
                      <div className="text-[#e5e2e1]">
                        Price: <span className="font-bold">${data.price}</span>
                      </div>
                      {showMA && (
                        <div className="text-[#b6c4ff]">
                          MA(20): ${data.ma20}
                        </div>
                      )}
                      <div className="text-[#868993]">Vol: {data.volume.toLocaleString()}</div>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Area
              type="monotone"
              dataKey="price"
              stroke={isPositive ? '#66dabf' : '#ffb4ab'}
              strokeWidth={2}
              fillOpacity={1}
              fill={isPositive ? 'url(#chartGradientUp)' : 'url(#chartGradientDown)'}
            />
            {showMA && (
              <Line
                type="monotone"
                dataKey="ma20"
                stroke="#2962ff"
                strokeWidth={1.5}
                dot={false}
              />
            )}
            <Bar dataKey="volume" yAxisId={1} fill="#2A2E39" opacity={0.3} />
            <YAxis yAxisId={1} hide />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Execution Action Footer */}
      <div className="p-3 bg-[#131722] border-t border-[#2A2E39] grid grid-cols-2 gap-3 mt-auto">
        <button
          onClick={() => onTradeClick('BUY')}
          className="w-full bg-[#00382e] hover:bg-[#20a28a] text-[#66dabf] hover:text-white border border-[#66dabf]/30 font-bold py-3 px-4 rounded text-sm uppercase tracking-wider transition-all flex items-center justify-center gap-2 active:scale-95"
        >
          <span>BUY / LONG</span>
        </button>
        <button
          onClick={() => onTradeClick('SELL')}
          className="w-full bg-[#680010] hover:bg-[#da2237] text-[#ffb4ab] hover:text-white border border-[#ffb4ab]/30 font-bold py-3 px-4 rounded text-sm uppercase tracking-wider transition-all flex items-center justify-center gap-2 active:scale-95"
        >
          <span>SELL / SHORT</span>
        </button>
      </div>
    </div>
  );
};
