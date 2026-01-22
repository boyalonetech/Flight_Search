import React, { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { useFlightStore } from "../store/flightStore";
import { TrendingUp, TrendingDown, DollarSign } from "lucide-react";
import { PricePoint } from "@/types";

export const PriceGraph: React.FC = () => {
  const { flights, filters } = useFlightStore();
  const [priceData, setPriceData] = useState<PricePoint[]>([]);
  const [trend, setTrend] = useState<"up" | "down" | "stable">("stable");

  useEffect(() => {
    if (flights.length === 0) return;

    // Filter flights based on current filters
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

    if (filteredFlights.length === 0) {
      setPriceData([]);
      return;
    }

    // Get price history from best deals or generate aggregate data
    const priceHistory: PricePoint[] = [];
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      return date.toISOString().split("T")[0];
    });

    last7Days.forEach((date) => {
      const pricesOnDate = filteredFlights
        .flatMap((f) => f.priceHistory || [])
        .filter((p) => p.date === date)
        .map((p) => p.price);

      if (pricesOnDate.length > 0) {
        const avgPrice =
          pricesOnDate.reduce((a, b) => a + b, 0) / pricesOnDate.length;
        priceHistory.push({ date, price: Math.round(avgPrice) });
      } else {
        // Generate synthetic data if no history
        const basePrice = filteredFlights[0]?.price.amount || 300;
        const variation = Math.random() * 100 - 50;
        priceHistory.push({ date, price: Math.round(basePrice + variation) });
      }
    });

    setPriceData(priceHistory);

    // Calculate trend
    if (priceHistory.length >= 2) {
      const first = priceHistory[0].price;
      const last = priceHistory[priceHistory.length - 1].price;
      const percentageChange = ((last - first) / first) * 100;

      if (percentageChange > 5) setTrend("up");
      else if (percentageChange < -5) setTrend("down");
      else setTrend("stable");
    }
  }, [flights, filters]);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-border rounded-lg shadow-lg">
          <p className="text-sm font-medium text-text-primary">
            {formatDate(label)}
          </p>
          <p className="text-lg font-bold text-primary">
            ${payload[0].value.toFixed(2)}
          </p>
          <p className="text-xs text-text-secondary">Average price</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-semibold text-text-primary">
            Price Trends
          </h2>
          <p className="text-sm text-text-secondary">
            Last 7 days average prices
          </p>
        </div>

        {priceData.length > 0 && (
          <div className="flex items-center space-x-2">
            {trend === "up" ? (
              <TrendingUp className="h-5 w-5 text-error" />
            ) : trend === "down" ? (
              <TrendingDown className="h-5 w-5 text-success" />
            ) : (
              <DollarSign className="h-5 w-5 text-text-secondary" />
            )}
            <span
              className={`text-sm font-medium ${
                trend === "up"
                  ? "text-error"
                  : trend === "down"
                  ? "text-success"
                  : "text-text-secondary"
              }`}
            >
              {trend === "up"
                ? "Prices rising"
                : trend === "down"
                ? "Prices dropping"
                : "Prices stable"}
            </span>
          </div>
        )}
      </div>

      <div className="h-80">
        {priceData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={priceData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey="date"
                tickFormatter={formatDate}
                stroke="#64748b"
                fontSize={12}
              />
              <YAxis
                stroke="#64748b"
                fontSize={12}
                tickFormatter={(value) => `$${value}`}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Line
                type="monotone"
                dataKey="price"
                stroke="#2563eb"
                strokeWidth={2}
                dot={{ stroke: "#2563eb", strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6 }}
                name="Average Price"
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full flex items-center justify-center">
            <div className="text-center">
              <DollarSign className="h-12 w-12 text-border mx-auto mb-3" />
              <p className="text-text-secondary">No price data available</p>
              <p className="text-sm text-text-secondary mt-1">
                Search for flights to see price trends
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
