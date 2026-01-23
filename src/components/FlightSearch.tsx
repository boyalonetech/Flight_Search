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
    if (!searchParams.origin || !searchParams.destination) {
      setError("Please enter origin and destination airports");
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
          "No flights found for your search criteria. Try different dates or airports."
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

  // Debounced airport suggestions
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
    const value = e.target.value.toUpperCase();
    setSearchParams({ origin: value });
    debouncedOriginFetch(value);
  };

  const handleDestinationChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const value = e.target.value.toUpperCase();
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

  const getPopularRoutes = () => [
    { origin: "JFK", destination: "LAX", label: "NYC → LA" },
    { origin: "LHR", destination: "CDG", label: "London → Paris" },
    { origin: "LAX", destination: "SFO", label: "LA → SF" },
    { origin: "ORD", destination: "DFW", label: "Chicago → Dallas" },
    { origin: "ATL", destination: "MIA", label: "Atlanta → Miami" },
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
    <div className="p-6">
      <h2 className="text-lg font-semibold text-text-primary mb-4">
        Search Flights
      </h2>

      <div className="space-y-4">
        {/* Trip Type */}
        <div className="flex space-x-2">
          {(["one-way", "round-trip"] as const).map((type) => (
            <button
              key={type}
              onClick={() => setSearchParams({ tripType: type })}
              className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
                searchParams.tripType === type
                  ? "bg-primary text-white"
                  : "bg-surface text-text-secondary hover:bg-border"
              }`}
            >
              {type.replace("-", " ").toUpperCase()}
            </button>
          ))}
        </div>

        {/* Origin & Destination */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative" ref={originRef}>
            <label className="block text-sm font-medium text-text-secondary mb-1">
              From
            </label>
            <div className="relative">
              <Plane className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-text-secondary" />
              <input
                type="text"
                value={searchParams.origin}
                onChange={handleOriginChange}
                placeholder="JFK, LAX, LHR..."
                className="w-full pl-10 pr-10 py-3 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                maxLength={3}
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
              <div className="absolute z-20 w-full mt-1 bg-white border border-border rounded-lg shadow-lg max-h-60 overflow-y-auto">
                {originSuggestions.map((airport) => (
                  <button
                    key={`${airport.iataCode}-${airport.name}`}
                    onClick={() => selectAirport(airport, "origin")}
                    className="w-full text-left px-4 py-3 hover:bg-surface transition-colors border-b border-border last:border-b-0"
                  >
                    <div className="flex items-center justify-between">
                      <div className="font-semibold text-text-primary">
                        {airport.iataCode}
                      </div>
                      <div className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">
                        Airport
                      </div>
                    </div>
                    <div className="text-sm text-text-primary truncate">
                      {airport.name}
                    </div>
                    <div className="text-xs text-text-secondary">
                      {airport.city}, {airport.country}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="relative" ref={destinationRef}>
            <label className="block text-sm font-medium text-text-secondary mb-1">
              To
            </label>
            <div className="relative">
              <Plane className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-text-secondary rotate-45" />
              <input
                type="text"
                value={searchParams.destination}
                onChange={handleDestinationChange}
                placeholder="LAX, JFK, CDG..."
                className="w-full pl-10 pr-10 py-3 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                maxLength={3}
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
              <div className="absolute z-20 w-full mt-1 bg-white border border-border rounded-lg shadow-lg max-h-60 overflow-y-auto">
                {destinationSuggestions.map((airport) => (
                  <button
                    key={`${airport.iataCode}-${airport.name}`}
                    onClick={() => selectAirport(airport, "destination")}
                    className="w-full text-left px-4 py-3 hover:bg-surface transition-colors border-b border-border last:border-b-0"
                  >
                    <div className="flex items-center justify-between">
                      <div className="font-semibold text-text-primary">
                        {airport.iataCode}
                      </div>
                      <div className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">
                        Airport
                      </div>
                    </div>
                    <div className="text-sm text-text-primary truncate">
                      {airport.name}
                    </div>
                    <div className="text-xs text-text-secondary">
                      {airport.city}, {airport.country}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Quick Search Suggestions */}
        {!searchParams.origin && !searchParams.destination && (
          <div className="mt-2">
            <p className="text-sm text-text-secondary mb-2">
              Try popular routes:
            </p>
            <div className="flex flex-wrap gap-2">
              {getPopularRoutes().map((route) => (
                <button
                  key={`${route.origin}-${route.destination}`}
                  onClick={() =>
                    handleQuickSearch(route.origin, route.destination)
                  }
                  className="px-3 py-1.5 text-xs bg-surface hover:bg-border text-text-primary rounded-lg transition-colors border border-border"
                >
                  {route.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Dates */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1">
              Departure Date
            </label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-text-secondary" />
              <input
                type="date"
                value={searchParams.departureDate}
                onChange={(e) =>
                  setSearchParams({ departureDate: e.target.value })
                }
                min={new Date().toISOString().split("T")[0]}
                className="w-full pl-10 pr-4 py-3 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>
          </div>

          {searchParams.tripType === "round-trip" && (
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1">
                Return Date
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-text-secondary" />
                <input
                  type="date"
                  value={searchParams.returnDate || ""}
                  onChange={(e) =>
                    setSearchParams({ returnDate: e.target.value })
                  }
                  min={searchParams.departureDate}
                  className="w-full pl-10 pr-4 py-3 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
            </div>
          )}
        </div>

        {/* Passengers & Cabin Class */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative" ref={passengerRef}>
            <label className="block text-sm font-medium text-text-secondary mb-1">
              Passengers
            </label>
            <button
              onClick={() => setShowPassengers(!showPassengers)}
              className="w-full flex items-center justify-between px-4 py-3 border border-border rounded-lg hover:bg-surface transition-colors"
            >
              <div className="flex items-center space-x-2">
                <Users className="h-5 w-5 text-text-secondary" />
                <span>
                  {searchParams.passengers.adults} Adult
                  {searchParams.passengers.children > 0 &&
                    `, ${searchParams.passengers.children} Child`}
                  {searchParams.passengers.infants > 0 &&
                    `, ${searchParams.passengers.infants} Infant`}
                </span>
              </div>
              <ChevronDown
                className={`h-5 w-5 text-text-secondary transition-transform ${
                  showPassengers ? "rotate-180" : ""
                }`}
              />
            </button>

            {showPassengers && (
              <div className="absolute z-20 w-full mt-1 bg-white border border-border rounded-lg shadow-lg p-4">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-sm font-medium text-text-primary">
                        Adults
                      </span>
                      <p className="text-xs text-text-secondary">12+ years</p>
                    </div>
                    <div className="flex items-center space-x-3">
                      <button
                        onClick={() => {
                          const newAdults = Math.max(
                            1,
                            searchParams.passengers.adults - 1
                          );
                          setSearchParams({
                            passengers: {
                              ...searchParams.passengers,
                              adults: newAdults,
                            },
                          });
                        }}
                        className="h-8 w-8 flex items-center justify-center border border-border rounded-lg hover:bg-surface disabled:opacity-50"
                        disabled={searchParams.passengers.adults <= 1}
                      >
                        -
                      </button>
                      <span className="w-8 text-center font-medium">
                        {searchParams.passengers.adults}
                      </span>
                      <button
                        onClick={() => {
                          setSearchParams({
                            passengers: {
                              ...searchParams.passengers,
                              adults: searchParams.passengers.adults + 1,
                            },
                          });
                        }}
                        className="h-8 w-8 flex items-center justify-center border border-border rounded-lg hover:bg-surface"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-sm font-medium text-text-primary">
                        Children
                      </span>
                      <p className="text-xs text-text-secondary">2-11 years</p>
                    </div>
                    <div className="flex items-center space-x-3">
                      <button
                        onClick={() => {
                          const newChildren = Math.max(
                            0,
                            searchParams.passengers.children - 1
                          );
                          setSearchParams({
                            passengers: {
                              ...searchParams.passengers,
                              children: newChildren,
                            },
                          });
                        }}
                        className="h-8 w-8 flex items-center justify-center border border-border rounded-lg hover:bg-surface disabled:opacity-50"
                        disabled={searchParams.passengers.children <= 0}
                      >
                        -
                      </button>
                      <span className="w-8 text-center font-medium">
                        {searchParams.passengers.children}
                      </span>
                      <button
                        onClick={() => {
                          setSearchParams({
                            passengers: {
                              ...searchParams.passengers,
                              children: searchParams.passengers.children + 1,
                            },
                          });
                        }}
                        className="h-8 w-8 flex items-center justify-center border border-border rounded-lg hover:bg-surface"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-sm font-medium text-text-primary">
                        Infants
                      </span>
                      <p className="text-xs text-text-secondary">
                        Under 2 years
                      </p>
                    </div>
                    <div className="flex items-center space-x-3">
                      <button
                        onClick={() => {
                          const newInfants = Math.max(
                            0,
                            searchParams.passengers.infants - 1
                          );
                          setSearchParams({
                            passengers: {
                              ...searchParams.passengers,
                              infants: newInfants,
                            },
                          });
                        }}
                        className="h-8 w-8 flex items-center justify-center border border-border rounded-lg hover:bg-surface disabled:opacity-50"
                        disabled={searchParams.passengers.infants <= 0}
                      >
                        -
                      </button>
                      <span className="w-8 text-center font-medium">
                        {searchParams.passengers.infants}
                      </span>
                      <button
                        onClick={() => {
                          setSearchParams({
                            passengers: {
                              ...searchParams.passengers,
                              infants: searchParams.passengers.infants + 1,
                            },
                          });
                        }}
                        className="h-8 w-8 flex items-center justify-center border border-border rounded-lg hover:bg-surface"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="relative" ref={cabinClassRef}>
            <label className="block text-sm font-medium text-text-secondary mb-1">
              Cabin Class
            </label>
            <button
              onClick={() => setShowCabinClass(!showCabinClass)}
              className="w-full flex items-center justify-between px-4 py-3 border border-border rounded-lg hover:bg-surface transition-colors"
            >
              <span className="capitalize">
                {searchParams.cabinClass.replace("_", " ")}
              </span>
              <ChevronDown
                className={`h-5 w-5 text-text-secondary transition-transform ${
                  showCabinClass ? "rotate-180" : ""
                }`}
              />
            </button>

            {showCabinClass && (
              <div className="absolute z-20 w-full mt-1 bg-white border border-border rounded-lg shadow-lg">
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
          className="w-full flex items-center justify-center space-x-2 py-3 bg-primary text-white rounded-lg font-medium hover:bg-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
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
          <p className="text-xs text-text-secondary">
            💡 <span className="font-medium">Tip:</span> Search for popular
            routes like JFK-LAX or LHR-CDG with dates 7+ days in the future for
            best results.
          </p>
        </div>
      </div>
    </div>
  );
};
