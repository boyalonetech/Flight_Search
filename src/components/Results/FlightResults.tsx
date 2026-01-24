import React, { useState } from "react";
import { useFlightStore } from "../../store/flightStore";
import { FlightOffer } from "@/types";
import {
  Clock,
  MapPin,
  ArrowRight,
  Star,
  Shield,
  Zap,
  Filter,
} from "lucide-react";
import { motion } from "framer-motion";
import { FlightDetailsModal } from "../Modals/FlightModal";

// Define props interface
interface FlightResultsProps {
  onSelectFlight: (flight: FlightOffer) => void;
  onViewDetails: (flight: FlightOffer) => void;
}

const FlightCard: React.FC<{
  flight: FlightOffer;
  onViewDetails: (flight: FlightOffer) => void;
  onSelectFlight: (flight: FlightOffer) => void;
}> = ({ flight, onViewDetails, onSelectFlight }) => {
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

  const formatCurrency = (amount: number, currency: string = "USD") => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`bg-white border border-border rounded-xl p-5 mb-4 hover:shadow-lg transition-all duration-300 ${
        flight.isBestDeal ? "ring-2 ring-success/20 border-success/30" : ""
      }`}
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between">
        {/* Left Section - Flight Info */}
        <div className="flex-1">
          {/* Airline and Best Deal Badge */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className="h-12 w-12 bg-surface rounded-xl flex items-center justify-center shadow-sm">
                <span className="font-bold text-lg text-primary">
                  {flight.segments[0]?.airline.code}
                </span>
              </div>
              <div>
                <h3 className="font-semibold text-text-primary">
                  {flight.segments[0]?.airline.name}
                </h3>
                <div className="flex items-center space-x-2">
                  <p className="text-sm text-text-secondary">
                    {flight.stops === 0
                      ? "Direct"
                      : `${flight.stops} stop${flight.stops > 1 ? "s" : ""}`}
                  </p>
                  {flight.details?.bookingClass && (
                    <span className="text-xs bg-surface px-2 py-0.5 rounded-full">
                      {flight.details.bookingClass}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {flight.isBestDeal && (
              <div className="flex items-center space-x-2 bg-success/10 text-success px-3 py-1.5 rounded-full">
                <Star className="h-3 w-3" />
                <span className="text-xs font-semibold">Best Deal</span>
              </div>
            )}
          </div>

          {/* Route and Times */}
          <div className="mb-5">
            {flight.segments.map((segment, index) => (
              <div key={segment.id} className="relative mb-4 last:mb-0">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <div className="h-6 w-6 bg-primary/10 rounded-full flex items-center justify-center">
                      <span className="text-xs font-bold text-primary">
                        {segment.departure.airport.iataCode}
                      </span>
                    </div>
                    <div>
                      <div className="text-sm font-medium text-text-primary">
                        {formatTime(segment.departure.time)}
                      </div>
                      <div className="text-xs text-text-secondary">
                        {formatDate(segment.departure.time)}
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 mx-4">
                    <div className="relative">
                      <div className="h-px bg-border w-full"></div>
                      <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2">
                        <div className="bg-white p-1">
                          <ArrowRight className="h-4 w-4 text-text-secondary" />
                        </div>
                      </div>
                    </div>
                    <div className="text-center mt-1">
                      <div className="text-xs text-text-secondary">
                        {formatDuration(segment.duration)}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <div className="text-right">
                      <div className="text-sm font-medium text-text-primary">
                        {formatTime(segment.arrival.time)}
                      </div>
                      <div className="text-xs text-text-secondary">
                        {formatDate(segment.arrival.time)}
                      </div>
                    </div>
                    <div className="h-6 w-6 bg-primary/10 rounded-full flex items-center justify-center">
                      <span className="text-xs font-bold text-primary">
                        {segment.arrival.airport.iataCode}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Flight Details */}
                <div className="flex items-center justify-between text-xs text-text-secondary bg-surface/50 rounded-lg px-3 py-2">
                  <div className="flex items-center space-x-4">
                    <span>Flight {segment.flightNumber}</span>
                    <span>•</span>
                    <span>{segment.aircraft || "737"}</span>
                    {segment.departure.terminal && (
                      <>
                        <span>•</span>
                        <span>Terminal {segment.departure.terminal}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Additional Info */}
          <div className="md:flex flex-wrap items-center gap-3 text-sm text-text-secondary hidden">
            <div className="flex items-center space-x-1.5 bg-surface px-3 py-1.5 rounded-lg">
              <Clock className="h-4 w-4" />
              <span className="font-medium">
                {formatDuration(flight.duration)}
              </span>
            </div>
            <div className="flex items-center space-x-1.5 bg-surface px-3 py-1.5 rounded-lg">
              <MapPin className="h-4 w-4" />
              <span>
                {flight.segments.length} segment
                {flight.segments.length > 1 ? "s" : ""}
              </span>
            </div>
            {flight.segments.every(
              (s) => s.airline.code === flight.segments[0].airline.code
            ) && (
              <div className="flex items-center space-x-1.5 bg-surface px-3 py-1.5 rounded-lg">
                <Shield className="h-4 w-4" />
                <span>Operated by {flight.segments[0].airline.name}</span>
              </div>
            )}
            <div className="flex items-center space-x-1.5 bg-surface px-3 py-1.5 rounded-lg">
              <Zap className="h-4 w-4" />
              <span>Free cancellation</span>
            </div>
          </div>
        </div>

        {/* Right Section - Price and Actions */}
        <div className="mt-5 lg:mt-0 lg:ml-6 lg:border-l lg:border-border lg:pl-6 lg:min-w-[240px]">
          <div className="text-right lg:text-left">
            <div className="mb-4 flex items-center justify-between flex-row-reverse">
              <div className="text-3xl font-bold text-text-primary">
                {formatCurrency(flight.price.amount, flight.price.currency)}
              </div>
              <div className="text-sm text-text-secondary">
                Total for 1 passenger
                {flight.price.taxes && (
                  <span className="block text-xs mt-1">
                    Includes taxes & fees
                  </span>
                )}
              </div>
            </div>

            <div className="space-y-3 flex lg:block">
              <button
                onClick={() => onSelectFlight(flight)}
                className="w-full bg-primary text-white py-3 px-4 rounded-xl font-semibold hover:bg-primary-dark transition-colors shadow-sm hover:shadow-md"
              >
                Select Flight
              </button>
              <button
                onClick={() => onViewDetails(flight)}
                className="w-full border border-primary text-primary py-3 px-4 rounded-xl font-semibold hover:bg-primary/5 transition-colors"
              >
                View Full Details
              </button>
            </div>

            <div className="mt-4 space-y-2">
              <div className="flex items-center justify-end lg:justify-start space-x-2 text-xs text-text-secondary">
                <div className="h-2 w-2 bg-success rounded-full"></div>
                <span>E-ticket included</span>
              </div>
              <div className="flex items-center justify-end lg:justify-start space-x-2 text-xs text-text-secondary">
                <div className="h-2 w-2 bg-success rounded-full"></div>
                <span>Instant confirmation</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export const FlightResults: React.FC<FlightResultsProps> = ({
  onSelectFlight,
  onViewDetails,
}) => {
  const { flights, filters, setSelectedFlight, setLoading } = useFlightStore();
  const [selectedFlight, setSelectedFlightState] = useState<FlightOffer | null>(
    null
  );
  const [showDetails, setShowDetails] = useState(false);
  const [sortBy, setSortBy] = useState<string>("price");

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

  // Sort flights based on selected criteria
  const sortedFlights = [...filteredFlights].sort((a, b) => {
    switch (sortBy) {
      case "price":
        return a.price.amount - b.price.amount;
      case "duration":
        return a.duration - b.duration;
      case "stops":
        return a.stops - b.stops;
      case "departure":
        return (
          new Date(a.segments[0].departure.time).getTime() -
          new Date(b.segments[0].departure.time).getTime()
        );
      default:
        // Sort by best deals first, then price
        if (a.isBestDeal && !b.isBestDeal) return -1;
        if (!a.isBestDeal && b.isBestDeal) return 1;
        return a.price.amount - b.price.amount;
    }
  });

  const handleViewDetails = (flight: FlightOffer) => {
    setSelectedFlightState(flight);
    setShowDetails(true);
  };

  const handleSelectFlight = async (flight: FlightOffer) => {
    setLoading(true);

    // Simulate booking process
    setTimeout(() => {
      setSelectedFlight(flight);
      setLoading(false);

      // Call the parent callback to open booking modal
      onSelectFlight(flight);
    }, 500);
  };

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSortBy(e.target.value);
  };

  const handleModalSelect = (flight: FlightOffer) => {
    setShowDetails(false);
    onSelectFlight(flight);
  };

  return (
    <div className="p-4 md:p-6">
      {/* Header with Stats and Sort */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
        <div>
          <h2 className="text-xl font-bold text-text-primary">
            Available Flights
          </h2>
          <div className="flex items-center space-x-4 mt-2">
            <p className="text-sm text-text-secondary">
              <span className="font-semibold text-text-primary">
                {sortedFlights.length}
              </span>{" "}
              flight{sortedFlights.length !== 1 ? "s" : ""} found
            </p>
            {sortedFlights.length > 0 && (
              <div className="flex items-center space-x-1 text-sm">
                <span className="text-text-secondary">Average price:</span>
                <span className="font-semibold text-text-primary">
                  $
                  {(
                    sortedFlights.reduce((sum, f) => sum + f.price.amount, 0) /
                    sortedFlights.length
                  ).toFixed(0)}
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Filter className="h-4 w-4 text-text-secondary" />
            <span className="text-sm text-text-secondary">Sort by:</span>
            <select
              value={sortBy}
              onChange={handleSortChange}
              className="border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary bg-white"
            >
              <option value="price">Price (Lowest)</option>
              <option value="duration">Duration (Shortest)</option>
              <option value="stops">Stops (Fewest)</option>
              <option value="departure">Departure Time</option>
              <option value="best">Best Deals</option>
            </select>
          </div>
        </div>
      </div>

      {/* Flight Results */}
      {sortedFlights.length > 0 ? (
        <div>
          {sortedFlights.map((flight) => (
            <FlightCard
              key={flight.id}
              flight={flight}
              onViewDetails={handleViewDetails}
              onSelectFlight={handleSelectFlight}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <div className="mx-auto h-20 w-20 bg-surface rounded-full flex items-center justify-center mb-4">
            <MapPin className="h-10 w-10 text-border" />
          </div>
          <h3 className="text-xl font-semibold text-text-primary mb-2">
            No flights found
          </h3>
          <p className="text-text-secondary mb-6 max-w-md mx-auto">
            We couldn't find any flights matching your criteria. Try adjusting
            your filters, dates, or search for different airports.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => useFlightStore.getState().resetFilters()}
              className="px-6 py-3 border border-primary text-primary rounded-lg font-medium hover:bg-primary/5 transition-colors"
            >
              Reset All Filters
            </button>
            <button
              onClick={() => {
                // Simulate searching for popular route
                useFlightStore.getState().setSearchParams({
                  origin: "LOS",
                  destination: "LHR",
                  departureDate: new Date(Date.now() + 86400000 * 7)
                    .toISOString()
                    .split("T")[0],
                });
              }}
              className="px-6 py-3 bg-surface text-text-primary rounded-lg font-medium hover:bg-border transition-colors"
            >
              Try Lagos → London
            </button>
          </div>
        </div>
      )}

      {/* Flight Details Modal */}
      <FlightDetailsModal
        flight={selectedFlight}
        isOpen={showDetails}
        onClose={() => setShowDetails(false)}
        onSelect={handleModalSelect}
      />

      {/* Results Summary */}
      {sortedFlights.length > 0 && (
        <div className="mt-8 pt-6 border-t border-border">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="text-sm text-text-secondary mb-4 md:mb-0">
              Showing {sortedFlights.length} of {flights.length} total flights
            </div>
            <div className="flex items-center space-x-2 text-sm">
              <div className="flex items-center space-x-1">
                <div className="h-3 w-3 rounded-full bg-success/20 border border-success/40"></div>
                <span className="text-text-secondary">Best deal available</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="h-3 w-3 rounded-full bg-primary/20 border border-primary/40"></div>
                <span className="text-text-secondary">Direct flights</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
