import React, { useState, useEffect, useRef } from "react";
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
  Globe,
  MapPin,
  Clock,
} from "lucide-react";
import { Airport } from "@/types";

export const FlightSearch: React.FC = () => {
  const {
    searchParams,
    setSearchParams,
    setLoading,
    setError,
    setFlights,
    isLoading,
  } = useFlightStore();
  const [originSuggestions, setOriginSuggestions] = useState<Airport[]>([]);
  const [destinationSuggestions, setDestinationSuggestions] = useState<
    Airport[]
  >([]);
  const [showPassengers, setShowPassengers] = useState(false);
  const [showCabinClass, setShowCabinClass] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [fetchingOrigin, setFetchingOrigin] = useState(false);
  const [fetchingDestination, setFetchingDestination] = useState(false);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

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

  // Handle responsive layout
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setShowMobileFilters(false);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleSearch = async () => {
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
        setError("No flights found. Try different dates or airports.");
      }
    } catch (err: any) {
      console.error("❌ Search error:", err);
      setError(err.message || "Failed to search flights. Please try again.");
      setFlights([]);
    } finally {
      setLoading(false);
      setIsSearching(false);
      setShowMobileFilters(false);
    }

    window.location.href = "#results";
  };

  // Enhanced airport search with city and country support
  const debounce = (func: Function, delay: number) => {
    let timeoutId: NodeJS.Timeout;
    return (...args: any[]) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => func(...args), delay);
    };
  };

  const fetchOriginSuggestions = async (query: string) => {
    if (query.length < 2) {
      setOriginSuggestions([]);
      return;
    }

    setFetchingOrigin(true);
    try {
      const suggestions = await flightApi.getAirportSuggestions(query);
      setOriginSuggestions(suggestions);
    } catch (error) {
      console.error("Failed to fetch origin suggestions:", error);
      setOriginSuggestions([]);
    } finally {
      setFetchingOrigin(false);
    }
  };

  const fetchDestinationSuggestions = async (query: string) => {
    if (query.length < 2) {
      setDestinationSuggestions([]);
      return;
    }

    setFetchingDestination(true);
    try {
      const suggestions = await flightApi.getAirportSuggestions(query);
      setDestinationSuggestions(suggestions);
    } catch (error) {
      console.error("Failed to fetch destination suggestions:", error);
      setDestinationSuggestions([]);
    } finally {
      setFetchingDestination(false);
    }
  };

  const debouncedOriginFetch = React.useCallback(
    debounce(fetchOriginSuggestions, 300),
    []
  );

  const debouncedDestinationFetch = React.useCallback(
    debounce(fetchDestinationSuggestions, 300),
    []
  );

  const handleOriginChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchParams({ origin: value });
    debouncedOriginFetch(value);
  };

  const handleDestinationChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const value = e.target.value;
    setSearchParams({ destination: value });
    debouncedDestinationFetch(value);
  };

  const selectAirport = (airport: Airport, type: "origin" | "destination") => {
    setSearchParams({ [type]: airport.iataCode });
    if (type === "origin") {
      setOriginSuggestions([]);
    } else {
      setDestinationSuggestions([]);
    }
  };

  const clearAirport = (type: "origin" | "destination") => {
    setSearchParams({ [type]: "" });
    if (type === "origin") {
      setOriginSuggestions([]);
    } else {
      setDestinationSuggestions([]);
    }
  };

  // Worldwide popular routes
  const getPopularRoutes = () => [
    { origin: "JFK", destination: "LAX", label: "New York → Los Angeles" },
    { origin: "LHR", destination: "CDG", label: "London → Paris" },
    { origin: "DXB", destination: "SIN", label: "Dubai → Singapore" },
    { origin: "SYD", destination: "AKL", label: "Sydney → Auckland" },
    { origin: "NRT", destination: "ICN", label: "Tokyo → Seoul" },
    { origin: "FRA", destination: "MAD", label: "Frankfurt → Madrid" },
    { origin: "SFO", destination: "YVR", label: "San Francisco → Vancouver" },
    { origin: "GRU", destination: "EZE", label: "São Paulo → Buenos Aires" },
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

  return (
    <div className="p-4 md:p-6">
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-text-primary">
          Search Flights
        </h2>
        <button
          onClick={() => setShowMobileFilters(!showMobileFilters)}
          className="p-2 bg-surface rounded-lg"
        >
          <span className="text-sm font-medium">Filters</span>
        </button>
      </div>

      <div className="space-y-4">
        {/* Trip Type - Responsive */}
        <div className="flex flex-wrap gap-2">
          {(["one-way", "round-trip"] as const).map((type) => (
            <button
              key={type}
              onClick={() => setSearchParams({ tripType: type })}
              className={`flex-1 min-w-[120px] py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                searchParams.tripType === type
                  ? "bg-primary text-white"
                  : "bg-surface text-text-secondary hover:bg-border"
              }`}
            >
              <span className="hidden sm:inline">
                {type.replace("-", " ").toUpperCase()}
              </span>
              <span className="sm:hidden">
                {type === "one-way" ? "One Way" : "Round"}
              </span>
            </button>
          ))}
        </div>

        {/* Origin & Destination - Stack on mobile */}
        <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
          {/* Origin */}
          <div className="relative" ref={originRef}>
            <label className="block text-sm font-medium text-text-secondary mb-1">
              <span className="flex items-center gap-1">
                <Plane className="h-4 w-4" />
                From
              </span>
            </label>
            <div className="relative">
              <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
                <MapPin className="h-5 w-5 text-text-secondary" />
              </div>
              <input
                type="text"
                value={searchParams.origin}
                onChange={handleOriginChange}
                placeholder="Airport, city or country..."
                className="w-full pl-10 pr-10 py-3 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-sm md:text-base"
              />
              {searchParams.origin && (
                <button
                  onClick={() => clearAirport("origin")}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2"
                >
                  <X className="h-4 w-4 text-text-secondary hover:text-text-primary" />
                </button>
              )}
              {fetchingOrigin && (
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                  <Loader className="h-4 w-4 text-text-secondary animate-spin" />
                </div>
              )}
            </div>
            {originSuggestions.length > 0 && (
              <div className="absolute z-50 w-full mt-1 bg-white border border-border rounded-lg shadow-lg max-h-64 overflow-y-auto">
                {originSuggestions.map((airport) => (
                  <button
                    key={`${airport.iataCode}-${airport.name}`}
                    onClick={() => selectAirport(airport, "origin")}
                    className="w-full text-left px-4 py-3 hover:bg-surface transition-colors border-b border-border last:border-b-0"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0">
                        <div className="h-8 w-8 bg-primary/10 rounded-full flex items-center justify-center">
                          <Plane className="h-4 w-4 text-primary" />
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <div className="font-semibold text-text-primary truncate">
                            {airport.iataCode}
                          </div>
                          <div className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">
                            Airport
                          </div>
                        </div>
                        <div className="text-sm text-text-primary truncate">
                          {airport.name}
                        </div>
                        <div className="text-xs text-text-secondary truncate">
                          {airport.city}, {airport.country}
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Destination */}
          <div className="relative" ref={destinationRef}>
            <label className="block text-sm font-medium text-text-secondary mb-1">
              <span className="flex items-center gap-1">
                <Plane className="h-4 w-4 rotate-45" />
                To
              </span>
            </label>
            <div className="relative">
              <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
                <MapPin className="h-5 w-5 text-text-secondary" />
              </div>
              <input
                type="text"
                value={searchParams.destination}
                onChange={handleDestinationChange}
                placeholder="Airport, city or country..."
                className="w-full pl-10 pr-10 py-3 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-sm md:text-base"
              />
              {searchParams.destination && (
                <button
                  onClick={() => clearAirport("destination")}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2"
                >
                  <X className="h-4 w-4 text-text-secondary hover:text-text-primary" />
                </button>
              )}
              {fetchingDestination && (
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                  <Loader className="h-4 w-4 text-text-secondary animate-spin" />
                </div>
              )}
            </div>
            {destinationSuggestions.length > 0 && (
              <div className="absolute z-50 w-full mt-1 bg-white border border-border rounded-lg shadow-lg max-h-64 overflow-y-auto">
                {destinationSuggestions.map((airport) => (
                  <button
                    key={`${airport.iataCode}-${airport.name}`}
                    onClick={() => selectAirport(airport, "destination")}
                    className="w-full text-left px-4 py-3 hover:bg-surface transition-colors border-b border-border last:border-b-0"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0">
                        <div className="h-8 w-8 bg-primary/10 rounded-full flex items-center justify-center">
                          <Plane className="h-4 w-4 text-primary" />
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <div className="font-semibold text-text-primary truncate">
                            {airport.iataCode}
                          </div>
                          <div className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">
                            Airport
                          </div>
                        </div>
                        <div className="text-sm text-text-primary truncate">
                          {airport.name}
                        </div>
                        <div className="text-xs text-text-secondary truncate">
                          {airport.city}, {airport.country}
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Quick Search Suggestions - Responsive */}
        {(!searchParams.origin || !searchParams.destination) && (
          <div className="mt-3">
            <p className="text-sm text-text-secondary mb-2 flex items-center gap-1">
              <Globe className="h-4 w-4" />
              Popular worldwide routes:
            </p>
            <div className="flex flex-wrap gap-2">
              {getPopularRoutes().map((route) => (
                <button
                  key={`${route.origin}-${route.destination}`}
                  onClick={() =>
                    handleQuickSearch(route.origin, route.destination)
                  }
                  className="px-3 py-1.5 text-xs bg-surface hover:bg-border text-text-primary rounded-lg transition-colors border border-border flex items-center gap-1"
                >
                  <span className="font-medium">{route.origin}</span>
                  <span className="text-text-secondary">→</span>
                  <span className="font-medium">{route.destination}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Mobile Filters Toggle */}
        {showMobileFilters && (
          <div className="md:hidden space-y-4 p-4  bg-surface rounded-lg border border-border">
            <h3 className="font-medium text-text-primary">Travel Details</h3>

            {/* Dates */}
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    Departure
                  </span>
                </label>
                <input
                  type="date"
                  value={searchParams.departureDate}
                  onChange={(e) =>
                    setSearchParams({ departureDate: e.target.value })
                  }
                  min={new Date().toISOString().split("T")[0]}
                  className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>

              {searchParams.tripType === "round-trip" && (
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-1">
                    Return
                  </label>
                  <input
                    type="date"
                    value={searchParams.returnDate || ""}
                    onChange={(e) =>
                      setSearchParams({ returnDate: e.target.value })
                    }
                    min={searchParams.departureDate}
                    className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
              )}
            </div>

            {/* Passengers */}
            <div className="relative" ref={passengerRef}>
              <label className="block text-sm font-medium text-text-secondary mb-1">
                <span className="flex items-center gap-1">
                  <Users className="h-4 w-4" />
                  Passengers
                </span>
              </label>
              <button
                onClick={() => setShowPassengers(!showPassengers)}
                className="w-full flex items-center justify-between px-3 py-2 border border-border rounded-lg hover:bg-surface transition-colors"
              >
                <span className="text-sm">
                  {searchParams.passengers.adults} Adult
                  {searchParams.passengers.children > 0 &&
                    `, ${searchParams.passengers.children} Child`}
                  {searchParams.passengers.infants > 0 &&
                    `, ${searchParams.passengers.infants} Infant`}
                </span>
                <ChevronDown
                  className={`h-4 w-4 text-text-secondary transition-transform ${
                    showPassengers ? "rotate-180" : ""
                  }`}
                />
              </button>

              {showPassengers && (
                <div className="absolute z-50 w-full mt-1 bg-white border border-border rounded-lg shadow-lg p-3">
                  <div className="space-y-3">
                    {["adults", "children", "infants"].map((type) => (
                      <div
                        key={type}
                        className="flex items-center justify-between"
                      >
                        <div>
                          <span className="text-sm font-medium text-text-primary capitalize">
                            {type}
                          </span>
                          <p className="text-xs text-text-secondary">
                            {type === "adults"
                              ? "12+ years"
                              : type === "children"
                              ? "2-11 years"
                              : "Under 2 years"}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              const key =
                                type as keyof typeof searchParams.passengers;
                              const newValue = Math.max(
                                type === "adults" ? 1 : 0,
                                searchParams.passengers[key] - 1
                              );
                              setSearchParams({
                                passengers: {
                                  ...searchParams.passengers,
                                  [key]: newValue,
                                },
                              });
                            }}
                            className="h-7 w-7 flex items-center justify-center border border-border rounded-lg hover:bg-surface disabled:opacity-50"
                            disabled={
                              searchParams.passengers[
                                type as keyof typeof searchParams.passengers
                              ] <= (type === "adults" ? 1 : 0)
                            }
                          >
                            -
                          </button>
                          <span className="w-6 text-center font-medium text-sm">
                            {
                              searchParams.passengers[
                                type as keyof typeof searchParams.passengers
                              ]
                            }
                          </span>
                          <button
                            onClick={() => {
                              const key =
                                type as keyof typeof searchParams.passengers;
                              setSearchParams({
                                passengers: {
                                  ...searchParams.passengers,
                                  [key]: searchParams.passengers[key] + 1,
                                },
                              });
                            }}
                            className="h-7 w-7 flex items-center justify-center border border-border rounded-lg hover:bg-surface"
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

            {/* Cabin Class */}
            <div className="relative" ref={cabinClassRef}>
              <label className="block text-sm font-medium text-text-secondary mb-1">
                Cabin Class
              </label>
              <button
                onClick={() => setShowCabinClass(!showCabinClass)}
                className="w-full flex items-center justify-between px-3 py-2 border border-border rounded-lg hover:bg-surface transition-colors"
              >
                <span className="capitalize text-sm">
                  {searchParams.cabinClass.replace("_", " ")}
                </span>
                <ChevronDown
                  className={`h-4 w-4 text-text-secondary transition-transform ${
                    showCabinClass ? "rotate-180" : ""
                  }`}
                />
              </button>

              {showCabinClass && (
                <div className="absolute z-50 w-full mt-1 bg-white border border-border rounded-lg shadow-lg">
                  {cabinClasses.map((cabin) => (
                    <button
                      key={cabin.value}
                      onClick={() => {
                        setSearchParams({ cabinClass: cabin.value as any });
                        setShowCabinClass(false);
                      }}
                      className={`w-full text-left px-3 py-2 hover:bg-surface transition-colors border-b border-border last:border-b-0 text-sm ${
                        searchParams.cabinClass === cabin.value
                          ? "bg-primary/10 text-primary"
                          : "text-text-primary"
                      }`}
                    >
                      {cabin.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Desktop Dates, Passengers & Cabin Class */}
        <div className="hidden md:grid md:grid-cols-2 gap-4">
          {/* Departure Date */}
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1">
              <span className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                Departure
              </span>
            </label>
            <div className="relative">
              <input
                type="date"
                value={searchParams.departureDate}
                onChange={(e) =>
                  setSearchParams({ departureDate: e.target.value })
                }
                min={new Date().toISOString().split("T")[0]}
                className="w-full px-3 py-2.5 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>
          </div>

          {/* Return Date - Only for round-trip */}
          {searchParams.tripType === "round-trip" && (
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1">
                Return
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={searchParams.returnDate || ""}
                  onChange={(e) =>
                    setSearchParams({ returnDate: e.target.value })
                  }
                  min={searchParams.departureDate}
                  className="w-full px-3 py-2.5 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
            </div>
          )}

          {/* Passengers - Desktop */}
          <div className="relative" ref={passengerRef}>
            <label className="block text-sm font-medium text-text-secondary mb-1">
              <span className="flex items-center gap-1">
                <Users className="h-4 w-4" />
                Passengers
              </span>
            </label>
            <button
              onClick={() => setShowPassengers(!showPassengers)}
              className="w-full flex items-center justify-between px-3 py-2.5 border border-border rounded-lg hover:bg-surface transition-colors"
            >
              <span className="text-sm truncate">
                {searchParams.passengers.adults} Adult
                {searchParams.passengers.children > 0 &&
                  `, ${searchParams.passengers.children} Child`}
                {searchParams.passengers.infants > 0 &&
                  `, ${searchParams.passengers.infants} Infant`}
              </span>
              <ChevronDown
                className={`h-4 w-4 text-text-secondary transition-transform ${
                  showPassengers ? "rotate-180" : ""
                }`}
              />
            </button>

            {showPassengers && (
              <div className="absolute z-50 w-max mt-1 bg-white border border-border rounded-lg shadow-lg p-4">
                <div className="space-y-4">
                  {["adults", "children", "infants"].map((type) => (
                    <div
                      key={type}
                      className="flex items-center justify-between"
                    >
                      <div>
                        <span className="text-sm font-medium text-text-primary capitalize">
                          {type}
                        </span>
                        <p className="text-xs text-text-secondary">
                          {type === "adults"
                            ? "12+ years"
                            : type === "children"
                            ? "2-11 years"
                            : "Under 2 years"}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => {
                            const key =
                              type as keyof typeof searchParams.passengers;
                            const newValue = Math.max(
                              type === "adults" ? 1 : 0,
                              searchParams.passengers[key] - 1
                            );
                            setSearchParams({
                              passengers: {
                                ...searchParams.passengers,
                                [key]: newValue,
                              },
                            });
                          }}
                          className="h-8 w-8 flex items-center justify-center border border-border rounded-lg hover:bg-surface disabled:opacity-50"
                          disabled={
                            searchParams.passengers[
                              type as keyof typeof searchParams.passengers
                            ] <= (type === "adults" ? 1 : 0)
                          }
                        >
                          -
                        </button>
                        <span className="w-8 text-center font-medium">
                          {
                            searchParams.passengers[
                              type as keyof typeof searchParams.passengers
                            ]
                          }
                        </span>
                        <button
                          onClick={() => {
                            const key =
                              type as keyof typeof searchParams.passengers;
                            setSearchParams({
                              passengers: {
                                ...searchParams.passengers,
                                [key]: searchParams.passengers[key] + 1,
                              },
                            });
                          }}
                          className="h-8 w-8 flex items-center justify-center border border-border rounded-lg hover:bg-surface"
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

          {/* Cabin Class - Desktop */}
          <div className="relative" ref={cabinClassRef}>
            <label className="block text-sm font-medium text-text-secondary mb-1">
              Cabin Class
            </label>
            <button
              onClick={() => setShowCabinClass(!showCabinClass)}
              className="w-full flex items-center justify-between px-3 py-2.5 border border-border rounded-lg hover:bg-surface transition-colors"
            >
              <span className="capitalize truncate text-sm">
                {searchParams.cabinClass.replace("_", " ")}
              </span>
              <ChevronDown
                className={`h-4 w-4 text-text-secondary transition-transform ${
                  showCabinClass ? "rotate-180" : ""
                }`}
              />
            </button>

            {showCabinClass && (
              <div className="absolute z-50 w-full mt-1 bg-white border border-border rounded-lg shadow-lg">
                {cabinClasses.map((cabin) => (
                  <button
                    key={cabin.value}
                    onClick={() => {
                      setSearchParams({ cabinClass: cabin.value as any });
                      setShowCabinClass(false);
                    }}
                    className={`w-full text-left px-4 py-3 hover:bg-surface transition-colors border-b border-border last:border-b-0 ${
                      searchParams.cabinClass === cabin.value
                        ? "bg-primary/10 text-primary"
                        : "text-text-primary"
                    }`}
                  >
                    {cabin.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Search Button */}
        <button
          onClick={handleSearch}
          disabled={
            !searchParams.origin ||
            !searchParams.destination ||
            isLoading ||
            isSearching
          }
          className="w-full flex items-center justify-center gap-2 py-3 bg-primary text-white rounded-lg font-medium hover:bg-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm md:text-base"
        >
          {isLoading || isSearching ? (
            <>
              <Loader className="h-5 w-5 animate-spin" />
              <span>Searching...</span>
            </>
          ) : (
            <>
              <Search className="h-5 w-5" />
              <span>Search Flights</span>
            </>
          )}
        </button>

        {/* Search Tips */}
        <div className="pt-4 border-t border-border">
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <div className="h-6 w-6 bg-primary/10 rounded-full flex items-center justify-center">
                <Globe className="h-3 w-3 text-primary" />
              </div>
              <div>
                <p className="text-xs font-medium text-text-primary">
                  Global Search
                </p>
                <p className="text-xs text-text-secondary">
                  Search any airport worldwide
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-6 w-6 bg-primary/10 rounded-full flex items-center justify-center">
                <Clock className="h-3 w-3 text-primary" />
              </div>
              <div>
                <p className="text-xs font-medium text-text-primary">
                  Best Results
                </p>
                <p className="text-xs text-text-secondary">
                  Search 7+ days ahead
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
