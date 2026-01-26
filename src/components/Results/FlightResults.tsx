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
  ChevronDown,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { FlightDetailsModal } from "../Modals/FlightModal";

// Define props interface
interface FlightResultsProps {
  onSelectFlight: (flight: FlightOffer) => void;
  onViewDetails: (flight: FlightOffer) => void;
}

// Define filter interface - UPDATED to match SearchFilters
interface FlightFilters {
  minPrice: number;
  maxPrice: number;
  stops: number[];
  airlines: string[];
  duration: {
    min: number; // Added min property
    max: number;
  };
  departureTime: {
    start: string;
    end: string;
  };
}

// Define mobile header props interface
interface MobileHeaderProps {
  sortedFlightsLength: number;
  filters: FlightFilters;
  onShowSortSheet: () => void;
  onShowFiltersSheet: () => void;
}

// FilterSection Component - MOVED OUTSIDE OF RENDER
interface FilterSectionProps {
  title: string;
  sectionKey: string;
  children: React.ReactNode;
  isExpanded: boolean;
  onToggle: () => void;
}

const FilterSection: React.FC<FilterSectionProps> = ({
  title,
  children,
  isExpanded,
  onToggle,
}) => (
  <div className="border-b border-gray-200 last:border-b-0">
    <button
      onClick={onToggle}
      className="w-full py-4 flex items-center justify-between touch-manipulation"
    >
      <h3 className="text-base font-semibold text-gray-900">{title}</h3>
      {isExpanded ? (
        <ChevronUp className="h-5 w-5 text-gray-500" />
      ) : (
        <ChevronDown className="h-5 w-5 text-gray-500" />
      )}
    </button>
    {isExpanded && <div className="pb-4">{children}</div>}
  </div>
);

// Mobile Header Component
const MobileHeader: React.FC<MobileHeaderProps> = ({
  sortedFlightsLength,
  filters,
  onShowSortSheet,
  onShowFiltersSheet,
}) => {
  const { resetFilters } = useFlightStore();

  return (
    <div className="sticky top-0  bg-white border-b border-gray-200 p-4 mb-4 md:hidden">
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
      {(filters.maxPrice < 5000 ||
        filters.stops.length < 3 ||
        filters.airlines.length > 0) && (
        <div className="flex flex-wrap gap-2 mt-3">
          {filters.maxPrice < 5000 && (
            <span className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
              Up to ${filters.maxPrice}
              <button onClick={() => resetFilters()} className="ml-1">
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
              <button onClick={() => resetFilters()} className="ml-1">
                <X className="h-3 w-3" />
              </button>
            </span>
          )}
          {filters.airlines.length > 0 && filters.airlines.length < 5 && (
            <span className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
              {filters.airlines.length} airline
              {filters.airlines.length > 1 ? "s" : ""}
              <button onClick={() => resetFilters()} className="ml-1">
                <X className="h-3 w-3" />
              </button>
            </span>
          )}
        </div>
      )}
    </div>
  );
};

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
            <div className="bg-white rounded-t-2xl shadow-2xl max-h-[85vh] overflow-hidden">
              {/* Drag Handle */}
              <div className="mx-auto w-12 h-1.5 bg-gray-300 rounded-full mt-2 mb-1" />

              {/* Header */}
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

// Mobile Filters Component (Integrated from the second code)
const MobileFiltersContent: React.FC<{
  filters: FlightFilters;
  onApplyFilters: (filters: FlightFilters) => void;
  onClose: () => void;
}> = ({ filters, onApplyFilters, onClose }) => {
  const { flights } = useFlightStore();
  // Initialize localFilters with proper structure including duration.min
  const [localFilters, setLocalFilters] = useState<FlightFilters>(() => ({
    minPrice: filters.minPrice || 0,
    maxPrice: filters.maxPrice || 5000,
    stops: filters.stops || [0, 1, 2],
    airlines: filters.airlines || [],
    duration: {
      min: filters.duration?.min || 0, // Ensure min is included
      max: filters.duration?.max || 1440,
    },
    departureTime: {
      start: filters.departureTime?.start || "00:00",
      end: filters.departureTime?.end || "23:59",
    },
  }));
  const [expandedSections, setExpandedSections] = useState<
    Record<string, boolean>
  >({
    price: true,
    stops: true,
    airlines: false,
    duration: true,
    departure: false,
  });

  const airlines = Array.from(
    new Set(
      flights.flatMap((flight) =>
        flight.segments.map((segment) => segment.airline.name)
      )
    )
  );

  const maxPrice = Math.max(...flights.map((f) => f.price.amount), 5000);
  const maxDuration = Math.max(...flights.map((f) => f.duration), 1440);

  const stopOptions = [
    { value: 0, label: "Non-stop" },
    { value: 1, label: "1 stop" },
    { value: 2, label: "2+ stops" },
  ];

  const toggleSection = (section: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const handleApply = () => {
    onApplyFilters(localFilters);
    onClose();
  };

  const handleReset = () => {
    setLocalFilters({
      minPrice: 0,
      maxPrice: 5000,
      stops: [0, 1, 2],
      airlines: [],
      duration: { min: 0, max: 1440 }, // Include min here
      departureTime: { start: "00:00", end: "23:59" },
    });
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <Filter className="h-6 w-6 text-blue-600" />
          <h2 className="text-xl font-bold text-gray-900">Filters</h2>
          {localFilters.stops.length > 0 ||
          localFilters.airlines.length > 0 ||
          localFilters.maxPrice < maxPrice ? (
            <span className="bg-blue-600 text-white text-xs font-medium px-2 py-1 rounded-full">
              Active
            </span>
          ) : null}
        </div>
        <button
          onClick={handleReset}
          className="text-blue-600 text-sm font-medium flex items-center space-x-1 touch-manipulation"
        >
          <X className="h-4 w-4" />
          <span>Clear all</span>
        </button>
      </div>

      <div className="space-y-1">
        {/* Price Range */}
        <FilterSection
          title="Price Range"
          sectionKey="price"
          isExpanded={expandedSections.price}
          onToggle={() => toggleSection("price")}
        >
          <div className="px-1">
            <div className="relative pt-6 pb-2">
              <input
                type="range"
                min="0"
                max={maxPrice}
                value={localFilters.maxPrice}
                onChange={(e) =>
                  setLocalFilters({
                    ...localFilters,
                    maxPrice: parseInt(e.target.value),
                  })
                }
                className="w-full h-1.5 bg-gray-300 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-blue-600 [&::-webkit-slider-thumb]:border-4 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:shadow-lg"
              />
            </div>
            <div className="flex justify-between items-center mt-4">
              <div className="text-sm text-gray-600">$0</div>
              <div className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium">
                Up to ${localFilters.maxPrice}
              </div>
              <div className="text-sm text-gray-600">${maxPrice}</div>
            </div>
          </div>
        </FilterSection>

        {/* Stops */}
        <FilterSection
          title="Stops"
          sectionKey="stops"
          isExpanded={expandedSections.stops}
          onToggle={() => toggleSection("stops")}
        >
          <div className="space-y-3">
            {stopOptions.map((stop) => (
              <label
                key={stop.value}
                className="flex items-center justify-between p-3 rounded-lg border border-gray-300 hover:bg-gray-50 active:bg-gray-100 transition-colors touch-manipulation"
              >
                <span className="text-gray-900 font-medium">{stop.label}</span>
                <input
                  type="checkbox"
                  checked={localFilters.stops.includes(stop.value)}
                  onChange={(e) => {
                    const newStops = e.target.checked
                      ? [...localFilters.stops, stop.value]
                      : localFilters.stops.filter((s) => s !== stop.value);
                    setLocalFilters({ ...localFilters, stops: newStops });
                  }}
                  className="h-5 w-5 text-blue-600 border-gray-400 rounded focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
                />
              </label>
            ))}
          </div>
        </FilterSection>

        {/* Airlines */}
        {airlines.length > 0 && (
          <FilterSection
            title="Airlines"
            sectionKey="airlines"
            isExpanded={expandedSections.airlines}
            onToggle={() => toggleSection("airlines")}
          >
            <div className="max-h-60 overflow-y-auto -mr-4 pr-4">
              {airlines.map((airline) => (
                <label
                  key={airline}
                  className="flex items-center justify-between p-3 rounded-lg border border-gray-300 hover:bg-gray-50 active:bg-gray-100 transition-colors mb-2 last:mb-0 touch-manipulation"
                >
                  <span className="text-gray-900 font-medium">{airline}</span>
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
                    className="h-5 w-5 text-blue-600 border-gray-400 rounded focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
                  />
                </label>
              ))}
            </div>
          </FilterSection>
        )}

        {/* Duration - UPDATED to handle min property */}
        <FilterSection
          title="Max Duration"
          sectionKey="duration"
          isExpanded={expandedSections.duration}
          onToggle={() => toggleSection("duration")}
        >
          <div className="px-1">
            <div className="relative pt-6 pb-2">
              <input
                type="range"
                min="0"
                max={Math.ceil(maxDuration / 60)}
                value={Math.ceil(localFilters.duration.max / 60)}
                onChange={(e) =>
                  setLocalFilters({
                    ...localFilters,
                    duration: {
                      ...localFilters.duration,
                      max: parseInt(e.target.value) * 60,
                    },
                  })
                }
                className="w-full h-1.5 bg-gray-300 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-blue-600 [&::-webkit-slider-thumb]:border-4 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:shadow-lg"
              />
            </div>
            <div className="flex justify-between mt-4">
              <span className="text-sm text-gray-600">0h</span>
              <span className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium">
                Up to {Math.ceil(localFilters.duration.max / 60)}h
              </span>
              <span className="text-sm text-gray-600">
                {Math.ceil(maxDuration / 60)}h
              </span>
            </div>
          </div>
        </FilterSection>

        {/* Departure Time */}
        <FilterSection
          title="Departure Time"
          sectionKey="departure"
          isExpanded={expandedSections.departure}
          onToggle={() => toggleSection("departure")}
        >
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                From
              </label>
              <input
                type="time"
                value={localFilters.departureTime.start}
                onChange={(e) =>
                  setLocalFilters({
                    ...localFilters,
                    departureTime: {
                      ...localFilters.departureTime,
                      start: e.target.value,
                    },
                  })
                }
                className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base bg-white focus:ring-2 focus:ring-blue-600 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                To
              </label>
              <input
                type="time"
                value={localFilters.departureTime.end}
                onChange={(e) =>
                  setLocalFilters({
                    ...localFilters,
                    departureTime: {
                      ...localFilters.departureTime,
                      end: e.target.value,
                    },
                  })
                }
                className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base bg-white focus:ring-2 focus:ring-blue-600 focus:border-transparent"
              />
            </div>
          </div>
        </FilterSection>
      </div>

      {/* Apply Button */}
      <div className="sticky bottom-0 bg-white border-t border-gray-200 pt-4 pb-6 mt-6 -mx-6 px-6">
        <button
          onClick={handleApply}
          className="w-full bg-blue-600 text-white py-3 rounded-2xl font-semibold text-base active:scale-[0.98] transition-transform touch-manipulation"
        >
          Apply Filter
        </button>
      </div>
    </div>
  );
};

// Mobile Filters Bottom Sheet
const MobileFiltersSheet: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  filters: FlightFilters;
  onApplyFilters: (filters: FlightFilters) => void;
}> = ({ isOpen, onClose, filters, onApplyFilters }) => {
  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Filters">
      <MobileFiltersContent
        filters={filters}
        onApplyFilters={onApplyFilters}
        onClose={onClose}
      />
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
      className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden mb-4"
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

// Desktop Flight Card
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
  const { flights, filters, setSelectedFlight, setLoading, setFilters } =
    useFlightStore();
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

  // Filter flights - UPDATED to include duration.min check
  const filteredFlights = flights.filter((flight) => {
    const matchesPrice =
      flight.price.amount >= (filters.minPrice || 0) &&
      flight.price.amount <= (filters.maxPrice || 5000);
    const matchesStops = (filters.stops || []).includes(flight.stops);
    const matchesAirline =
      (filters.airlines || []).length === 0 ||
      flight.segments.some((segment) =>
        (filters.airlines || []).includes(segment.airline.name)
      );
    const matchesDuration =
      flight.duration >= (filters.duration?.min || 0) && // Check min duration
      flight.duration <= (filters.duration?.max || 1440);

    const matchesDepartureTime = () => {
      if (!filters.departureTime) return true;
      try {
        const departureDate = new Date(flight.segments[0].departure.time);
        const departureHour = departureDate.getHours();
        const departureMinute = departureDate.getMinutes();
        const departureTotalMinutes = departureHour * 60 + departureMinute;

        const [startHour, startMin] = filters.departureTime.start
          .split(":")
          .map(Number);
        const [endHour, endMin] = filters.departureTime.end
          .split(":")
          .map(Number);
        const startTotalMinutes = startHour * 60 + startMin;
        const endTotalMinutes = endHour * 60 + endMin;

        return (
          departureTotalMinutes >= startTotalMinutes &&
          departureTotalMinutes <= endTotalMinutes
        );
      } catch {
        return true;
      }
    };

    return (
      matchesPrice &&
      matchesStops &&
      matchesAirline &&
      matchesDuration &&
      matchesDepartureTime()
    );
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

  // FIXED: Ensure proper filter structure before applying
  const handleApplyFilters = (newFilters: FlightFilters) => {
    const completeFilters = {
      minPrice: newFilters.minPrice || 0,
      maxPrice: newFilters.maxPrice || 5000,
      stops: newFilters.stops || [0, 1, 2],
      airlines: newFilters.airlines || [],
      duration: {
        min: newFilters.duration?.min || 0, // Ensure min is included
        max: newFilters.duration?.max || 1440,
      },
      departureTime: {
        start: newFilters.departureTime?.start || "00:00",
        end: newFilters.departureTime?.end || "23:59",
      },
    };
    setFilters(completeFilters);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile Header */}
      <MobileHeader
        sortedFlightsLength={sortedFlights.length}
        filters={{
          ...filters,
          duration: {
            min: filters.duration?.min || 0, // Ensure min is included for display
            max: filters.duration?.max || 1440,
          },
        }}
        onShowSortSheet={() => setShowSortSheet(true)}
        onShowFiltersSheet={() => setShowFiltersSheet(true)}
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
        filters={{
          ...filters,
          duration: {
            min: filters.duration?.min || 0, // Ensure min is included
            max: filters.duration?.max || 1440,
          },
        }}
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
