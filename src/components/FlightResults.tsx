import React from "react";
import { useFlightStore } from "../store/flightStore";
import { FlightOffer } from "@/types";
import { Clock, MapPin, ArrowRight, Star, Shield, Zap } from "lucide-react";
import { motion } from "framer-motion";

const FlightCard: React.FC<{ flight: FlightOffer }> = ({ flight }) => {
  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  const formatTime = (isoString: string) => {
    return new Date(isoString).toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  const formatDate = (isoString: string) => {
    return new Date(isoString).toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`bg-white border border-border rounded-lg p-4 mb-4 hover:shadow-md transition-shadow ${
        flight.isBestDeal ? "ring-2 ring-success/20" : ""
      }`}
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between">
        {/* Left Section - Flight Info */}
        <div className="flex-1">
          {/* Airline and Best Deal Badge */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-3">
              <div className="h-10 w-10 bg-surface rounded-lg flex items-center justify-center">
                <span className="font-bold text-text-primary">
                  {flight.segments[0]?.airline.code}
                </span>
              </div>
              <div>
                <h3 className="font-medium text-text-primary">
                  {flight.segments[0]?.airline.name}
                </h3>
                <p className="text-sm text-text-secondary">
                  {flight.segments.length === 1
                    ? "Non-stop"
                    : `${flight.stops} stop${flight.stops > 1 ? "s" : ""}`}
                </p>
              </div>
            </div>

            {flight.isBestDeal && (
              <div className="flex items-center space-x-1 bg-success/10 text-success px-3 py-1 rounded-full">
                <Star className="h-3 w-3" />
                <span className="text-xs font-medium">Best Deal</span>
              </div>
            )}
          </div>

          {/* Route and Times */}
          <div className="mb-4">
            {flight.segments.map((segment, index) => (
              <div
                key={segment.id}
                className="flex items-center space-x-4 mb-3"
              >
                <div className="text-right w-20">
                  <div className="font-medium text-text-primary">
                    {formatTime(segment.departure.time)}
                  </div>
                  <div className="text-xs text-text-secondary">
                    {formatDate(segment.departure.time)}
                  </div>
                </div>

                <div className="flex-1">
                  <div className="flex items-center">
                    <div className="flex-1 h-px bg-border"></div>
                    <div className="px-2">
                      <ArrowRight className="h-4 w-4 text-text-secondary" />
                    </div>
                    <div className="flex-1 h-px bg-border"></div>
                  </div>
                  <div className="flex justify-between mt-1">
                    <div className="text-xs font-medium text-text-primary">
                      {segment.departure.airport.iataCode}
                    </div>
                    <div className="text-xs text-text-secondary">
                      {formatDuration(segment.duration)}
                    </div>
                    <div className="text-xs font-medium text-text-primary">
                      {segment.arrival.airport.iataCode}
                    </div>
                  </div>
                </div>

                <div className="text-left w-20">
                  <div className="font-medium text-text-primary">
                    {formatTime(segment.arrival.time)}
                  </div>
                  <div className="text-xs text-text-secondary">
                    {formatDate(segment.arrival.time)}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Additional Info */}
          <div className="flex items-center space-x-4 text-sm text-text-secondary">
            <div className="flex items-center space-x-1">
              <Clock className="h-4 w-4" />
              <span>Total: {formatDuration(flight.duration)}</span>
            </div>
            <div className="flex items-center space-x-1">
              <MapPin className="h-4 w-4" />
              <span>
                {flight.segments.length} segment
                {flight.segments.length > 1 ? "s" : ""}
              </span>
            </div>
            {flight.segments.every(
              (s) => s.airline.code === flight.segments[0].airline.code
            ) && (
              <div className="flex items-center space-x-1">
                <Shield className="h-4 w-4" />
                <span>Operated by {flight.segments[0].airline.name}</span>
              </div>
            )}
          </div>
        </div>

        {/* Right Section - Price and Actions */}
        <div className="mt-4 md:mt-0 md:ml-6 md:border-l md:border-border md:pl-6">
          <div className="text-right">
            <div className="mb-2">
              <div className="text-2xl font-bold text-text-primary">
                ${flight.price.amount.toFixed(2)}
              </div>
              <div className="text-sm text-text-secondary">per person</div>
            </div>

            <div className="space-y-2">
              <button className="w-full bg-primary text-white py-2 px-4 rounded-lg font-medium hover:bg-primary-dark transition-colors">
                Select
              </button>
              <button className="w-full border border-primary text-primary py-2 px-4 rounded-lg font-medium hover:bg-primary/5 transition-colors">
                View Details
              </button>
            </div>

            <div className="mt-3 flex items-center justify-end space-x-2 text-xs text-text-secondary">
              <Zap className="h-3 w-3" />
              <span>Free cancellation</span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export const FlightResults: React.FC = () => {
  const { flights, filters } = useFlightStore();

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

  const sortedFlights = [...filteredFlights].sort((a, b) => {
    // Sort by best deals first, then price
    if (a.isBestDeal && !b.isBestDeal) return -1;
    if (!a.isBestDeal && b.isBestDeal) return 1;
    return a.price.amount - b.price.amount;
  });

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-semibold text-text-primary">
            Available Flights
          </h2>
          <p className="text-sm text-text-secondary">
            {sortedFlights.length} flight{sortedFlights.length !== 1 ? "s" : ""}{" "}
            found
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <span className="text-sm text-text-secondary">Sort by:</span>
          <select className="border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary">
            <option value="price">Price (Lowest)</option>
            <option value="duration">Duration (Shortest)</option>
            <option value="stops">Stops (Fewest)</option>
            <option value="departure">Departure Time</option>
          </select>
        </div>
      </div>

      {sortedFlights.length > 0 ? (
        <div>
          {sortedFlights.map((flight) => (
            <FlightCard key={flight.id} flight={flight} />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <div className="mx-auto h-16 w-16 bg-surface rounded-full flex items-center justify-center mb-4">
            <MapPin className="h-8 w-8 text-border" />
          </div>
          <h3 className="text-lg font-medium text-text-primary mb-2">
            No flights found
          </h3>
          <p className="text-text-secondary mb-6">
            Try adjusting your filters or search criteria
          </p>
          <button
            onClick={() => useFlightStore.getState().resetFilters()}
            className="px-6 py-2 border border-primary text-primary rounded-lg font-medium hover:bg-primary/5 transition-colors"
          >
            Reset All Filters
          </button>
        </div>
      )}
    </div>
  );
};
