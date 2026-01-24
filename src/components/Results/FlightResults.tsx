import React, { useState, useEffect } from "react";
import { useFlightStore } from "../../store/flightStore";
import { FlightOffer } from "@/types";
import {
  Clock,
  Star,
  Shield,
  Filter,
  ChevronUp,
  X,
  Plane,
  Check,
  Calendar,
  Wallet,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { FlightDetailsModal } from "../Modals/FlightModal";

// Define props interface
interface FlightResultsProps {
  onSelectFlight: (flight: FlightOffer) => void;
  onViewDetails: (flight: FlightOffer) => void;
}

// Define filter interface
interface FlightFilters {
  minPrice: number;
  maxPrice: number;
  stops: number[];
  airlines: string[];
}

// Define mobile header props interface
interface MobileHeaderProps {
  sortedFlightsLength: number;
  filters: FlightFilters;
  onShowSortSheet: () => void;
  onShowFiltersSheet: () => void;
  onApplyFilters: (filters: FlightFilters) => void;
}

// Mobile Header Component - MOVED OUTSIDE
const MobileHeader: React.FC<MobileHeaderProps> = ({
  sortedFlightsLength,
  filters,
  onShowSortSheet,
  onShowFiltersSheet,
  onApplyFilters,
}) => (
  <div className="sticky top-0 z-40 bg-white border-b border-gray-200 p-4 mb-4 md:hidden">
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Flights</h1>
        <p className="text-sm text-gray-600">
          {sortedFlightsLength} flight{sortedFlightsLength !== 1 ? "s" : ""}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={onShowSortSheet}
          className="flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-xl"
        >
          <Filter className="h-4 w-4" />
          <span className="text-sm font-medium">Sort</span>
        </button>
        <button
          onClick={onShowFiltersSheet}
          className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-xl"
        >
          <span className="text-sm font-medium">Filter</span>
          {Object.values(filters).some((v) =>
            Array.isArray(v) ? v.length > 0 : v !== 0
          ) && (
            <span className="h-5 w-5 bg-white text-blue-600 rounded-full text-xs flex items-center justify-center">
              !
            </span>
          )}
        </button>
      </div>
    </div>

    {/* Active Filters */}
    {(filters.maxPrice < 5000 || filters.stops.length < 3) && (
      <div className="flex flex-wrap gap-2 mt-3">
        {filters.maxPrice < 5000 && (
          <span className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
            Up to ${filters.maxPrice}
            <button
              onClick={() => onApplyFilters({ ...filters, maxPrice: 5000 })}
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        )}
        {filters.stops.length < 3 && (
          <span className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
            {filters.stops.length === 1
              ? filters.stops[0] === 0
                ? "Direct only"
                : `${filters.stops[0]} stop`
              : `${filters.stops.length} stop types`}
            <button
              onClick={() => onApplyFilters({ ...filters, stops: [0, 1, 2] })}
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        )}
      </div>
    )}
  </div>
);

// Mobile Bottom Sheet Component
const BottomSheet: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}> = ({ isOpen, onClose, title, children }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 z-50 md:hidden"
          />

          {/* Bottom Sheet */}
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 25 }}
            className="fixed bottom-0 left-0 right-0 z-50 md:hidden"
          >
            {/* Drag Handle */}

            {/* Sheet Content */}
            <div className="bg-white rounded-t-2xl shadow-2xl max-h-[85vh] overflow-hidden">
              {/* Header */}
              <div className="mx-auto w-12 h-1.5 bg-gray-300 rounded-full mt-2 mb-1" />
              <div className="sticky top-0 bg-white border-b border-gray-200 p-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-lg text-gray-900">{title}</h3>
                  <button
                    onClick={onClose}
                    className="p-2 -mr-2"
                    aria-label="Close"
                  >
                    <X className="h-5 w-5 text-gray-500" />
                  </button>
                </div>
              </div>

              {/* Content */}
              <div
                className="overflow-y-auto"
                style={{ maxHeight: "calc(85vh - 73px)" }}
              >
                {children}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

// Mobile Filters Bottom Sheet
const MobileFiltersSheet: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  filters: FlightFilters;
  onApplyFilters: (filters: FlightFilters) => void;
}> = ({ isOpen, onClose, filters, onApplyFilters }) => {
  const [localFilters, setLocalFilters] = useState<FlightFilters>(filters);

  const handleApply = () => {
    onApplyFilters(localFilters);
    onClose();
  };

  const handleReset = () => {
    setLocalFilters({
      minPrice: 0,
      maxPrice: 5000,
      airlines: [],
      stops: [0, 1, 2],
    });
  };

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Filters">
      <div className="p-4 space-y-6">
        {/* Price Range */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-semibold text-gray-900">Price Range</h4>
            <span className="text-sm text-gray-600">
              ${localFilters.minPrice} - ${localFilters.maxPrice}
            </span>
          </div>
          <div className="space-y-4">
            <input
              type="range"
              min="0"
              max="5000"
              step="100"
              value={localFilters.maxPrice}
              onChange={(e) =>
                setLocalFilters({
                  ...localFilters,
                  maxPrice: parseInt(e.target.value),
                })
              }
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-sm text-gray-500">
              <span>$0</span>
              <span>$2500</span>
              <span>$5000</span>
            </div>
          </div>
        </div>

        {/* Stops */}
        <div>
          <h4 className="font-semibold text-gray-900 mb-4">Stops</h4>
          <div className="grid grid-cols-3 gap-2">
            {[
              { value: 0, label: "Direct" },
              { value: 1, label: "1 Stop" },
              { value: 2, label: "2+ Stops" },
            ].map((stop) => (
              <button
                key={stop.value}
                onClick={() => {
                  const newStops = localFilters.stops.includes(stop.value)
                    ? localFilters.stops.filter((s) => s !== stop.value)
                    : [...localFilters.stops, stop.value];
                  setLocalFilters({ ...localFilters, stops: newStops });
                }}
                className={`py-3 rounded-xl text-center ${
                  localFilters.stops.includes(stop.value)
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 text-gray-700"
                }`}
              >
                {stop.label}
              </button>
            ))}
          </div>
        </div>

        {/* Airlines (if available) */}
        <div>
          <h4 className="font-semibold text-gray-900 mb-4">Airlines</h4>
          <div className="space-y-2">
            {["Delta", "United", "American", "Lufthansa", "Emirates"].map(
              (airline) => (
                <label
                  key={airline}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-xl"
                >
                  <span className="text-gray-700">{airline}</span>
                  <input
                    type="checkbox"
                    checked={localFilters.airlines.includes(airline)}
                    onChange={(e) => {
                      const newAirlines = e.target.checked
                        ? [...localFilters.airlines, airline]
                        : localFilters.airlines.filter((a) => a !== airline);
                      setLocalFilters({
                        ...localFilters,
                        airlines: newAirlines,
                      });
                    }}
                    className="h-5 w-5 text-blue-600 rounded"
                  />
                </label>
              )
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="sticky bottom-0 bg-white pt-4 border-t border-gray-200">
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleReset}
              className="py-3 px-4 border-2 border-gray-300 text-gray-700 rounded-xl font-semibold"
            >
              Reset
            </button>
            <button
              onClick={handleApply}
              className="py-3 px-4 bg-blue-600 text-white rounded-xl font-semibold"
            >
              Apply Filters
            </button>
          </div>
        </div>
      </div>
    </BottomSheet>
  );
};

// Mobile Sort Bottom Sheet
const MobileSortSheet: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  sortBy: string;
  onSort: (sort: string) => void;
}> = ({ isOpen, onClose, sortBy, onSort }) => {
  const sortOptions = [
    { id: "price", label: "Price (Lowest)", icon: Wallet },
    { id: "duration", label: "Duration (Shortest)", icon: Clock },
    { id: "stops", label: "Stops (Fewest)", icon: Plane },
    { id: "departure", label: "Departure Time", icon: Calendar },
    { id: "best", label: "Best Deals", icon: Star },
  ];

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Sort By">
      <div className="p-4 space-y-1">
        {sortOptions.map((option) => {
          const Icon = option.icon;
          return (
            <button
              key={option.id}
              onClick={() => {
                onSort(option.id);
                onClose();
              }}
              className="flex items-center justify-between w-full p-4 rounded-xl hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-gray-100 rounded-xl flex items-center justify-center">
                  <Icon className="h-5 w-5 text-gray-600" />
                </div>
                <span className="font-medium text-gray-900">
                  {option.label}
                </span>
              </div>
              {sortBy === option.id && (
                <Check className="h-5 w-5 text-blue-600" />
              )}
            </button>
          );
        })}
      </div>
    </BottomSheet>
  );
};

// Mobile Flight Card Component
const MobileFlightCard: React.FC<{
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
    });
  };

  const formatCurrency = (amount: number, currency: string = "USD") => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency,
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl shadow-sm border  border-gray-200 overflow-hidden mb-4"
    >
      {/* Header with Airline and Price */}
      <div className="p-4 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-blue-100 rounded-xl flex items-center justify-center">
              <span className="font-bold text-blue-600">
                {flight.segments[0]?.airline.code}
              </span>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900">
                {flight.segments[0]?.airline.name}
              </h4>
              <p className="text-xs text-gray-500">
                {flight.stops === 0
                  ? "Direct"
                  : `${flight.stops} stop${flight.stops > 1 ? "s" : ""}`}
              </p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-lg head-md md:text-2xl font-bold text-gray-900">
              {formatCurrency(flight.price.amount, flight.price.currency)}
            </div>
            {flight.isBestDeal && (
              <div className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 bg-green-100 text-green-800 rounded-full text-xs">
                <Star className="h-3 w-3" />
                <span>Best Deal</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Flight Route */}
      <div className="p-4">
        <div className="relative">
          {/* Departure */}
          <div className="flex items-center justify-between mb-6">
            <div className="text-center">
              <div className="text-lg head-md font-bold text-gray-900">
                {formatTime(flight.segments[0].departure.time)}
              </div>
              <div className="text-sm text-gray-600">
                {flight.segments[0].departure.airport.iataCode}
              </div>
            </div>

            {/* Duration */}
            <div className="relative flex-1 mx-4">
              <div className="h-0.5 bg-gray-300"></div>
              <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2">
                <div className="bg-white px-2">
                  <div className="text-xs head-xl text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                    {formatDuration(flight.segments[0].duration)}
                  </div>
                </div>
              </div>
            </div>

            {/* Arrival */}
            <div className="text-center">
              <div className="text-lg font-bold text-gray-900">
                {formatTime(flight.segments[0].arrival.time)}
              </div>
              <div className="text-sm text-gray-600">
                {flight.segments[0].arrival.airport.iataCode}
              </div>
            </div>
          </div>

          {/* Flight Info */}
          <div className="flex items-center justify-between text-sm text-gray-600">
            <span>Flight {flight.segments[0].flightNumber}</span>
            <span>{flight.segments[0].aircraft || "737"}</span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="p-4 border-t border-gray-100 bg-gray-50">
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => onViewDetails(flight)}
            className="py-3 px-4 border-2 border-blue-600 text-blue-600 rounded-xl font-semibold text-sm"
          >
            View Details
          </button>
          <button
            onClick={() => onSelectFlight(flight)}
            className="py-3 px-4 bg-blue-600 text-white rounded-xl font-semibold text-sm"
          >
            Select Flight
          </button>
        </div>
      </div>
    </motion.div>
  );
};

// Desktop Flight Card (Updated for Responsive)
const DesktopFlightCard: React.FC<{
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
    });
  };

  const formatCurrency = (amount: number, currency: string = "USD") => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency,
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl border border-gray-200 p-4 md:p-6 mb-4 hover:shadow-lg transition-shadow"
    >
      <div className="flex flex-col lg:flex-row lg:items-center gap-6">
        {/* Left: Flight Info */}
        <div className="flex-1">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <span className="font-bold text-lg text-blue-600">
                  {flight.segments[0]?.airline.code}
                </span>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">
                  {flight.segments[0]?.airline.name}
                </h3>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-sm text-gray-600">
                    {flight.stops === 0
                      ? "Direct"
                      : `${flight.stops} stop${flight.stops > 1 ? "s" : ""}`}
                  </span>
                  {flight.isBestDeal && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-green-100 text-green-800 rounded-full text-xs">
                      <Star className="h-3 w-3" />
                      Best Deal
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Mobile Price (hidden on desktop) */}
            <div className="lg:hidden">
              <div className="text-xl font-bold text-gray-900">
                {formatCurrency(flight.price.amount, flight.price.currency)}
              </div>
            </div>
          </div>

          {/* Flight Route */}
          <div className="mb-4">
            <div className="flex items-center justify-between">
              <div className="text-center">
                <div className="text-lg font-bold text-gray-900">
                  {formatTime(flight.segments[0].departure.time)}
                </div>
                <div className="text-sm text-gray-600">
                  {flight.segments[0].departure.airport.iataCode}
                </div>
              </div>

              <div className="relative flex-1 mx-6">
                <div className="h-0.5 bg-gray-300"></div>
                <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2">
                  <div className="bg-white px-3">
                    <div className="text-sm text-gray-600 bg-gray-100 px-3 py-1 rounded-full">
                      {formatDuration(flight.segments[0].duration)}
                    </div>
                  </div>
                </div>
              </div>

              <div className="text-center">
                <div className="text-lg font-bold text-gray-900">
                  {formatTime(flight.segments[0].arrival.time)}
                </div>
                <div className="text-sm text-gray-600">
                  {flight.segments[0].arrival.airport.iataCode}
                </div>
              </div>
            </div>
          </div>

          {/* Additional Info */}
          <div className="flex flex-wrap gap-2">
            <div className="inline-flex items-center gap-1 px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg text-sm">
              <Clock className="h-4 w-4" />
              {formatDuration(flight.duration)}
            </div>
            <div className="inline-flex items-center gap-1 px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg text-sm">
              <Shield className="h-4 w-4" />
              Free cancellation
            </div>
          </div>
        </div>

        {/* Right: Price and Actions */}
        <div className="lg:w-64 lg:border-l lg:border-gray-200 lg:pl-6">
          <div className="hidden lg:block mb-4">
            <div className="text-3xl font-bold text-gray-900">
              {formatCurrency(flight.price.amount, flight.price.currency)}
            </div>
            <div className="text-sm text-gray-600 mt-1">
              Total • Taxes included
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
            <button
              onClick={() => onSelectFlight(flight)}
              className="py-3 px-4 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors text-sm sm:text-base"
            >
              Select Flight
            </button>
            <button
              onClick={() => onViewDetails(flight)}
              className="py-3 px-4 border-2 border-blue-600 text-blue-600 rounded-xl font-semibold hover:bg-blue-50 transition-colors text-sm sm:text-base"
            >
              View Details
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export const FlightResults: React.FC<FlightResultsProps> = ({
  onSelectFlight,
}) => {
  const { flights, filters, setSelectedFlight, setLoading } = useFlightStore();
  const [selectedFlight, setSelectedFlightState] = useState<FlightOffer | null>(
    null
  );
  const [showDetails, setShowDetails] = useState(false);
  const [sortBy, setSortBy] = useState<string>("price");
  const [showFiltersSheet, setShowFiltersSheet] = useState(false);
  const [showSortSheet, setShowSortSheet] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Detect mobile
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Filter flights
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

  // Sort flights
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
        return a.isBestDeal === b.isBestDeal
          ? a.price.amount - b.price.amount
          : a.isBestDeal
          ? -1
          : 1;
    }
  });

  const handleViewDetails = (flight: FlightOffer) => {
    setSelectedFlightState(flight);
    setShowDetails(true);
  };

  const handleSelectFlight = async (flight: FlightOffer) => {
    setLoading(true);
    setTimeout(() => {
      setSelectedFlight(flight);
      setLoading(false);
      onSelectFlight(flight);
    }, 500);
  };

  const handleModalSelect = (flight: FlightOffer) => {
    setShowDetails(false);
    onSelectFlight(flight);
  };

  const handleApplyFilters = (newFilters: FlightFilters) => {
    useFlightStore.getState().setFilters(newFilters);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile Header */}
      <MobileHeader
        sortedFlightsLength={sortedFlights.length}
        filters={filters}
        onShowSortSheet={() => setShowSortSheet(true)}
        onShowFiltersSheet={() => setShowFiltersSheet(true)}
        onApplyFilters={handleApplyFilters}
      />

      {/* Desktop Header */}
      <div className="hidden md:block p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              Available Flights
            </h2>
            <div className="flex items-center gap-4 mt-2">
              <p className="text-gray-600">
                <span className="font-semibold text-gray-900">
                  {sortedFlights.length}
                </span>{" "}
                flight{sortedFlights.length !== 1 ? "s" : ""} found
              </p>
              {sortedFlights.length > 0 && (
                <div className="flex items-center gap-1 text-sm">
                  <span className="text-gray-600">Average:</span>
                  <span className="font-semibold text-gray-900">
                    $
                    {Math.round(
                      sortedFlights.reduce(
                        (sum, f) => sum + f.price.amount,
                        0
                      ) / sortedFlights.length
                    )}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-gray-500" />
              <span className="text-sm text-gray-600">Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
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
      </div>

      {/* Main Content */}
      <div className="p-4 md:p-6">
        {/* No Results State */}
        {sortedFlights.length === 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-12 px-4"
          >
            <div className="max-w-md mx-auto">
              <div className="h-20 w-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Plane className="h-10 w-10 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                No flights found
              </h3>
              <p className="text-gray-600 mb-6">
                Try adjusting your filters or search for different dates
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <button
                  onClick={() => useFlightStore.getState().resetFilters()}
                  className="px-6 py-3 border-2 border-blue-600 text-blue-600 rounded-xl font-medium"
                >
                  Reset Filters
                </button>
                <button
                  onClick={() => {
                    useFlightStore.getState().setSearchParams({
                      origin: "LOS",
                      destination: "LHR",
                      departureDate: new Date(Date.now() + 86400000 * 7)
                        .toISOString()
                        .split("T")[0],
                    });
                  }}
                  className="px-6 py-3 bg-blue-600 text-white rounded-xl font-medium"
                >
                  Try Popular Route
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Flight Results Grid */}
        {sortedFlights.length > 0 && (
          <div>
            {isMobile ? (
              // Mobile Cards
              <div className="space-y-3">
                {sortedFlights.map((flight) => (
                  <MobileFlightCard
                    key={flight.id}
                    flight={flight}
                    onViewDetails={handleViewDetails}
                    onSelectFlight={handleSelectFlight}
                  />
                ))}
              </div>
            ) : (
              // Desktop Cards
              <div className="space-y-4">
                {sortedFlights.map((flight) => (
                  <DesktopFlightCard
                    key={flight.id}
                    flight={flight}
                    onViewDetails={handleViewDetails}
                    onSelectFlight={handleSelectFlight}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Results Summary */}
        {sortedFlights.length > 0 && (
          <div className="mt-8 pt-6 border-t border-gray-200">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="text-sm text-gray-600">
                Showing {sortedFlights.length} of {flights.length} flights
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-green-500"></div>
                  <span className="text-sm text-gray-600">Best deal</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-blue-500"></div>
                  <span className="text-sm text-gray-600">Direct flights</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Sheets for Mobile */}
      <MobileFiltersSheet
        isOpen={showFiltersSheet}
        onClose={() => setShowFiltersSheet(false)}
        filters={filters}
        onApplyFilters={handleApplyFilters}
      />
      <MobileSortSheet
        isOpen={showSortSheet}
        onClose={() => setShowSortSheet(false)}
        sortBy={sortBy}
        onSort={setSortBy}
      />

      {/* Flight Details Modal */}
      <FlightDetailsModal
        flight={selectedFlight}
        isOpen={showDetails}
        onClose={() => setShowDetails(false)}
        onSelect={handleModalSelect}
      />

      {/* Mobile Floating Action Button for Scroll */}
      {sortedFlights.length > 3 && isMobile && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="fixed bottom-6 right-6 h-14 w-14 bg-blue-600 text-white rounded-full shadow-2xl flex items-center justify-center z-30"
        >
          <ChevronUp className="h-6 w-6" />
        </button>
      )}
    </div>
  );
};
