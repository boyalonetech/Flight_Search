import React, { useState, useEffect, useRef, useCallback } from "react";
import { useFlightStore } from "../../store/flightStore";
import { flightApi } from "../../services/flightApi";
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
  ArrowDown,
  ArrowUpIcon,
} from "lucide-react";

interface Location {
  iataCode: string;
  name: string;
  city: string;
  country: string;
  type: "AIRPORT" | "CITY" | "REGION";
}

export const FlightSearchLg: React.FC = () => {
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
  const [showPassengers, setShowPassengers] = useState(false);
  const [showCabinClass, setShowCabinClass] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [fetchingOrigin, setFetchingOrigin] = useState(false);
  const [fetchingDestination, setFetchingDestination] = useState(false);
  const [searchMode, setSearchMode] = useState<"AIRPORT" | "CITY" | "ANY">(
    "ANY"
  );

  const originRef = useRef<HTMLDivElement>(null);
  const destinationRef = useRef<HTMLDivElement>(null);
  const passengerRef = useRef<HTMLDivElement>(null);
  const cabinClassRef = useRef<HTMLDivElement>(null);

  const cabinClasses = [
    { value: "economy", label: "Economy" },
    { value: "premium_economy", label: "Premium Economy" },
    { value: "business", label: "Business" },
    { value: "first", label: "First Class" },
  ];

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        originRef.current &&
        !originRef.current.contains(event.target as Node)
      ) {
        setOriginSuggestions([]);
      }
      if (
        destinationRef.current &&
        !destinationRef.current.contains(event.target as Node)
      ) {
        setDestinationSuggestions([]);
      }
      if (
        passengerRef.current &&
        !passengerRef.current.contains(event.target as Node)
      ) {
        setShowPassengers(false);
      }
      if (
        cabinClassRef.current &&
        !cabinClassRef.current.contains(event.target as Node)
      ) {
        setShowCabinClass(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = async () => {
    //move to the search screen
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
    } catch (err: unknown) {
      console.error("❌ Search error:", err);
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Failed to search flights. Please try again.";
      setError(errorMessage);
      setFlights([]);
    } finally {
      setLoading(false);
      setIsSearching(false);
    }
  };

  // Get location suggestions (airports, cities, regions)
  const fetchLocationSuggestions = useCallback(
    async (query: string, type: "origin" | "destination") => {
      if (query.length < 2) {
        if (type === "origin") setOriginSuggestions([]);
        else setDestinationSuggestions([]);
        return;
      }

      if (type === "origin") setFetchingOrigin(true);
      else setFetchingDestination(true);

      try {
        // For now, use airport suggestions but extend to include cities
        const airportSuggestions = await flightApi.getAirportSuggestions(query);

        // Add some city examples for demonstration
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

        // Filter based on search mode
        let filteredSuggestions = allSuggestions;
        if (searchMode === "AIRPORT") {
          filteredSuggestions = allSuggestions.filter(
            (loc) => loc.type === "AIRPORT"
          );
        } else if (searchMode === "CITY") {
          filteredSuggestions = allSuggestions.filter(
            (loc) => loc.type === "CITY"
          );
        }

        // Remove duplicates and limit results
        const uniqueSuggestions = Array.from(
          new Map(
            filteredSuggestions.map((item) => [item.iataCode, item])
          ).values()
        ).slice(0, 8);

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
    },
    [searchMode]
  );

  // Debounced location suggestions
  const debouncedOriginFetch = useCallback(
    (query: string) => {
      const timeoutId = setTimeout(() => {
        fetchLocationSuggestions(query, "origin");
      }, 300);
      return () => clearTimeout(timeoutId);
    },
    [fetchLocationSuggestions]
  );

  const debouncedDestinationFetch = useCallback(
    (query: string) => {
      const timeoutId = setTimeout(() => {
        fetchLocationSuggestions(query, "destination");
      }, 300);
      return () => clearTimeout(timeoutId);
    },
    [fetchLocationSuggestions]
  );

  const handleOriginChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchParams({ origin: value });
    const cleanup = debouncedOriginFetch(value);
    return cleanup;
  };

  const handleDestinationChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const value = e.target.value;
    setSearchParams({ destination: value });
    const cleanup = debouncedDestinationFetch(value);
    return cleanup;
  };

  const selectLocation = (
    location: Location,
    type: "origin" | "destination"
  ) => {
    setSearchParams({ [type]: location.iataCode });
    if (type === "origin") {
      setOriginSuggestions([]);
    } else {
      setDestinationSuggestions([]);
    }
  };

  const clearLocation = (type: "origin" | "destination") => {
    setSearchParams({ [type]: "" });
    if (type === "origin") {
      setOriginSuggestions([]);
    } else {
      setDestinationSuggestions([]);
    }
  };

  const getPopularRoutes = () => [
    { origin: "JFK", destination: "LAX", label: "NYC → Los Angeles" },
    { origin: "LHR", destination: "CDG", label: "London → Paris" },
    { origin: "NYC", destination: "MIA", label: "New York → Miami" },
    { origin: "LAX", destination: "SFO", label: "Los Angeles → San Francisco" },
    { origin: "LON", destination: "NYC", label: "London → New York" },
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
    setOriginSuggestions([]);
    setDestinationSuggestions([]);
  };

  // Get location type icon
  const getLocationIcon = (type: "AIRPORT" | "CITY" | "REGION") => {
    switch (type) {
      case "AIRPORT":
        return <Plane className="h-3 w-3" />;
      case "CITY":
        return <Building className="h-3 w-3" />;
      case "REGION":
        return <Globe className="h-3 w-3" />;
      default:
        return <MapPin className="h-3 w-3" />;
    }
  };

  // Get location type color
  const getLocationColor = (type: "AIRPORT" | "CITY" | "REGION") => {
    switch (type) {
      case "AIRPORT":
        return "bg-blue-100 text-blue-700";
      case "CITY":
        return "bg-green-100 text-green-700";
      case "REGION":
        return "bg-purple-100 text-purple-700";
      default:
        return "bg-gray-100 text-gray-700";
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
  }, [
    searchParams.tripType,
    searchParams.departureDate,
    searchParams.returnDate,
    setSearchParams,
  ]);

  return (
    <div className="xl:p-6 lg:p-8 md:bg-white rounded-[30px] scale-[0.90] shadow-xl w-full max-w-6xl mx-auto ">
      {/* Header with Search Mode Toggle */}
      <div className="mb-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl head font-bold text-gray-900 mb-2">
              Find Your Perfect Flight
            </h1>
            <p className="text-gray-600">
              Search flights from airports, cities, and regions worldwide
            </p>
          </div>

          {/* Search Mode Toggle */}
          <div className="flex flex-wrap gap-2">
            <span className="text-sm text-gray-600 flex items-center">
              <Navigation className="h-4 w-4 mr-1" />
              Search by:
            </span>
            <div className="flex bg-gray-100 rounded-lg p-1">
              {[
                {
                  mode: "ANY" as const,
                  label: "Any",
                  icon: <Globe className="h-3 w-3" />,
                },
                {
                  mode: "AIRPORT" as const,
                  label: "Airports",
                  icon: <Plane className="h-3 w-3" />,
                },
                {
                  mode: "CITY" as const,
                  label: "Cities",
                  icon: <Building className="h-3 w-3" />,
                },
              ].map(({ mode, label, icon }) => (
                <button
                  key={mode}
                  onClick={() => setSearchMode(mode)}
                  className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors flex items-center gap-1.5 ${
                    searchMode === mode
                      ? "bg-white text-blue-600 shadow-sm"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  {icon}
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        {/* Trip Type */}
        <div className="flex space-x-2">
          {(["one-way", "round-trip"] as const).map((type) => (
            <button
              key={type}
              onClick={() => setSearchParams({ tripType: type })}
              className={`flex-1 py-3 px-4 rounded-lg text-sm font-medium transition-colors ${
                searchParams.tripType === type
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {type.replace("-", " ").toUpperCase()}
            </button>
          ))}
        </div>

        {/* Origin & Destination - Full Width Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Origin */}
          <div className="relative" ref={originRef}>
            <label className="block text-sm font-semibold text-gray-800 mb-2">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 bg-blue-100 rounded-lg flex items-center justify-center">
                  <ArrowUpIcon className="h-4 w-4 text-blue-600" />
                </div>
                <span>From</span>
              </div>
            </label>
            <div className="relative">
              <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
                <MapPin className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                value={searchParams.origin}
                onChange={handleOriginChange}
                placeholder="Airport code, city, or region..."
                className="w-full pl-12 pr-12 py-2.5 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-lg"
              />
              {searchParams.origin && (
                <button
                  onClick={() => clearLocation("origin")}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2"
                >
                  <X className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                </button>
              )}
              {fetchingOrigin && (
                <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
                  <Loader className="h-5 w-5 text-gray-400 animate-spin" />
                </div>
              )}
            </div>
            {originSuggestions.length > 0 && (
              <div className="absolute z-20 w-full mt-2 bg-white border border-gray-200 rounded-xl shadow-2xl max-h-80 overflow-y-auto">
                {originSuggestions.map((location) => (
                  <button
                    key={`${location.iataCode}-${location.type}`}
                    onClick={() => selectLocation(location, "origin")}
                    className="w-full text-left px-4 py-4 hover:bg-blue-50 transition-colors border-b border-gray-100 last:border-b-0"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div
                          className={`h-8 w-8 rounded-lg flex items-center justify-center ${getLocationColor(
                            location.type
                          )}`}
                        >
                          {getLocationIcon(location.type)}
                        </div>
                        <div>
                          <div className="font-bold text-gray-900 text-lg">
                            {location.iataCode}
                          </div>
                          <div className="text-sm text-gray-600">
                            {location.name}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div
                          className={`text-xs px-2 py-1 rounded-full ${getLocationColor(
                            location.type
                          )}`}
                        >
                          {location.type.toLowerCase()}
                        </div>
                      </div>
                    </div>
                    <div className="text-sm text-gray-500 mt-1 ml-11">
                      {location.city}, {location.country}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Destination */}
          <div className="relative" ref={destinationRef}>
            <label className="block text-sm font-semibold text-gray-800 mb-2">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 bg-green-100 rounded-lg flex items-center justify-center">
                  <ArrowDown className="h-4 w-4 text-green-600" />
                </div>
                <span>To</span>
              </div>
            </label>
            <div className="relative">
              <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
                <MapPin className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                value={searchParams.destination}
                onChange={handleDestinationChange}
                placeholder="Airport code, city, or region..."
                className="w-full pl-12 pr-12 py-2.5 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100 text-lg"
              />
              {searchParams.destination && (
                <button
                  onClick={() => clearLocation("destination")}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2"
                >
                  <X className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                </button>
              )}
              {fetchingDestination && (
                <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
                  <Loader className="h-5 w-5 text-gray-400 animate-spin" />
                </div>
              )}
            </div>
            {destinationSuggestions.length > 0 && (
              <div className="absolute z-20 w-full mt-2 bg-white border border-gray-200 rounded-xl shadow-2xl max-h-80 overflow-y-auto">
                {destinationSuggestions.map((location) => (
                  <button
                    key={`${location.iataCode}-${location.type}`}
                    onClick={() => selectLocation(location, "destination")}
                    className="w-full text-left px-4 py-4 hover:bg-green-50 transition-colors border-b border-gray-100 last:border-b-0"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div
                          className={`h-8 w-8 rounded-lg flex items-center justify-center ${getLocationColor(
                            location.type
                          )}`}
                        >
                          {getLocationIcon(location.type)}
                        </div>
                        <div>
                          <div className="font-bold text-gray-900 text-lg">
                            {location.iataCode}
                          </div>
                          <div className="text-sm text-gray-600">
                            {location.name}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div
                          className={`text-xs px-2 py-1 rounded-full ${getLocationColor(
                            location.type
                          )}`}
                        >
                          {location.type.toLowerCase()}
                        </div>
                      </div>
                    </div>
                    <div className="text-sm text-gray-500 mt-1 ml-11">
                      {location.city}, {location.country}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Popular Routes */}
        {!searchParams.origin && !searchParams.destination && (
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <Globe className="h-5 w-5 text-blue-600" />
              <h3 className="text-lg font-semibold text-gray-900">
                Popular Routes
              </h3>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {getPopularRoutes().map((route) => (
                <button
                  key={`${route.origin}-${route.destination}`}
                  onClick={() =>
                    handleQuickSearch(route.origin, route.destination)
                  }
                  className="bg-white hover:bg-blue-50 border border-gray-200 rounded-xl p-3 text-left transition-all hover:shadow-md hover:-translate-y-0.5"
                >
                  <div className="flex items-center justify-between mb-1">
                    <div className="font-bold text-gray-900">
                      {route.origin}
                    </div>
                    <Plane className="h-3 w-3 text-gray-400" />
                    <div className="font-bold text-gray-900">
                      {route.destination}
                    </div>
                  </div>
                  <div className="text-xs text-gray-600">{route.label}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Dates & Passengers - Full Width Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Departure Date */}
          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-2">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Calendar className="h-4 w-4 text-blue-600" />
                </div>
                <span>Departure Date</span>
              </div>
            </label>
            <div className="relative">
              <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
                <Calendar className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="date"
                value={searchParams.departureDate}
                onChange={(e) =>
                  setSearchParams({ departureDate: e.target.value })
                }
                min={new Date().toISOString().split("T")[0]}
                className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-lg"
              />
            </div>
          </div>

          {/* Return Date */}
          {searchParams.tripType === "round-trip" && (
            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-2">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Calendar className="h-4 w-4 text-blue-600" />
                  </div>
                  <span>Return Date</span>
                </div>
              </label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
                  <Calendar className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="date"
                  value={searchParams.returnDate || ""}
                  onChange={(e) =>
                    setSearchParams({ returnDate: e.target.value })
                  }
                  min={searchParams.departureDate}
                  className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-lg"
                />
              </div>
            </div>
          )}

          {/* Passengers */}
          <div className="relative" ref={passengerRef}>
            <label className="block text-sm font-semibold text-gray-800 mb-2">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Users className="h-4 w-4 text-blue-600" />
                </div>
                <span>Passengers</span>
              </div>
            </label>
            <button
              onClick={() => setShowPassengers(!showPassengers)}
              className="w-full flex items-center justify-between px-4 py-2 border-2 border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center space-x-3">
                <Users className="h-5 w-5 text-gray-400" />
                <div className="text-left">
                  <div className="font-bold text-gray-900 text-lg">
                    {searchParams.passengers.adults +
                      searchParams.passengers.children +
                      searchParams.passengers.infants}{" "}
                    Traveler(s)
                  </div>
                  <div className="text-sm text-gray-600">
                    {searchParams.passengers.adults} Adult
                    {searchParams.passengers.children > 0 &&
                      `, ${searchParams.passengers.children} Child`}
                    {searchParams.passengers.infants > 0 &&
                      `, ${searchParams.passengers.infants} Infant`}
                  </div>
                </div>
              </div>
              <ChevronDown
                className={`h-5 w-5 text-gray-400 transition-transform ${
                  showPassengers ? "rotate-180" : ""
                }`}
              />
            </button>

            {showPassengers && (
              <div className="absolute z-20 w-full mt-2 bg-white border border-gray-200 rounded-xl shadow-2xl p-6">
                <div className="space-y-6">
                  {[
                    {
                      key: "adults" as const,
                      label: "Adults",
                      description: "12+ years",
                      icon: "👤",
                      value: searchParams.passengers.adults,
                    },
                    {
                      key: "children" as const,
                      label: "Children",
                      description: "2-11 years",
                      icon: "👧",
                      value: searchParams.passengers.children,
                    },
                    {
                      key: "infants" as const,
                      label: "Infants",
                      description: "Under 2 years",
                      icon: "👶",
                      value: searchParams.passengers.infants,
                    },
                  ].map(({ key, label, description, icon, value }) => (
                    <div
                      key={key}
                      className="flex items-center justify-between"
                    >
                      <div className="flex items-center gap-4">
                        <div className="h-12 w-12 bg-gray-100 rounded-xl flex items-center justify-center text-2xl">
                          {icon}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">{label}</p>
                          <p className="text-sm text-gray-600">{description}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        <button
                          onClick={() => {
                            const newValue = Math.max(
                              key === "adults" ? 1 : 0,
                              value - 1
                            );
                            setSearchParams({
                              passengers: {
                                ...searchParams.passengers,
                                [key]: newValue,
                              },
                            });
                          }}
                          className="h-10 w-10 flex items-center justify-center border-2 border-gray-200 rounded-xl hover:bg-gray-50 disabled:opacity-50 text-xl"
                          disabled={value <= (key === "adults" ? 1 : 0)}
                        >
                          -
                        </button>
                        <span className="w-10 text-center font-bold text-2xl text-gray-900">
                          {value}
                        </span>
                        <button
                          onClick={() => {
                            setSearchParams({
                              passengers: {
                                ...searchParams.passengers,
                                [key]: value + 1,
                              },
                            });
                          }}
                          className="h-10 w-10 flex items-center justify-center border-2 border-gray-200 rounded-xl hover:bg-gray-50 text-xl"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Cabin Class & Search Button */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Cabin Class */}
          <div className="relative" ref={cabinClassRef}>
            <label className="block text-sm font-semibold text-gray-800 mb-2">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 bg-indigo-100 rounded-lg flex items-center justify-center">
                  <span className="text-indigo-600 font-bold">C</span>
                </div>
                <span>Cabin Class</span>
              </div>
            </label>
            <button
              onClick={() => setShowCabinClass(!showCabinClass)}
              className="w-full flex items-center justify-between px-4 py-4 border-2 border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
            >
              <span className="font-bold text-gray-900 text-lg capitalize">
                {searchParams.cabinClass.replace("_", " ")}
              </span>
              <ChevronDown
                className={`h-5 w-5 text-gray-400 transition-transform ${
                  showCabinClass ? "rotate-180" : ""
                }`}
              />
            </button>

            {showCabinClass && (
              <div className="absolute z-20 w-full mt-2 bg-white border border-gray-200 rounded-xl shadow-2xl overflow-hidden">
                {cabinClasses.map((cabin) => (
                  <button
                    key={cabin.value}
                    onClick={() => {
                      setSearchParams({ cabinClass: cabin.value });
                      setShowCabinClass(false);
                    }}
                    className={`w-full text-left px-6 py-4 hover:bg-blue-50 transition-colors border-b border-gray-100 last:border-b-0 ${
                      searchParams.cabinClass === cabin.value
                        ? "bg-blue-50 text-blue-700"
                        : "text-gray-900"
                    }`}
                  >
                    <div className="font-semibold">{cabin.label}</div>
                    <div className="text-sm text-gray-600">
                      {cabin.value === "economy" && "Most affordable option"}
                      {cabin.value === "premium_economy" &&
                        "Extra comfort & space"}
                      {cabin.value === "business" &&
                        "Premium service & amenities"}
                      {cabin.value === "first" && "Ultimate luxury experience"}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Search Button */}
          <div className="flex flex-col justify-end">
            <button
              onClick={handleSearch}
              disabled={
                !searchParams.origin ||
                !searchParams.destination ||
                isLoading ||
                isSearching
              }
              className="w-full flex items-center justify-center space-x-3 py-4 bg-gradient-to-r from-blue-600 to-blue-600 text-white rounded-xl font-bold text-lg hover:from-blue-700 hover:to-blue-700 transition-all transform hover:-translate-y-0.5 hover:shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {isLoading || isSearching ? (
                <>
                  <Loader className="h-6 w-6 animate-spin" />
                  <span>Searching Flights...</span>
                </>
              ) : (
                <>
                  <Search className="h-6 w-6" />
                  <span>Search Flights</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Search Tips */}
        <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-2xl p-6">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 bg-yellow-100 rounded-xl flex items-center justify-center flex-shrink-0">
              <span className="text-yellow-600 font-bold">💡</span>
            </div>
            <div className="flex flex-col">
              <h1 className="font-semibold text-gray-900 mb-1">Search Tips</h1>
              <br />
              <details>
                <summary className="cursor-pointer">
                  Search by airport code (JFK), city name (New York), or region
                </summary>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• For best results, search dates 7+ days in advance</li>
                  <li>
                    • Try popular routes like London to New York or Dubai to
                    Singapore
                  </li>
                  <li>
                    • Use the search mode toggle to filter by airports or cities
                    only
                  </li>
                </ul>
              </details>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
