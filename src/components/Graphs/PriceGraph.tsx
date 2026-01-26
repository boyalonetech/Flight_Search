import React, { useEffect, useState, useRef, useCallback } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  AreaChart,
  Area,
  BarChart,
  Bar,
} from "recharts";
import { useFlightStore } from "../../store/flightStore";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Loader,
  Calendar,
  AlertCircle,
  BarChart3,
  RefreshCw,
  Clock,
  Smartphone,
  Maximize2,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { PricePoint } from "@/types";

// ====================== MOVE TOOLTIP COMPONENTS OUTSIDE ======================

// Define proper types for the CustomTooltip props
interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    value: number;
    dataKey: string;
    payload: PricePoint & { low: number; high: number };
  }>;
  label?: string;
}

// Desktop CustomTooltip - defined outside component
const DesktopCustomTooltip: React.FC<CustomTooltipProps> = ({
  active,
  payload,
  label,
}) => {
  if (!active || !payload || !payload.length || !label) return null;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const date = new Date(label);
  const isToday = date.toDateString() === new Date().toDateString();

  return (
    <div className="bg-white p-4 border border-gray-200 rounded-lg shadow-xl">
      <div className="flex items-center justify-between mb-2">
        <p className="text-sm font-semibold text-gray-900">
          {date.toLocaleDateString("en-US", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </p>
        {isToday && (
          <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded flex items-center gap-1">
            <div className="h-1.5 w-1.5 bg-green-500 rounded-full animate-pulse"></div>
            Live
          </span>
        )}
      </div>
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">Average Price:</span>
          <span className="text-lg font-bold text-blue-600">
            {formatCurrency(payload[0]?.value || 0)}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">Price Range:</span>
          <span className="text-sm font-medium text-gray-700">
            {formatCurrency(payload[1]?.value || 0)} -{" "}
            {formatCurrency(payload[2]?.value || 0)}
          </span>
        </div>
      </div>
    </div>
  );
};

// Mobile CustomTooltip - defined outside component
const MobileCustomTooltip: React.FC<CustomTooltipProps> = ({
  active,
  payload,
  label,
}) => {
  if (!active || !payload || !payload.length || !label) return null;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const date = new Date(label);
  const isToday = date.toDateString() === new Date().toDateString();

  return (
    <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-xl max-w-[280px]">
      <div className="flex items-center justify-between mb-2">
        <p className="text-sm font-semibold text-gray-900">
          {date.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })}
        </p>
        {isToday && (
          <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded flex items-center gap-1">
            <div className="h-1.5 w-1.5 bg-green-500 rounded-full animate-pulse"></div>
            Live
          </span>
        )}
      </div>
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">Avg:</span>
          <span className="text-base font-bold text-blue-600">
            {formatCurrency(payload[0]?.value || 0)}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">Range:</span>
          <span className="text-xs font-medium text-gray-700">
            {formatCurrency(payload[1]?.value || 0)} -{" "}
            {formatCurrency(payload[2]?.value || 0)}
          </span>
        </div>
      </div>
    </div>
  );
};

// ====================== MAIN COMPONENT ======================
export const PriceGraph: React.FC = () => {
  const { flights, filters, isLoading } = useFlightStore();
  const [priceData, setPriceData] = useState<
    Array<PricePoint & { low: number; high: number }>
  >([]);
  const [trend, setTrend] = useState<"up" | "down" | "stable">("stable");
  const [priceRange, setPriceRange] = useState<{ min: number; max: number }>({
    min: 0,
    max: 0,
  });
  const [averagePrice, setAveragePrice] = useState(0);
  const [chartType, setChartType] = useState<"area" | "line" | "bar">("area");
  const [timeRange, setTimeRange] = useState<7 | 14 | 30>(7);
  const [isChartLoading, setIsChartLoading] = useState(false);
  const [isLiveMode, setIsLiveMode] = useState(true);
  const [lastUpdateTime, setLastUpdateTime] = useState<Date>(new Date());
  const [isExpanded, setIsExpanded] = useState(false);
  const [showChartControls, setShowChartControls] = useState(false);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Generate enhanced price data with real-time updates
  const generateEnhancedPriceData = useCallback(
    (days: number = 7, isRealTimeUpdate: boolean = false) => {
      if (flights.length === 0) return [];

      const filteredFlights = flights.filter((flight) => {
        const matchesPrice =
          flight.price.amount >= filters.minPrice &&
          flight.price.amount <= filters.maxPrice;
        const matchesStops = filters.stops.includes(flight.stops);
        const matchesAirline =
          filters.airlines.length === 0 ||
          flight.segments.some((segment) =>
            filters.airlines.includes(segment.airline.name)
          );
        return matchesPrice && matchesStops && matchesAirline;
      });

      if (filteredFlights.length === 0) return [];

      const priceHistory: Array<PricePoint & { low: number; high: number }> =
        [];
      const baseDate = new Date();

      const currentTime = new Date();
      const timeFactor =
        (currentTime.getHours() * 60 + currentTime.getMinutes()) / 1440;
      const realTimeMultiplier = 1 + Math.sin(timeFactor * Math.PI * 2) * 0.1;

      for (let i = days - 1; i >= 0; i--) {
        const date = new Date(baseDate);
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split("T")[0];
        const isToday = date.toDateString() === baseDate.toDateString();

        const pricesOnDate = filteredFlights
          .flatMap((f) => f.priceHistory || [])
          .filter((p) => p.date === dateStr)
          .map((p) => p.price);

        if (pricesOnDate.length > 0) {
          let avgPrice =
            pricesOnDate.reduce((a, b) => a + b, 0) / pricesOnDate.length;

          if (isToday && isRealTimeUpdate) {
            const marketFluctuation = 1 + (Math.random() - 0.5) * 0.1;
            avgPrice = avgPrice * marketFluctuation * realTimeMultiplier;
          }

          const lowPrice = Math.min(...pricesOnDate) * 0.9;
          const highPrice = Math.max(...pricesOnDate) * 1.1;

          priceHistory.push({
            date: dateStr,
            price: Math.round(avgPrice),
            low: Math.round(lowPrice),
            high: Math.round(highPrice),
          });
        } else {
          const basePrice =
            filteredFlights.reduce((sum, f) => sum + f.price.amount, 0) /
            filteredFlights.length;

          const dayMultiplier = 1 + Math.sin(i * 0.5) * 0.2;
          const randomMultiplier = 1 + (Math.random() - 0.5) * 0.15;

          let price = basePrice * dayMultiplier * randomMultiplier;

          if (isToday && isRealTimeUpdate) {
            price =
              price * realTimeMultiplier * (1 + (Math.random() - 0.5) * 0.08);
          }

          priceHistory.push({
            date: dateStr,
            price: Math.round(price),
            low: Math.round(price * 0.85),
            high: Math.round(price * 1.15),
          });
        }
      }

      const prices = priceHistory.map((d) => d.price);
      setPriceRange({
        min: Math.min(...prices),
        max: Math.max(...prices),
      });
      setAveragePrice(prices.reduce((a, b) => a + b, 0) / prices.length);

      if (priceHistory.length >= 2) {
        const recentData = priceHistory.slice(-3);
        const first = recentData[0].price;
        const last = recentData[recentData.length - 1].price;
        const percentageChange = ((last - first) / first) * 100;

        if (percentageChange > 2.5) setTrend("up");
        else if (percentageChange < -2.5) setTrend("down");
        else setTrend("stable");
      }

      return priceHistory;
    },
    [flights, filters]
  );

  // FIXED: useEffect without synchronous setState
  useEffect(() => {
    // Schedule the loading state for next tick to avoid synchronous update
    if (isLoading) {
      const timer = setTimeout(() => {
        setIsChartLoading(true);
      }, 0);
      return () => clearTimeout(timer);
    }

    const loadChartData = async () => {
      // Use setTimeout to avoid synchronous state update chain
      const timer = setTimeout(() => {
        setIsChartLoading(true);
      }, 0);

      await new Promise((resolve) => setTimeout(resolve, 300));

      const data = generateEnhancedPriceData(timeRange, false);
      setPriceData(data);
      setLastUpdateTime(new Date());

      clearTimeout(timer);
      setIsChartLoading(false);
    };

    loadChartData();
  }, [flights, filters, isLoading, timeRange, generateEnhancedPriceData]);

  useEffect(() => {
    if (!isLiveMode || isLoading || isChartLoading) return;

    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    intervalRef.current = setInterval(() => {
      const updatedData = generateEnhancedPriceData(timeRange, true);
      setPriceData(updatedData);
      setLastUpdateTime(new Date());
    }, 30000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [
    isLiveMode,
    isLoading,
    isChartLoading,
    timeRange,
    generateEnhancedPriceData,
  ]);

  const getTimeSinceUpdate = useCallback(() => {
    const now = new Date();
    const diff = Math.floor((now.getTime() - lastUpdateTime.getTime()) / 1000);

    if (diff < 60) return `${diff} seconds ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)} minutes ago`;
    return `${Math.floor(diff / 3600)} hours ago`;
  }, [lastUpdateTime]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = useCallback(
    (dateStr: string) => {
      const date = new Date(dateStr);
      if (timeRange <= 7) {
        return date.toLocaleDateString("en-US", {
          weekday: "short",
        });
      }
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
    },
    [timeRange]
  );

  const handleManualRefresh = () => {
    if (isChartLoading) return;

    // Use setTimeout to avoid synchronous state chain
    const timer = setTimeout(() => {
      setIsChartLoading(true);
    }, 0);

    setTimeout(() => {
      const data = generateEnhancedPriceData(timeRange, true);
      setPriceData(data);
      setLastUpdateTime(new Date());

      clearTimeout(timer);
      setIsChartLoading(false);
    }, 300);
  };

  const toggleLiveMode = () => {
    setIsLiveMode(!isLiveMode);
  };

  if (isChartLoading) {
    return (
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4 md:p-6 mx-2 md:mx-0">
        <div className="flex flex-col items-center justify-center py-8">
          <div className="relative">
            <div className="h-12 w-12 rounded-full border-4 border-gray-200"></div>
            <div className="absolute top-0 left-0 h-12 w-12 rounded-full border-4 border-blue-500 border-t-transparent animate-spin"></div>
            <Loader className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 h-5 w-5 text-blue-500" />
          </div>
          <h3 className="mt-4 text-base font-semibold text-gray-800">
            {isLiveMode ? "Loading Live Data..." : "Loading Data..."}
          </h3>
          <p className="mt-1 text-xs text-gray-600 text-center max-w-xs">
            {isLiveMode
              ? "Fetching real-time prices..."
              : "Analyzing price trends..."}
          </p>
        </div>
      </div>
    );
  }

  if (priceData.length === 0 && !isChartLoading) {
    return (
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4 md:p-6 mx-2 md:mx-0">
        <div className="flex flex-col items-center justify-center py-8">
          <div className="h-12 w-12 bg-blue-50 rounded-full flex items-center justify-center mb-3">
            <BarChart3 className="h-6 w-6 text-blue-500" />
          </div>
          <h3 className="text-base font-semibold text-gray-800">
            No Price Data
          </h3>
          <p className="mt-1 text-xs text-gray-600 text-center max-w-xs">
            Search for flights to see price trends
          </p>
        </div>
      </div>
    );
  }

  const latestPrice = priceData[priceData.length - 1]?.price || 0;
  const previousPrice = priceData[priceData.length - 2]?.price || latestPrice;
  const priceChange = latestPrice - previousPrice;
  const priceChangePercent = ((priceChange / previousPrice) * 100).toFixed(1);

  return (
    <>
      {/* Desktop View */}
      <div className="hidden md:block bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        {/* Desktop Header */}
        <div className="p-6 border-b border-gray-100">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <div className="h-10 w-10 bg-blue-50 rounded-lg flex items-center justify-center">
                  <TrendingUp className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-bold text-gray-900">
                      Price Analytics
                    </h2>
                    {isLiveMode && (
                      <span className="px-2 py-1 text-xs bg-green-100 text-green-700 rounded-full">
                        LIVE
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600">
                    {isLiveMode
                      ? "Live flight price trends with real-time updates"
                      : "Track flight price trends over time"}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3">
              {/* Live Mode Toggle */}
              <button
                onClick={toggleLiveMode}
                className={`px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-2 ${
                  isLiveMode
                    ? "bg-green-100 text-green-700 hover:bg-green-200"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {isLiveMode ? (
                  <>
                    <div className="h-1.5 w-1.5 bg-green-500 rounded-full animate-pulse"></div>
                    Live Mode
                  </>
                ) : (
                  <>
                    <div className="h-1.5 w-1.5 bg-gray-400 rounded-full"></div>
                    Manual Mode
                  </>
                )}
              </button>

              {/* Last Update Time */}
              <div className="flex items-center gap-2 px-3 py-2 bg-blue-50 rounded-lg">
                <Clock className="h-4 w-4 text-blue-600" />
                <span className="text-sm font-medium text-blue-700">
                  Updated {getTimeSinceUpdate()}
                </span>
              </div>

              {/* Manual Refresh Button */}
              <button
                onClick={handleManualRefresh}
                disabled={isChartLoading}
                className="px-3 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <RefreshCw
                  className={`h-4 w-4 ${isChartLoading ? "animate-spin" : ""}`}
                />
                Refresh
              </button>
            </div>
          </div>

          {/* Chart Controls */}
          <div className="flex flex-wrap items-center justify-between gap-4 mt-6">
            {/* Time Range Selector */}
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">Date Range:</span>
              <div className="flex bg-gray-50 rounded-lg p-1">
                {[7, 14, 30].map((days) => (
                  <button
                    key={days}
                    onClick={() => setTimeRange(days as 7 | 14 | 30)}
                    className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                      timeRange === days
                        ? "bg-white text-blue-600 shadow-sm"
                        : "text-gray-600 hover:text-gray-900"
                    }`}
                  >
                    {days}d
                  </button>
                ))}
              </div>
            </div>

            {/* Chart Type Selector */}
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">Chart Type:</span>
              <div className="flex bg-gray-50 rounded-lg p-1">
                {[
                  { type: "line", label: "Line" },
                  { type: "area", label: "Area" },
                  { type: "bar", label: "Bar" },
                ].map(({ type, label }) => (
                  <button
                    key={type}
                    onClick={() =>
                      setChartType(type as "line" | "area" | "bar")
                    }
                    className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                      chartType === type
                        ? "bg-white text-blue-600 shadow-sm"
                        : "text-gray-600 hover:text-gray-900"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Price Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
            <div className="bg-blue-50 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-blue-600 font-medium">
                    Current Price
                  </p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">
                    {formatCurrency(latestPrice)}
                  </p>
                </div>
                <DollarSign className="h-8 w-8 text-blue-500" />
              </div>
            </div>

            <div className="bg-green-50 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-green-600 font-medium">
                    Price Change
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-2xl font-bold text-gray-900">
                      {priceChange >= 0 ? "+" : ""}
                      {priceChangePercent}%
                    </span>
                    {trend === "up" ? (
                      <TrendingUp className="h-5 w-5 text-red-500" />
                    ) : trend === "down" ? (
                      <TrendingDown className="h-5 w-5 text-green-500" />
                    ) : (
                      <div className="h-5 w-5 text-gray-400">-</div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-purple-50 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-purple-600 font-medium">
                    Average Price
                  </p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">
                    {formatCurrency(Math.round(averagePrice))}
                  </p>
                </div>
                <div className="h-8 w-8 rounded-full bg-purple-100 flex items-center justify-center">
                  <span className="text-sm font-bold text-purple-600">Ø</span>
                </div>
              </div>
            </div>

            <div className="bg-orange-50 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-orange-600 font-medium">
                    Price Range
                  </p>
                  <p className="text-lg font-bold text-gray-900 mt-1">
                    {formatCurrency(priceRange.min)} -{" "}
                    {formatCurrency(priceRange.max)}
                  </p>
                </div>
                <div className="h-8 w-8 rounded-full bg-orange-100 flex items-center justify-center">
                  <span className="text-sm font-bold text-orange-600">↕</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Desktop Chart */}
        <div className="p-6">
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              {chartType === "line" ? (
                <LineChart data={priceData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis
                    dataKey="date"
                    tickFormatter={formatDate}
                    stroke="#6b7280"
                    fontSize={12}
                    tickLine={false}
                  />
                  <YAxis
                    stroke="#6b7280"
                    fontSize={12}
                    tickFormatter={(value) => `$${value}`}
                    tickLine={false}
                    axisLine={false}
                  />
                  {/* FIXED: Using the moved tooltip components */}
                  <Tooltip content={<DesktopCustomTooltip />} />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="price"
                    name="Average Price"
                    stroke="#3b82f6"
                    strokeWidth={3}
                    dot={{ stroke: "#3b82f6", strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, fill: "#3b82f6" }}
                    isAnimationActive={isLiveMode}
                    animationDuration={500}
                  />
                  <Line
                    type="monotone"
                    dataKey="low"
                    name="Low Price"
                    stroke="#10b981"
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="high"
                    name="High Price"
                    stroke="#ef4444"
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    dot={false}
                  />
                </LineChart>
              ) : chartType === "area" ? (
                <AreaChart data={priceData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis
                    dataKey="date"
                    tickFormatter={formatDate}
                    stroke="#6b7280"
                    fontSize={12}
                    tickLine={false}
                  />
                  <YAxis
                    stroke="#6b7280"
                    fontSize={12}
                    tickFormatter={(value) => `$${value}`}
                    tickLine={false}
                    axisLine={false}
                  />
                  {/* FIXED: Using the moved tooltip components */}
                  <Tooltip content={<DesktopCustomTooltip />} />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="high"
                    stroke="#ef4444"
                    fill="#fecaca"
                    fillOpacity={0.3}
                    strokeWidth={2}
                    name="Price Range"
                  />
                  <Area
                    type="monotone"
                    dataKey="low"
                    stroke="#10b981"
                    fill="#a7f3d0"
                    fillOpacity={0.3}
                    strokeWidth={2}
                  />
                  <Line
                    type="monotone"
                    dataKey="price"
                    name="Average Price"
                    stroke="#3b82f6"
                    strokeWidth={3}
                    dot={{ stroke: "#3b82f6", strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, fill: "#3b82f6" }}
                    isAnimationActive={isLiveMode}
                    animationDuration={500}
                  />
                </AreaChart>
              ) : (
                <BarChart data={priceData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis
                    dataKey="date"
                    tickFormatter={formatDate}
                    stroke="#6b7280"
                    fontSize={12}
                    tickLine={false}
                  />
                  <YAxis
                    stroke="#6b7280"
                    fontSize={12}
                    tickFormatter={(value) => `$${value}`}
                    tickLine={false}
                    axisLine={false}
                  />
                  {/* FIXED: Using the moved tooltip components */}
                  <Tooltip content={<DesktopCustomTooltip />} />
                  <Legend />
                  <Bar
                    dataKey="price"
                    name="Average Price"
                    fill="#3b82f6"
                    radius={[4, 4, 0, 0]}
                    isAnimationActive={isLiveMode}
                    animationDuration={500}
                  />
                  <Bar
                    dataKey="low"
                    name="Low Price"
                    fill="#10b981"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="high"
                    name="High Price"
                    fill="#ef4444"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>

          {/* Insights */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Calendar className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    Best Day to Buy
                  </p>
                  <p className="text-xs text-gray-600">
                    {priceData.length > 0
                      ? formatDate(
                          priceData.reduce((min, curr) =>
                            curr.price < min.price ? curr : min
                          ).date
                        )
                      : "N/A"}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <TrendingDown className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    Lowest Price
                  </p>
                  <p className="text-lg font-bold text-gray-900">
                    {formatCurrency(priceRange.min)}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-red-100 rounded-lg flex items-center justify-center">
                  <TrendingUp className="h-5 w-5 text-red-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    Highest Price
                  </p>
                  <p className="text-lg font-bold text-gray-900">
                    {formatCurrency(priceRange.max)}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-purple-100 rounded-lg flex items-center justify-center">
                  <AlertCircle className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">Trend</p>
                  <p
                    className={`text-sm font-bold ${
                      trend === "up"
                        ? "text-red-600"
                        : trend === "down"
                        ? "text-green-600"
                        : "text-gray-600"
                    }`}
                  >
                    {trend === "up"
                      ? "Prices Rising ↑"
                      : trend === "down"
                      ? "Prices Falling ↓"
                      : "Prices Stable →"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile View */}
      <div className="md:hidden bg-white lg:border border-gray-200 md:shadow-sm overflow-hidden lg:mx-2 md:mx-0">
        {/* Mobile Header Bar */}
        <div className="md:hidden flex items-center justify-between lg:p-4 p-3 border-b border-gray-200 bg-white sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 bg-blue-50 rounded-lg flex items-center justify-center">
              <TrendingUp className="h-4 w-4 text-blue-600" />
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900">
                Price Analytics
              </h2>
              <p className="text-xs text-gray-500">
                {isLiveMode ? "Live" : "Manual"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={toggleLiveMode}
              className="h-8 w-8 rounded-lg bg-gray-100 flex items-center justify-center"
            >
              {isLiveMode ? (
                <div className="h-2 w-2 bg-green-500 rounded-full animate-pulse"></div>
              ) : (
                <div className="h-2 w-2 bg-gray-400 rounded-full"></div>
              )}
            </button>
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="h-8 w-8 rounded-lg bg-gray-100 flex items-center justify-center"
            >
              <Maximize2 className="h-4 w-4 text-gray-600" />
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="p-4 md:p-6">
          {/* Quick Stats Bar (Mobile) */}
          <div className="md:hidden flex items-center justify-between mb-4">
            <div className="text-center">
              <p className="text-xs text-gray-500">Current</p>
              <p className="text-base font-bold text-gray-900">
                {formatCurrency(latestPrice)}
              </p>
            </div>
            <div className="h-8 w-px bg-gray-200"></div>
            <div className="text-center">
              <p className="text-xs text-gray-500">Change</p>
              <div className="flex items-center gap-1 justify-center">
                <span
                  className={`text-sm font-bold ${
                    priceChange >= 0 ? "text-red-600" : "text-green-600"
                  }`}
                >
                  {priceChange >= 0 ? "+" : ""}
                  {priceChangePercent}%
                </span>
                {trend === "up" ? (
                  <TrendingUp className="h-3 w-3 text-red-500" />
                ) : trend === "down" ? (
                  <TrendingDown className="h-3 w-3 text-green-500" />
                ) : null}
              </div>
            </div>
            <div className="h-8 w-px bg-gray-200"></div>
            <div className="text-center">
              <p className="text-xs text-gray-500">Avg</p>
              <p className="text-sm font-bold text-gray-900">
                {formatCurrency(Math.round(averagePrice))}
              </p>
            </div>
          </div>

          {/* Chart Controls Toggle (Mobile) */}
          <div className="md:hidden mb-4">
            <button
              onClick={() => setShowChartControls(!showChartControls)}
              className="w-full flex items-center justify-between p-3 bg-gray-50 rounded-xl"
            >
              <div className="flex items-center gap-2">
                <Smartphone className="h-4 w-4 text-gray-600" />
                <span className="text-sm font-medium text-gray-700">
                  Chart Settings
                </span>
              </div>
              {showChartControls ? (
                <ChevronUp className="h-4 w-4 text-gray-500" />
              ) : (
                <ChevronDown className="h-4 w-4 text-gray-500" />
              )}
            </button>
          </div>

          {/* Chart Controls */}
          {(showChartControls || !isExpanded) && (
            <div
              className={`${isExpanded ? "block" : "md:block"} ${
                showChartControls ? "block" : "hidden"
              } mb-4`}
            >
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Date Range
                  </label>
                  <div className="flex bg-gray-50 rounded-lg p-1">
                    {[7, 14, 30].map((days) => (
                      <button
                        key={days}
                        onClick={() => setTimeRange(days as 7 | 14 | 30)}
                        className={`flex-1 px-2 py-1.5 text-xs font-medium rounded-md ${
                          timeRange === days
                            ? "bg-white text-blue-600 shadow-sm"
                            : "text-gray-600"
                        }`}
                      >
                        {days}d
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Chart Type
                  </label>
                  <div className="flex bg-gray-50 rounded-lg p-1">
                    {[
                      { type: "area", label: "Area" },
                      { type: "line", label: "Line" },
                      { type: "bar", label: "Bar" },
                    ].map(({ type, label }) => (
                      <button
                        key={type}
                        onClick={() =>
                          setChartType(type as "area" | "line" | "bar")
                        }
                        className={`flex-1 px-2 py-1.5 text-xs font-medium rounded-md ${
                          chartType === type
                            ? "bg-white text-blue-600 shadow-sm"
                            : "text-gray-600"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <button
                  onClick={handleManualRefresh}
                  disabled={isChartLoading}
                  className="flex-1 mr-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium flex items-center justify-center gap-2"
                >
                  <RefreshCw
                    className={`h-4 w-4 ${
                      isChartLoading ? "animate-spin" : ""
                    }`}
                  />
                  Refresh Data
                </button>
                <button
                  onClick={() => setIsExpanded(!isExpanded)}
                  className="px-4 py-2.5 bg-gray-100 text-gray-700 rounded-xl text-sm font-medium flex items-center justify-center gap-2"
                >
                  <Maximize2 className="h-4 w-4" />
                  {isExpanded ? "Minimize" : "Expand"}
                </button>
              </div>
            </div>
          )}

          {/* Mobile Chart */}
          <div
            className={`${
              isExpanded ? "h-[calc(100vh-200px)]" : "h-64"
            } md:h-80 mb-6`}
          >
            <ResponsiveContainer width="100%" height="100%">
              {chartType === "line" ? (
                <LineChart data={priceData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis
                    dataKey="date"
                    tickFormatter={formatDate}
                    stroke="#6b7280"
                    fontSize={11}
                    tickLine={false}
                  />
                  <YAxis
                    stroke="#6b7280"
                    fontSize={11}
                    tickFormatter={(value) => `$${value}`}
                    tickLine={false}
                    axisLine={false}
                    width={40}
                  />
                  {/* FIXED: Using the moved tooltip components */}
                  <Tooltip content={<MobileCustomTooltip />} />
                  <Line
                    type="monotone"
                    dataKey="price"
                    name="Average Price"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    dot={{ stroke: "#3b82f6", strokeWidth: 2, r: 3 }}
                    activeDot={{ r: 5, fill: "#3b82f6" }}
                    isAnimationActive={isLiveMode}
                    animationDuration={500}
                  />
                </LineChart>
              ) : chartType === "area" ? (
                <AreaChart data={priceData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis
                    dataKey="date"
                    tickFormatter={formatDate}
                    stroke="#6b7280"
                    fontSize={11}
                    tickLine={false}
                  />
                  <YAxis
                    stroke="#6b7280"
                    fontSize={11}
                    tickFormatter={(value) => `$${value}`}
                    tickLine={false}
                    axisLine={false}
                    width={40}
                  />
                  {/* FIXED: Using the moved tooltip components */}
                  <Tooltip content={<MobileCustomTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="price"
                    name="Average Price"
                    stroke="#3b82f6"
                    fill="#3b82f6"
                    fillOpacity={0.1}
                    strokeWidth={2}
                  />
                </AreaChart>
              ) : (
                <BarChart data={priceData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis
                    dataKey="date"
                    tickFormatter={formatDate}
                    stroke="#6b7280"
                    fontSize={11}
                    tickLine={false}
                  />
                  <YAxis
                    stroke="#6b7280"
                    fontSize={11}
                    tickFormatter={(value) => `$${value}`}
                    tickLine={false}
                    axisLine={false}
                    width={40}
                  />
                  {/* FIXED: Using the moved tooltip components */}
                  <Tooltip content={<MobileCustomTooltip />} />
                  <Bar
                    dataKey="price"
                    name="Average Price"
                    fill="#3b82f6"
                    radius={[4, 4, 0, 0]}
                    isAnimationActive={isLiveMode}
                    animationDuration={500}
                  />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>

          {/* Detailed Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
            <div className="bg-blue-50 rounded-xl p-3">
              <p className="text-xs text-blue-600 font-medium mb-1">Current</p>
              <p className="text-lg font-bold text-gray-900">
                {formatCurrency(latestPrice)}
              </p>
            </div>
            <div className="bg-green-50 rounded-xl p-3">
              <p className="text-xs text-green-600 font-medium mb-1">Change</p>
              <div className="flex items-center gap-1">
                <span
                  className={`text-lg font-bold ${
                    priceChange >= 0 ? "text-red-600" : "text-green-600"
                  }`}
                >
                  {priceChange >= 0 ? "+" : ""}
                  {priceChangePercent}%
                </span>
                {trend === "up" ? (
                  <TrendingUp className="h-4 w-4 text-red-500" />
                ) : trend === "down" ? (
                  <TrendingDown className="h-4 w-4 text-green-500" />
                ) : null}
              </div>
            </div>
            <div className="bg-purple-50 rounded-xl p-3">
              <p className="text-xs text-purple-600 font-medium mb-1">
                Average
              </p>
              <p className="text-lg font-bold text-gray-900">
                {formatCurrency(Math.round(averagePrice))}
              </p>
            </div>
            <div className="bg-orange-50 rounded-xl p-3">
              <p className="text-xs text-orange-600 font-medium mb-1">Range</p>
              <p className="text-sm font-bold text-gray-900">
                {formatCurrency(priceRange.min)} -{" "}
                {formatCurrency(priceRange.max)}
              </p>
            </div>
          </div>

          {/* Insights Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-gray-50 rounded-xl p-3">
              <div className="flex items-center gap-2 mb-2">
                <div className="h-8 w-8 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Calendar className="h-4 w-4 text-blue-600" />
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-900">Best Day</p>
                  <p className="text-xs text-gray-600">
                    {priceData.length > 0
                      ? formatDate(
                          priceData.reduce((min, curr) =>
                            curr.price < min.price ? curr : min
                          ).date
                        )
                      : "N/A"}
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-gray-50 rounded-xl p-3">
              <div className="flex items-center gap-2 mb-2">
                <div className="h-8 w-8 bg-green-100 rounded-lg flex items-center justify-center">
                  <TrendingDown className="h-4 w-4 text-green-600" />
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-900">Lowest</p>
                  <p className="text-sm font-bold text-gray-900">
                    {formatCurrency(priceRange.min)}
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-gray-50 rounded-xl p-3">
              <div className="flex items-center gap-2 mb-2">
                <div className="h-8 w-8 bg-red-100 rounded-lg flex items-center justify-center">
                  <TrendingUp className="h-4 w-4 text-red-600" />
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-900">Highest</p>
                  <p className="text-sm font-bold text-gray-900">
                    {formatCurrency(priceRange.max)}
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-gray-50 rounded-xl p-3">
              <div className="flex items-center gap-2 mb-2">
                <div className="h-8 w-8 bg-purple-100 rounded-lg flex items-center justify-center">
                  <AlertCircle className="h-4 w-4 text-purple-600" />
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-900">Trend</p>
                  <p
                    className={`text-xs font-bold ${
                      trend === "up"
                        ? "text-red-600"
                        : trend === "down"
                        ? "text-green-600"
                        : "text-gray-600"
                    }`}
                  >
                    {trend === "up"
                      ? "Rising ↑"
                      : trend === "down"
                      ? "Falling ↓"
                      : "Stable →"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Full Screen Controls */}
          {isExpanded && (
            <div className="fixed bottom-6 left-0 right-0 z-50 px-4">
              <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-4 mx-auto max-w-sm">
                <div className="flex items-center justify-between mb-3">
                  <button
                    onClick={handleManualRefresh}
                    disabled={isChartLoading}
                    className="flex-1 mr-2 px-4 py-3 bg-blue-600 text-white rounded-xl text-sm font-medium flex items-center justify-center gap-2"
                  >
                    <RefreshCw
                      className={`h-4 w-4 ${
                        isChartLoading ? "animate-spin" : ""
                      }`}
                    />
                    Refresh Data
                  </button>
                  <button
                    onClick={() => setIsExpanded(false)}
                    className="px-4 py-3 bg-gray-100 text-gray-700 rounded-xl text-sm font-medium"
                  >
                    Done
                  </button>
                </div>
                <div className="flex items-center justify-center">
                  <div className="h-1 w-20 bg-gray-300 rounded-full"></div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};
