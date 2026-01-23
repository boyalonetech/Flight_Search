import React, { useState, useEffect, useRef, useCallback } from "react";
import { useFlightStore } from "../store/flightStore";
import { flightApi } from "../services/flightApi";
import {
  Search,
  Users,
  Calendar,
  ChevronDown,
  Plane,
  Loader,
  X,
  MapPin,
  Globe,
  Building,
  Navigation,
  ArrowUp,
  ArrowDown,
  ChevronRight,
  Filter as FilterIcon,
  User,
  Sparkles,
  DollarSign,
  Clock as ClockIcon,
  Hash,
  Sunrise,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Location {
  iataCode: string;
  name: string;
  city: string;
  country: string;
  type: "AIRPORT" | "CITY" | "REGION";
}

export const FlightSearch: React.FC = () => {
  const {
    searchParams,
    setSearchParams,
    setLoading,
    setError,
    setFlights,
    isLoading,
  } = useFlightStore();
  const [originSuggestions, setOriginSuggestions] = useState<Location[]>([]);
  const [destinationSuggestions, setDestinationSuggestions] = useState<
    Location[]
  >([]);
  const [isSearching, setIsSearching] = useState(false);
  const [fetchingOrigin, setFetchingOrigin] = useState(false);
  const [fetchingDestination, setFetchingDestination] = useState(false);

  // Bottom sheet states
  const [showPassengerSheet, setShowPassengerSheet] = useState(false);
  const [showCabinClassSheet, setShowCabinClassSheet] = useState(false);
  const [showLocationSheet, setShowLocationSheet] = useState<
    "origin" | "destination" | null
  >(null);
  const [showPopularRoutes, setShowPopularRoutes] = useState(false);
  const [showFiltersSheet, setShowFiltersSheet] = useState(false);

  const cabinClasses = [
    { value: "economy", label: "Economy", icon: "✈️" },
    { value: "premium_economy", label: "Premium Economy", icon: "✨" },
    { value: "business", label: "Business", icon: "🛋️" },
    { value: "first", label: "First Class", icon: "👑" },
  ];

  // Close on Escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeAllSheets();
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, []);

  const closeAllSheets = () => {
    setShowPassengerSheet(false);
    setShowCabinClassSheet(false);
    setShowLocationSheet(null);
    setShowPopularRoutes(false);
    setShowFiltersSheet(false);
    setOriginSuggestions([]);
    setDestinationSuggestions([]);
  };

  const handleSearch = async () => {
    window.location.href = "#results";
    if (!searchParams.origin || !searchParams.destination) {
      setError("Please enter origin and destination");
      return;
    }

    if (searchParams.origin === searchParams.destination) {
      setError("Origin and destination cannot be the same");
      return;
    }

    const departureDate = new Date(searchParams.departureDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (departureDate < today) {
      setError("Departure date cannot be in the past");
      return;
    }

    setLoading(true);
    setError(null);
    setIsSearching(true);

    try {
      console.log("🔍 Starting flight search...");
      const flights = await flightApi.searchFlights(searchParams);
      console.log(`✅ Found ${flights.length} flights`);
      setFlights(flights);

      if (flights.length === 0) {
        setError(
          "No flights found for your search criteria. Try different dates or locations."
        );
      }
    } catch (err: any) {
      console.error("❌ Search error:", err);
      setError(err.message || "Failed to search flights. Please try again.");
      setFlights([]);
    } finally {
      setLoading(false);
      setIsSearching(false);
    }
  };

  // Get location suggestions
  const fetchLocationSuggestions = async (
    query: string,
    type: "origin" | "destination"
  ) => {
    if (query.length < 2) {
      if (type === "origin") setOriginSuggestions([]);
      else setDestinationSuggestions([]);
      return;
    }

    if (type === "origin") setFetchingOrigin(true);
    else setFetchingDestination(true);

    try {
      const airportSuggestions = await flightApi.getAirportSuggestions(query);

      const citySuggestions: Location[] = [
        {
          iataCode: "NYC",
          name: "New York City",
          city: "New York",
          country: "USA",
          type: "CITY",
        },
        {
          iataCode: "LON",
          name: "London",
          city: "London",
          country: "UK",
          type: "CITY",
        },
        {
          iataCode: "PAR",
          name: "Paris",
          city: "Paris",
          country: "France",
          type: "CITY",
        },
        {
          iataCode: "TYO",
          name: "Tokyo",
          city: "Tokyo",
          country: "Japan",
          type: "CITY",
        },
        {
          iataCode: "SYD",
          name: "Sydney",
          city: "Sydney",
          country: "Australia",
          type: "CITY",
        },
      ];

      const allSuggestions: Location[] = [
        ...airportSuggestions.map((airport) => ({
          ...airport,
          type: "AIRPORT" as const,
        })),
        ...citySuggestions.filter(
          (city) =>
            city.name.toLowerCase().includes(query.toLowerCase()) ||
            city.city.toLowerCase().includes(query.toLowerCase())
        ),
      ];

      const uniqueSuggestions = Array.from(
        new Map(allSuggestions.map((item) => [item.iataCode, item])).values()
      ).slice(0, 6);

      if (type === "origin") setOriginSuggestions(uniqueSuggestions);
      else setDestinationSuggestions(uniqueSuggestions);
    } catch (error) {
      console.error(`Failed to fetch ${type} suggestions:`, error);
      if (type === "origin") setOriginSuggestions([]);
      else setDestinationSuggestions([]);
    } finally {
      if (type === "origin") setFetchingOrigin(false);
      else setFetchingDestination(false);
    }
  };

  const debounce = (func: Function, delay: number) => {
    let timeoutId: NodeJS.Timeout;
    return (...args: any[]) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => func(...args), delay);
    };
  };

  const debouncedOriginFetch = useCallback(
    debounce((query: string) => fetchLocationSuggestions(query, "origin"), 300),
    []
  );

  const debouncedDestinationFetch = useCallback(
    debounce(
      (query: string) => fetchLocationSuggestions(query, "destination"),
      300
    ),
    []
  );

  const handleOriginChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchParams({ origin: value });
    debouncedOriginFetch(value);
  };

  const handleDestinationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchParams({ destination: value });
    debouncedDestinationFetch(value);
  };

  const selectLocation = (
    location: Location,
    type: "origin" | "destination"
  ) => {
    setSearchParams({ [type]: location.iataCode });
    setShowLocationSheet(null);
    setOriginSuggestions([]);
    setDestinationSuggestions([]);
  };

  const getPopularRoutes = () => [
    { origin: "JFK", destination: "LAX", label: "NYC → Los Angeles" },
    { origin: "LHR", destination: "CDG", label: "London → Paris" },
    { origin: "NYC", destination: "MIA", label: "New York → Miami" },
    { origin: "LAX", destination: "SFO", label: "LA → San Francisco" },
    { origin: "LON", destination: "NYC", label: "London → NYC" },
    { origin: "SYD", destination: "MEL", label: "Sydney → Melbourne" },
    { origin: "PAR", destination: "ROM", label: "Paris → Rome" },
    { origin: "DXB", destination: "LHR", label: "Dubai → London" },
  ];

  const handleQuickSearch = (origin: string, destination: string) => {
    setSearchParams({
      origin,
      destination,
      departureDate: new Date(Date.now() + 86400000 * 7)
        .toISOString()
        .split("T")[0],
    });
    setShowPopularRoutes(false);
  };

  const getLocationIcon = (type: "AIRPORT" | "CITY" | "REGION") => {
    switch (type) {
      case "AIRPORT":
        return <Plane className="h-4 w-4" />;
      case "CITY":
        return <Building className="h-4 w-4" />;
      case "REGION":
        return <Globe className="h-4 w-4" />;
      default:
        return <MapPin className="h-4 w-4" />;
    }
  };

  const getLocationColor = (type: "AIRPORT" | "CITY" | "REGION") => {
    switch (type) {
      case "AIRPORT":
        return "bg-blue-500/10 text-blue-600";
      case "CITY":
        return "bg-green-500/10 text-green-600";
      case "REGION":
        return "bg-purple-500/10 text-purple-600";
      default:
        return "bg-gray-500/10 text-gray-600";
    }
  };

  // Auto-populate return date for round trips
  useEffect(() => {
    if (searchParams.tripType === "round-trip" && !searchParams.returnDate) {
      const departureDate = new Date(searchParams.departureDate);
      const returnDate = new Date(departureDate);
      returnDate.setDate(departureDate.getDate() + 7);
      setSearchParams({
        returnDate: returnDate.toISOString().split("T")[0],
      });
    }
  }, [searchParams.tripType, searchParams.departureDate]);

  // ====================== REUSABLE BOTTOM SHEET COMPONENTS ======================

  const BottomSheetContainer = ({
    children,
    onClose,
    maxHeight = "85vh",
  }: {
    children: React.ReactNode;
    onClose: () => void;
    maxHeight?: string;
  }) => {
    const sheetRef = useRef<HTMLDivElement>(null);

    // Handle click outside
    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (
          sheetRef.current &&
          !sheetRef.current.contains(event.target as Node)
        ) {
          onClose();
        }
      };

      document.addEventListener("mousedown", handleClickOutside);
      return () =>
        document.removeEventListener("mousedown", handleClickOutside);
    }, [onClose]);

    return (
      <>
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-40 bg-black/50"
          onClick={onClose}
        />

        {/* Bottom Sheet */}
        <motion.div
          ref={sheetRef}
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          transition={{ type: "spring", damping: 25, stiffness: 200 }}
          className="fixed bottom-0 left-0 right-0 z-50 bg-white rounded-t-3xl shadow-2xl overflow-hidden"
          style={{ maxHeight }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Handle */}
          <div className="pt-4 pb-2 flex justify-center">
            <div className="h-1.5 w-16 bg-gray-300 rounded-full" />
          </div>
          {children}
        </motion.div>
      </>
    );
  };

  const LocationBottomSheet = ({
    type,
    onClose,
  }: {
    type: "origin" | "destination";
    onClose: () => void;
  }) => {
    const suggestions =
      type === "origin" ? originSuggestions : destinationSuggestions;
    const value =
      type === "origin" ? searchParams.origin : searchParams.destination;
    const fetching = type === "origin" ? fetchingOrigin : fetchingDestination;

    return (
      <BottomSheetContainer onClose={onClose}>
        {/* Header */}
        <div className="px-6 pb-4 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                {type === "origin" ? "From" : "To"}
              </h2>
              <p className="text-sm text-gray-500">
                Enter airport, city, or region
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-gray-100 transition-colors"
              aria-label="Close location selector"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Search Input */}
          <div className="mt-4 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              value={value}
              onChange={
                type === "origin" ? handleOriginChange : handleDestinationChange
              }
              placeholder="e.g., JFK, London, Tokyo..."
              className="w-full pl-10 pr-10 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-lg"
              autoFocus
            />
            {fetching && (
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                <Loader className="h-5 w-5 text-gray-400 animate-spin" />
              </div>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="px-6 py-4 overflow-y-auto max-h-[60vh]">
          {suggestions.length > 0 ? (
            <div className="space-y-2">
              {suggestions.map((location) => (
                <button
                  key={`${location.iataCode}-${location.type}`}
                  onClick={() => {
                    selectLocation(location, type);
                    onClose();
                  }}
                  className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors text-left"
                >
                  <div
                    className={`h-10 w-10 rounded-lg flex items-center justify-center ${getLocationColor(
                      location.type
                    )}`}
                  >
                    {getLocationIcon(location.type)}
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-gray-900">
                      {location.iataCode}
                    </div>
                    <div className="text-sm text-gray-600">{location.name}</div>
                    <div className="text-xs text-gray-500">
                      {location.city}, {location.country}
                    </div>
                  </div>
                  <ChevronRight className="h-5 w-5 text-gray-400" />
                </button>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <MapPin className="h-12 w-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">
                {value ? "No results found" : "Start typing to search"}
              </p>
              {!value && (
                <button
                  onClick={() => {
                    onClose();
                    setShowPopularRoutes(true);
                  }}
                  className="mt-4 text-blue-600 font-medium hover:text-blue-700 transition-colors"
                >
                  Browse popular routes
                </button>
              )}
            </div>
          )}
        </div>
      </BottomSheetContainer>
    );
  };

  const PassengerBottomSheet = ({ onClose }: { onClose: () => void }) => {
    const passengerTypes = [
      {
        key: "adults",
        label: "Adults",
        description: "12+ years",
        icon: "👤",
        value: searchParams.passengers.adults,
        min: 1,
      },
      {
        key: "children",
        label: "Children",
        description: "2-11 years",
        icon: "👧",
        value: searchParams.passengers.children,
        min: 0,
      },
      {
        key: "infants",
        label: "Infants",
        description: "Under 2 years",
        icon: "👶",
        value: searchParams.passengers.infants,
        min: 0,
        max: searchParams.passengers.adults,
      },
    ];

    return (
      <BottomSheetContainer onClose={onClose}>
        {/* Header */}
        <div className="px-6 pb-4 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Passengers</h2>
              <p className="text-sm text-gray-500">
                Select number of travelers
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-gray-100 transition-colors"
              aria-label="Close passenger selector"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="px-6 py-4 space-y-6">
          {passengerTypes.map(
            ({ key, label, description, icon, value, min, max }) => (
              <div key={key} className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 bg-gray-100 rounded-xl flex items-center justify-center text-2xl">
                    {icon}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{label}</p>
                    <p className="text-sm text-gray-500">{description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => {
                      const newValue = Math.max(min, value - 1);
                      setSearchParams({
                        passengers: {
                          ...searchParams.passengers,
                          [key]: newValue,
                        },
                      });
                    }}
                    className="h-10 w-10 flex items-center justify-center border-2 border-gray-200 rounded-xl hover:bg-gray-50 disabled:opacity-30 text-xl transition-colors"
                    disabled={value <= min}
                    aria-label={`Decrease ${label}`}
                  >
                    -
                  </button>
                  <span className="w-10 text-center font-bold text-2xl text-gray-900">
                    {value}
                  </span>
                  <button
                    onClick={() => {
                      if (max && value >= max) return;
                      setSearchParams({
                        passengers: {
                          ...searchParams.passengers,
                          [key]: value + 1,
                        },
                      });
                    }}
                    className="h-10 w-10 flex items-center justify-center border-2 border-gray-200 rounded-xl hover:bg-gray-50 text-xl disabled:opacity-30 transition-colors"
                    disabled={max ? value >= max : false}
                    aria-label={`Increase ${label}`}
                  >
                    +
                  </button>
                </div>
              </div>
            )
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-100">
          <button
            onClick={onClose}
            className="w-full py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors"
          >
            Done
          </button>
        </div>
      </BottomSheetContainer>
    );
  };

  const CabinClassBottomSheet = ({ onClose }: { onClose: () => void }) => {
    return (
      <BottomSheetContainer onClose={onClose}>
        {/* Header */}
        <div className="px-6 pb-4 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Cabin Class</h2>
              <p className="text-sm text-gray-500">
                Select your preferred class
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-gray-100 transition-colors"
              aria-label="Close cabin class selector"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="px-6 py-4 space-y-2">
          {cabinClasses.map((cabin) => (
            <button
              key={cabin.value}
              onClick={() => {
                setSearchParams({ cabinClass: cabin.value as any });
                onClose();
              }}
              className={`w-full flex items-center gap-4 p-4 rounded-xl transition-colors ${
                searchParams.cabinClass === cabin.value
                  ? "bg-blue-50 border border-blue-200"
                  : "hover:bg-gray-50"
              }`}
            >
              <div className="text-2xl">{cabin.icon}</div>
              <div className="flex-1 text-left">
                <div className="font-semibold text-gray-900">{cabin.label}</div>
                <div className="text-sm text-gray-500">
                  {cabin.value === "economy" && "Most affordable option"}
                  {cabin.value === "premium_economy" && "Extra comfort & space"}
                  {cabin.value === "business" && "Premium service & amenities"}
                  {cabin.value === "first" && "Ultimate luxury experience"}
                </div>
              </div>
              {searchParams.cabinClass === cabin.value && (
                <div className="h-5 w-5 rounded-full bg-blue-600 flex items-center justify-center">
                  <div className="h-2 w-2 rounded-full bg-white" />
                </div>
              )}
            </button>
          ))}
        </div>
      </BottomSheetContainer>
    );
  };

  const PopularRoutesBottomSheet = ({ onClose }: { onClose: () => void }) => {
    return (
      <BottomSheetContainer onClose={onClose}>
        {/* Header */}
        <div className="px-6 pb-4 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                Popular Routes
              </h2>
              <p className="text-sm text-gray-500">
                Quick search for popular destinations
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-gray-100 transition-colors"
              aria-label="Close popular routes"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="px-6 py-4 grid grid-cols-2 gap-3">
          {getPopularRoutes().map((route) => (
            <button
              key={`${route.origin}-${route.destination}`}
              onClick={() => {
                handleQuickSearch(route.origin, route.destination);
                onClose();
              }}
              className="flex flex-col items-center p-4 bg-gray-50 rounded-xl hover:bg-blue-50 hover:border hover:border-blue-200 transition-colors border border-transparent"
            >
              <div className="flex items-center justify-between w-full mb-2">
                <div className="font-bold text-lg text-gray-900">
                  {route.origin}
                </div>
                <Plane className="h-4 w-4 text-gray-400" />
                <div className="font-bold text-lg text-gray-900">
                  {route.destination}
                </div>
              </div>
              <div className="text-sm text-gray-600">{route.label}</div>
            </button>
          ))}
        </div>
      </BottomSheetContainer>
    );
  };

  const FiltersBottomSheet = ({ onClose }: { onClose: () => void }) => {
    const { filters, setFilters, flights, resetFilters } = useFlightStore();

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
      { value: 0, label: "Non-stop", icon: "✈️" },
      { value: 1, label: "1 stop", icon: "⏸️" },
      { value: 2, label: "2+ stops", icon: "⏸️⏸️" },
    ];

    const timeSlots = [
      { label: "Early Morning", start: "00:00", end: "06:00", icon: "🌙" },
      { label: "Morning", start: "06:00", end: "12:00", icon: "☀️" },
      { label: "Afternoon", start: "12:00", end: "18:00", icon: "🌤️" },
      { label: "Evening", start: "18:00", end: "00:00", icon: "🌆" },
    ];

    return (
      <BottomSheetContainer onClose={onClose} maxHeight="90vh">
        {/* Header */}
        <div className="px-6 pb-4 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-blue-100 rounded-xl flex items-center justify-center">
                <FilterIcon className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Filters</h2>
                <p className="text-sm text-gray-500">
                  Refine your search results
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={resetFilters}
                className="px-3 py-1.5 text-sm text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
              >
                Clear All
              </button>
              <button
                onClick={onClose}
                className="p-2 rounded-full hover:bg-gray-100 transition-colors"
                aria-label="Close filters"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Content - Scrollable */}
        <div className="px-6 py-4 overflow-y-auto max-h-[65vh] space-y-6">
          {/* Price Range */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <DollarSign className="h-4 w-4 text-green-600" />
                <h3 className="font-semibold text-gray-900">Price Range</h3>
              </div>
              <div className="text-lg font-bold text-blue-600">
                ${filters.maxPrice}
              </div>
            </div>
            <div className="px-2">
              <input
                type="range"
                min="0"
                max={maxPrice}
                value={filters.maxPrice}
                onChange={(e) =>
                  setFilters({ maxPrice: parseInt(e.target.value) })
                }
                className="w-full h-2 bg-gradient-to-r from-green-200 to-green-500 rounded-full appearance-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-green-500 [&::-webkit-slider-thumb]:shadow-lg"
              />
              <div className="flex justify-between mt-2 text-sm text-gray-600">
                <span>${filters.minPrice}</span>
                <span>${filters.maxPrice}</span>
              </div>
            </div>
          </div>

          {/* Stops */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Hash className="h-4 w-4 text-blue-600" />
              <h3 className="font-semibold text-gray-900">Stops</h3>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {stopOptions.map((stop) => (
                <button
                  key={stop.value}
                  onClick={() => {
                    const newStops = filters.stops.includes(stop.value)
                      ? filters.stops.filter((s) => s !== stop.value)
                      : [...filters.stops, stop.value];
                    setFilters({ stops: newStops });
                  }}
                  className={`flex flex-col items-center p-3 rounded-xl transition-colors ${
                    filters.stops.includes(stop.value)
                      ? "bg-blue-50 border-2 border-blue-200"
                      : "bg-gray-50 hover:bg-gray-100 border border-gray-200"
                  }`}
                >
                  <span className="text-xl mb-1">{stop.icon}</span>
                  <span className="text-sm font-medium">{stop.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Airlines */}
          {airlines.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Plane className="h-4 w-4 text-purple-600" />
                <h3 className="font-semibold text-gray-900">Airlines</h3>
              </div>
              <div className="space-y-2 max-h-32 overflow-y-auto pr-2">
                {airlines.map((airline) => (
                  <label
                    key={airline}
                    className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 cursor-pointer"
                  >
                    <span className="text-sm text-gray-900">{airline}</span>
                    <input
                      type="checkbox"
                      checked={filters.airlines.includes(airline)}
                      onChange={(e) => {
                        const newAirlines = e.target.checked
                          ? [...filters.airlines, airline]
                          : filters.airlines.filter((a) => a !== airline);
                        setFilters({ airlines: newAirlines });
                      }}
                      className="h-5 w-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Duration */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <ClockIcon className="h-4 w-4 text-orange-600" />
                <h3 className="font-semibold text-gray-900">Max Duration</h3>
              </div>
              <div className="text-lg font-bold text-orange-600">
                {Math.ceil(filters.duration.max / 60)}h
              </div>
            </div>
            <div className="px-2">
              <input
                type="range"
                min="0"
                max={Math.ceil(maxDuration / 60)}
                value={Math.ceil(filters.duration.max / 60)}
                onChange={(e) =>
                  setFilters({
                    duration: {
                      ...filters.duration,
                      max: parseInt(e.target.value) * 60,
                    },
                  })
                }
                className="w-full h-2 bg-gradient-to-r from-orange-200 to-orange-500 rounded-full appearance-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-orange-500 [&::-webkit-slider-thumb]:shadow-lg"
              />
              <div className="flex justify-between mt-2 text-sm text-gray-600">
                <span>0h</span>
                <span>{Math.ceil(filters.duration.max / 60)}h</span>
              </div>
            </div>
          </div>

          {/* Departure Time */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Sunrise className="h-4 w-4 text-pink-600" />
              <h3 className="font-semibold text-gray-900">Departure Time</h3>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-gray-600 mb-1">From</label>
                <input
                  type="time"
                  value={filters.departureTime.start}
                  onChange={(e) =>
                    setFilters({
                      departureTime: {
                        ...filters.departureTime,
                        start: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-600 mb-1">To</label>
                <input
                  type="time"
                  value={filters.departureTime.end}
                  onChange={(e) =>
                    setFilters({
                      departureTime: {
                        ...filters.departureTime,
                        end: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500"
                />
              </div>
            </div>
            {/* Quick Time Slots */}
            <div className="grid grid-cols-2 gap-2 mt-3">
              {timeSlots.map((slot) => (
                <button
                  key={slot.label}
                  onClick={() =>
                    setFilters({
                      departureTime: {
                        start: slot.start,
                        end: slot.end,
                      },
                    })
                  }
                  className={`flex items-center gap-2 p-2 rounded-lg text-sm transition-colors ${
                    filters.departureTime.start === slot.start &&
                    filters.departureTime.end === slot.end
                      ? "bg-pink-100 text-pink-700"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  <span className="text-lg">{slot.icon}</span>
                  <span>{slot.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-100 bg-gradient-to-r from-blue-50 to-white">
          <div className="flex gap-3">
            <button
              onClick={resetFilters}
              className="flex-1 py-3 border-2 border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-colors"
            >
              Reset
            </button>
            <button
              onClick={onClose}
              className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors"
            >
              Apply Filters
            </button>
          </div>
        </div>
      </BottomSheetContainer>
    );
  };

  return (
    <>
      {/* Mobile App Interface */}
      <div className="lg:hidden">
        {/* Header with Filter Button */}
        <div className="sticky top-0 z-10 bg-white border-b border-gray-100 px-4 py-3">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-gray-900">Book Flights</h1>
              <p className="text-xs text-gray-500">Find your perfect journey</p>
            </div>
            <div className="flex items-center gap-2">
              {/* Filter Button */}
              <button
                onClick={() => setShowFiltersSheet(true)}
                className="relative p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors"
                aria-label="Open filters"
              >
                <FilterIcon className="h-5 w-5 text-gray-600" />
              </button>
              <button className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors">
                <User className="h-5 w-5 text-gray-600" />
              </button>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="p-4 space-y-4">
          {/* Trip Type Switcher */}
          <div className="flex bg-gray-100 rounded-xl p-1">
            {(["one-way", "round-trip"] as const).map((type) => (
              <button
                key={type}
                onClick={() => setSearchParams({ tripType: type })}
                className={`flex-1 py-3 rounded-lg text-sm font-semibold transition-colors ${
                  searchParams.tripType === type
                    ? "bg-white text-blue-600 shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                {type.replace("-", " ").toUpperCase()}
              </button>
            ))}
          </div>

          {/* Location Cards */}
          <div className="space-y-3 relative">
            {/* Origin Card */}
            <div
              className="bg-white rounded-2xl p-4 border border-gray-200 active:scale-[0.98] transition-transform cursor-pointer"
              onClick={() => setShowLocationSheet("origin")}
            >
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-blue-100 rounded-xl flex items-center justify-center">
                  <ArrowUp className="h-5 w-5 text-blue-600" />
                </div>
                <div className="flex-1">
                  <div className="text-sm text-gray-500">From</div>
                  <div className="font-semibold text-gray-900">
                    {searchParams.origin || "Select origin"}
                  </div>
                </div>
                <ChevronDown className="h-5 w-5 text-gray-400" />
              </div>
            </div>

            {/* Destination Card */}
            <div
              className="bg-white rounded-2xl p-4 border border-gray-200 active:scale-[0.98] transition-transform cursor-pointer"
              onClick={() => setShowLocationSheet("destination")}
            >
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-green-100 rounded-xl flex items-center justify-center">
                  <ArrowDown className="h-5 w-5 text-green-600" />
                </div>
                <div className="flex-1">
                  <div className="text-sm text-gray-500">To</div>
                  <div className="font-semibold text-gray-900">
                    {searchParams.destination || "Select destination"}
                  </div>
                </div>
                <ChevronDown className="h-5 w-5 text-gray-400" />
              </div>
            </div>

            {/* Swap Locations Button */}
            <button
              onClick={() => {
                setSearchParams({
                  origin: searchParams.destination,
                  destination: searchParams.origin,
                });
              }}
              className="absolute left-1/2 transform -translate-x-1/2 -translate-y-4 bg-white border border-gray-300 h-10 w-10 rounded-full flex items-center justify-center shadow-lg hover:bg-gray-50 transition-colors z-10"
              aria-label="Swap origin and destination"
            >
              <Navigation className="h-5 w-5 text-gray-600" />
            </button>
          </div>

          {/* Dates Row */}
          <div className="grid grid-cols-2 gap-3">
            {/* Departure Date */}
            <div className="bg-white rounded-2xl p-4 border border-gray-200">
              <div className="flex items-center gap-3 mb-2">
                <Calendar className="h-5 w-5 text-purple-600" />
                <div className="text-sm text-gray-500">Departure</div>
              </div>
              <input
                type="date"
                value={searchParams.departureDate}
                onChange={(e) =>
                  setSearchParams({ departureDate: e.target.value })
                }
                min={new Date().toISOString().split("T")[0]}
                className="w-full text-lg font-semibold text-gray-900 focus:outline-none cursor-pointer"
              />
            </div>

            {/* Return Date */}
            {searchParams.tripType === "round-trip" && (
              <div className="bg-white rounded-2xl p-4 border border-gray-200">
                <div className="flex items-center gap-3 mb-2">
                  <Calendar className="h-5 w-5 text-orange-600" />
                  <div className="text-sm text-gray-500">Return</div>
                </div>
                <input
                  type="date"
                  value={searchParams.returnDate || ""}
                  onChange={(e) =>
                    setSearchParams({ returnDate: e.target.value })
                  }
                  min={searchParams.departureDate}
                  className="w-full text-lg font-semibold text-gray-900 focus:outline-none cursor-pointer"
                />
              </div>
            )}
          </div>

          {/* Passengers & Class Row */}
          <div className="grid grid-cols-2 gap-3">
            {/* Passengers Card */}
            <div
              className="bg-white rounded-2xl p-4 border border-gray-200 active:scale-[0.98] transition-transform cursor-pointer"
              onClick={() => setShowPassengerSheet(true)}
            >
              <div className="flex items-center gap-3 mb-2">
                <Users className="h-5 w-5 text-pink-600" />
                <div className="text-sm text-gray-500">Passengers</div>
              </div>
              <div className="text-lg font-semibold text-gray-900">
                {searchParams.passengers.adults +
                  searchParams.passengers.children +
                  searchParams.passengers.infants}{" "}
                Traveler(s)
              </div>
            </div>

            {/* Class Card */}
            <div
              className="bg-white rounded-2xl p-4 border border-gray-200 active:scale-[0.98] transition-transform cursor-pointer"
              onClick={() => setShowCabinClassSheet(true)}
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="h-5 w-5 bg-indigo-100 rounded flex items-center justify-center">
                  <span className="text-indigo-600 text-sm font-bold">C</span>
                </div>
                <div className="text-sm text-gray-500">Class</div>
              </div>
              <div className="text-lg font-semibold text-gray-900 capitalize">
                {searchParams.cabinClass.replace("_", " ")}
              </div>
            </div>
          </div>

          {/* Popular Routes Button */}
          <button
            onClick={() => setShowPopularRoutes(true)}
            className="w-full flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl border border-blue-100 hover:border-blue-200 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <Globe className="h-5 w-5 text-blue-600" />
              <div className="text-left">
                <div className="font-semibold text-gray-900">
                  Popular Routes
                </div>
                <div className="text-sm text-gray-500">Quick search</div>
              </div>
            </div>
            <ChevronRight className="h-5 w-5 text-gray-400" />
          </button>

          {/* Search Button */}
          <button
            onClick={handleSearch}
            disabled={
              !searchParams.origin ||
              !searchParams.destination ||
              isLoading ||
              isSearching
            }
            className="relative bottom-6 top-10 w-full z-10 flex items-center justify-center gap-3 py-4 bg-gradient-to-r from-blue-600 to-blue-600 text-white rounded-2xl font-bold text-lg shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed hover:from-blue-700 hover:to-blue-700 transition-all"
          >
            {isLoading || isSearching ? (
              <>
                <Loader className="h-6 w-6 animate-spin" />
                <span>Searching...</span>
              </>
            ) : (
              <>
                <Search className="h-6 w-6" />
                <span>Search Flights</span>
                <Sparkles className="h-5 w-5" />
              </>
            )}
          </button>

          {/* Bottom Padding for Search Button */}
          <div className="h-20" />
        </div>
      </div>

      {/* Desktop Interface */}
      <div className="hidden lg:block p-6">
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Search Flights
          </h2>
          <div className="space-y-4">
            <div className="flex space-x-2">
              {(["one-way", "round-trip"] as const).map((type) => (
                <button
                  key={type}
                  onClick={() => setSearchParams({ tripType: type })}
                  className={`px-4 py-2 rounded-lg font-medium ${
                    searchParams.tripType === type
                      ? "bg-blue-600 text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  {type.replace("-", " ")}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  From
                </label>
                <input
                  type="text"
                  value={searchParams.origin}
                  onChange={handleOriginChange}
                  placeholder="City or airport"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  To
                </label>
                <input
                  type="text"
                  value={searchParams.destination}
                  onChange={handleDestinationChange}
                  placeholder="City or airport"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Departure
                </label>
                <input
                  type="date"
                  value={searchParams.departureDate}
                  onChange={(e) =>
                    setSearchParams({ departureDate: e.target.value })
                  }
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              {searchParams.tripType === "round-trip" && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Return
                  </label>
                  <input
                    type="date"
                    value={searchParams.returnDate || ""}
                    onChange={(e) =>
                      setSearchParams({ returnDate: e.target.value })
                    }
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Passengers
                </label>
                <button
                  onClick={() => setShowPassengerSheet(true)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg text-left hover:bg-gray-50"
                >
                  {searchParams.passengers.adults +
                    searchParams.passengers.children +
                    searchParams.passengers.infants}{" "}
                  Traveler(s)
                </button>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Class
                </label>
                <button
                  onClick={() => setShowCabinClassSheet(true)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg text-left hover:bg-gray-50 capitalize"
                >
                  {searchParams.cabinClass.replace("_", " ")}
                </button>
              </div>
            </div>

            <button
              onClick={handleSearch}
              disabled={
                !searchParams.origin || !searchParams.destination || isLoading
              }
              className="w-full py-4 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? "Searching..." : "Search Flights"}
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Sheets with AnimatePresence */}
      <AnimatePresence>
        {showLocationSheet && (
          <LocationBottomSheet
            type={showLocationSheet}
            onClose={() => setShowLocationSheet(null)}
          />
        )}
        {showPassengerSheet && (
          <PassengerBottomSheet onClose={() => setShowPassengerSheet(false)} />
        )}
        {showCabinClassSheet && (
          <CabinClassBottomSheet
            onClose={() => setShowCabinClassSheet(false)}
          />
        )}
        {showPopularRoutes && (
          <PopularRoutesBottomSheet
            onClose={() => setShowPopularRoutes(false)}
          />
        )}
        {showFiltersSheet && (
          <FiltersBottomSheet onClose={() => setShowFiltersSheet(false)} />
        )}
      </AnimatePresence>
    </>
  );
};
