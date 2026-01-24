import React, { useState, useCallback, useEffect, useRef } from "react";
import { hotelApi } from "../../services/hotelApi";
import { locationService } from "../../services/locationService";
import { useHotelStore } from "../../store/hotelStore";
import { useFlightStore } from "../../store/flightStore";
import {
  Search,
  Calendar,
  Users,
  MapPin,
  Building,
  Plane,
  Hotel,
  ChevronDown,
  X,
  Loader,
  Sparkles,
  Shield,
  CheckCircle,
  AlertCircle,
  Link,
  Building2,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// Define proper types for location suggestions
interface LocationSuggestion {
  id?: string;
  iataCode?: string;
  name: string;
  subType: "AIRPORT" | "CITY" | "REGION";
  address?: {
    cityName: string;
    countryCode: string;
    cityCode?: string;
  };
}

// Define type for popular cities from locationService
interface PopularCity {
  code: string;
  name: string;
  country: string;
}

export const HotelSearch: React.FC = () => {
  const {
    searchParams,
    setSearchParams,
    setHotels,
    setLoading,
    setError,
    isLoading,
    error,
  } = useHotelStore();

  const {
    searchParams: flightSearchParams,
    destinationCityCode,
    setDestinationCityCode,
    hotelsLoading,
  } = useFlightStore();

  const [locationInput, setLocationInput] = useState("");
  const [locationSuggestions, setLocationSuggestions] = useState<
    LocationSuggestion[]
  >([]);
  const [isFetchingLocation, setIsFetchingLocation] = useState(false);
  const [isAutoFill, setIsAutoFill] = useState(true);

  const locationRef = useRef<HTMLDivElement>(null);
  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Auto-fill from flight search when available
  useEffect(() => {
    if (
      flightSearchParams.destination &&
      !searchParams.cityCode &&
      isAutoFill
    ) {
      const popularCities = locationService.getPopularCities() as PopularCity[];
      const popularCity = popularCities.find(
        (city) =>
          city.code === flightSearchParams.destination ||
          city.name
            .toLowerCase()
            .includes(flightSearchParams.destination.toLowerCase())
      );

      if (popularCity) {
        setLocationInput(popularCity.name);
        setSearchParams({
          cityCode: popularCity.code,
          guests:
            flightSearchParams.passengers.adults +
            flightSearchParams.passengers.children,
        });
        if (setDestinationCityCode) {
          setDestinationCityCode(popularCity.code);
        }

        console.log(
          `✈️ Auto-filled from flight search: ${popularCity.name} (${popularCity.code})`
        );
      }
      setIsAutoFill(false);
    }
  }, [
    flightSearchParams.destination,
    searchParams.cityCode,
    isAutoFill,
    setSearchParams,
    setDestinationCityCode,
    flightSearchParams.passengers,
  ]);

  // Fetch location suggestions with debounce
  const fetchLocationSuggestions = useCallback(async (query: string) => {
    if (query.length < 2) {
      setLocationSuggestions([]);
      return;
    }

    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    searchTimeoutRef.current = setTimeout(async () => {
      setIsFetchingLocation(true);
      try {
        const suggestions = await locationService.searchLocations(query);
        setLocationSuggestions(
          (suggestions as LocationSuggestion[]).slice(0, 6)
        );
      } catch (error) {
        console.error("Failed to fetch location suggestions:", error);
        setLocationSuggestions([]);
      } finally {
        setIsFetchingLocation(false);
      }
    }, 500);
  }, []);

  const handleSearch = async () => {
    // Validate inputs
    if (!locationInput.trim()) {
      setError("Please enter a city or airport name");
      return;
    }

    if (!searchParams.checkInDate || !searchParams.checkOutDate) {
      setError("Please select check-in and check-out dates");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Start with cityCode from searchParams (might be string or null/undefined)
      let cityCode: string | null | undefined = searchParams.cityCode;

      // If no city code but we have location input, try to get it
      if (!cityCode && locationInput.trim()) {
        const locations = (await locationService.searchLocations(
          locationInput.trim()
        )) as LocationSuggestion[];

        if (locations.length === 0) {
          throw new Error(
            `Could not find "${locationInput}". Please try a different location.`
          );
        }

        // Prefer CITY over AIRPORT
        const cityLocation = locations.find((loc) => loc.subType === "CITY");
        const location = cityLocation || locations[0];

        // This might still be null/undefined, but that's okay for now
        const foundCityCode =
          location.iataCode || location.address?.cityCode || null;

        if (!foundCityCode) {
          // Fallback to popular cities
          const popularCities =
            locationService.getPopularCities() as PopularCity[];
          const popularCity = popularCities.find((city) =>
            city.name.toLowerCase().includes(locationInput.toLowerCase())
          );

          cityCode = popularCity?.code || null;
        } else {
          cityCode = foundCityCode;
        }

        if (!cityCode) {
          throw new Error(
            `Could not find city code for "${locationInput}". Please try a different location.`
          );
        }

        setSearchParams({ cityCode });
        if (setDestinationCityCode) {
          setDestinationCityCode(cityCode);
        }
      }

      // Now check if we have a valid cityCode
      if (!cityCode) {
        throw new Error("Please enter a valid city or airport");
      }

      console.log(`🔍 Searching hotels in ${cityCode}...`);

      // Call Amadeus API - cityCode is guaranteed to be string here
      const hotels = await hotelApi.searchHotels({
        cityCode: cityCode, // TypeScript knows cityCode is string here
        checkInDate: searchParams.checkInDate,
        checkOutDate: searchParams.checkOutDate,
        adults: searchParams.guests,
        sort: "DISTANCE",
        view: "LIGHT",
      });

      console.log(`✅ Found ${hotels.length} hotels from Amadeus API`);

      if (hotels.length === 0) {
        setError(
          `No hotels available in ${cityCode} for the selected dates. Try different dates or location.`
        );
        setHotels([]);
      } else {
        setHotels(hotels);
        setError(null);
      }
    } catch (err: unknown) {
      console.error("❌ Hotel search failed:", err);

      let errorMessage = "Failed to search hotels. Please try again.";

      if (err instanceof Error) {
        if (err.message.includes("credentials")) {
          errorMessage =
            "API authentication failed. Please check your Amadeus API credentials.";
        } else if (err.message.includes("Rate limit")) {
          errorMessage =
            "Search limit reached. Please wait a moment and try again.";
        } else if (err.message.includes("timeout")) {
          errorMessage =
            "Request timeout. The server is taking too long to respond.";
        } else if (err.message.includes("Invalid search")) {
          errorMessage =
            "Invalid search parameters. Please check your dates and location.";
        } else {
          errorMessage = err.message;
        }
      }

      setError(errorMessage);
      setHotels([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchFromFlight = () => {
    if (!destinationCityCode) return;

    const departureDate = new Date(flightSearchParams.departureDate);
    const checkInDate = departureDate.toISOString().split("T")[0];

    const checkOutDate = new Date(departureDate);
    checkOutDate.setDate(checkOutDate.getDate() + 3);

    const totalGuests =
      flightSearchParams.passengers.adults +
      flightSearchParams.passengers.children;

    setSearchParams({
      cityCode: destinationCityCode,
      checkInDate,
      checkOutDate: checkOutDate.toISOString().split("T")[0],
      guests: totalGuests,
    });

    // Set location input
    const popularCities = locationService.getPopularCities() as PopularCity[];
    const popularCity = popularCities.find(
      (city) => city.code === destinationCityCode
    );

    if (popularCity) {
      setLocationInput(popularCity.name);
    }

    // Trigger search after a delay
    setTimeout(() => {
      handleSearch();
    }, 500);
  };

  const popularDestinations = (
    locationService.getPopularCities() as PopularCity[]
  ).slice(0, 8);

  const handleQuickSearch = (cityCode: string, cityName: string) => {
    setLocationInput(cityName);
    setSearchParams({ cityCode });
    if (setDestinationCityCode) {
      setDestinationCityCode(cityCode);
    }
    setLocationSuggestions([]);
    setError(null);
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, []);

  const showFlightIntegration =
    flightSearchParams.destination && !searchParams.cityCode;

  return (
    <div className="bg-gradient-to-br from-white via-blue-50/30 to-white rounded-3xl shadow-2xl border border-blue-100 overflow-hidden">
      {/* Error Display */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-gradient-to-r from-red-50 to-orange-50 border-b border-red-200 px-6 py-4"
          >
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <div className="font-medium text-red-900">Search Issue</div>
                <div className="text-sm text-red-700 mt-1">{error}</div>
              </div>
              <button
                onClick={() => setError(null)}
                className="text-red-500 hover:text-red-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="p-6 bg-gradient-to-r from-blue-600 via-blue-500 to-blue-600 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
              <Hotel className="h-7 w-7" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Find Hotels</h2>
              <p className="text-blue-100/90 text-sm">
                Real hotel data from Amadeus API • Live prices & availability
              </p>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-white/20 backdrop-blur-sm rounded-full">
            <div className="h-2 w-2 bg-green-400 rounded-full animate-pulse"></div>
            <span className="text-sm font-medium">Live API</span>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Flight Integration Banner */}
        {showFlightIntegration && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-2xl p-4"
          >
            <div className="flex items-start gap-3">
              <div className="h-10 w-10 bg-green-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <Link className="h-5 w-5 text-green-600" />
              </div>
              <div className="flex-1">
                <div className="font-medium text-gray-900 mb-1">
                  Continue your travel planning
                </div>
                <div className="text-sm text-gray-600 mb-3">
                  We found flights to{" "}
                  <span className="font-semibold">
                    {flightSearchParams.destination}
                  </span>
                  . Want to search for hotels at your destination?
                </div>
                <button
                  onClick={handleSearchFromFlight}
                  disabled={hotelsLoading}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors disabled:opacity-50"
                >
                  {hotelsLoading ? (
                    <>
                      <Loader className="h-4 w-4 animate-spin" />
                      Searching Hotels...
                    </>
                  ) : (
                    <>
                      <Building2 className="h-4 w-4" />
                      Search Hotels in {flightSearchParams.destination}
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* API Status */}
        <div className="bg-gradient-to-r from-blue-50 to-green-50 border border-blue-200 rounded-2xl p-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-blue-100 rounded-xl flex items-center justify-center">
              <Shield className="h-5 w-5 text-blue-600" />
            </div>
            <div className="flex-1">
              <div className="font-medium text-gray-900">
                Amadeus API Connected
              </div>
              <div className="text-sm text-gray-600">
                Real hotel data with live pricing
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm font-medium text-green-700">Live</span>
            </div>
          </div>
        </div>

        {/* Location Card */}
        <div className="bg-white rounded-2xl border border-blue-100 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-10 w-10 bg-blue-100 rounded-xl flex items-center justify-center">
              <MapPin className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <label className="block font-medium text-gray-900">
                Destination
              </label>
              <p className="text-sm text-gray-500">
                Enter city name or airport code
              </p>
            </div>
          </div>

          <div className="relative" ref={locationRef}>
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                value={locationInput}
                onChange={(e) => {
                  const value = e.target.value;
                  setLocationInput(value);
                  fetchLocationSuggestions(value);
                }}
                placeholder="e.g., New York, London, PAR, LAX..."
                className="w-full pl-12 pr-10 py-4 bg-blue-50/50 border border-blue-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-lg placeholder-gray-400"
              />
              {isFetchingLocation && (
                <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
                  <Loader className="h-5 w-5 text-blue-600 animate-spin" />
                </div>
              )}
            </div>

            {/* Location suggestions dropdown */}
            {locationSuggestions.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute z-10 w-full mt-2 bg-white border border-blue-200 rounded-2xl shadow-xl overflow-hidden"
              >
                <div className="p-2 space-y-1 max-h-64 overflow-y-auto">
                  {locationSuggestions.map((location) => (
                    <button
                      key={
                        location.id || `${location.name}-${location.subType}`
                      }
                      onClick={() => {
                        setLocationInput(location.name);
                        const cityCode =
                          location.iataCode || location.address?.cityCode || "";
                        setSearchParams({
                          cityCode,
                        });
                        if (setDestinationCityCode) {
                          setDestinationCityCode(cityCode);
                        }
                        setLocationSuggestions([]);
                      }}
                      className="w-full text-left p-3 rounded-xl hover:bg-blue-50 transition-colors flex items-center gap-3 group"
                    >
                      <div
                        className={`h-10 w-10 rounded-lg flex items-center justify-center ${
                          location.subType === "AIRPORT"
                            ? "bg-blue-100 text-blue-600"
                            : "bg-blue-100 text-blue-600"
                        }`}
                      >
                        {location.subType === "AIRPORT" ? (
                          <Plane className="h-5 w-5" />
                        ) : (
                          <Building className="h-5 w-5" />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="font-semibold text-gray-900 group-hover:text-blue-600">
                          {location.name}
                        </div>
                        <div className="text-sm text-gray-500">
                          {location.address?.cityName},{" "}
                          {location.address?.countryCode}
                          {location.iataCode && (
                            <span className="ml-2 px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
                              {location.iataCode}
                            </span>
                          )}
                        </div>
                      </div>
                      <ChevronDown className="h-5 w-5 text-gray-400 transform rotate-90" />
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </div>
        </div>

        {/* Popular Destinations */}
        <div className="bg-gradient-to-r from-blue-50/50 to-blue-50/30 rounded-2xl border border-blue-100 p-5">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="h-5 w-5 text-blue-600" />
            <h3 className="font-semibold text-gray-900">
              Popular Destinations
            </h3>
            <span className="text-xs text-blue-600 bg-blue-100 px-2 py-1 rounded-full ml-auto">
              Real API Data
            </span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {popularDestinations.map((dest) => (
              <button
                key={dest.code}
                onClick={() => handleQuickSearch(dest.code, dest.name)}
                className="group relative overflow-hidden rounded-xl bg-white border border-blue-100 hover:border-blue-300 hover:shadow-lg transition-all duration-300"
              >
                <div className="aspect-square bg-gradient-to-br from-blue-100 to-blue-200 relative">
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="p-3 absolute top-0 left-0">
                    <span className="text-2xl">
                      {getFlagEmoji(dest.country)}
                    </span>
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/60 to-transparent">
                    <div className="font-semibold text-white text-sm">
                      {dest.name}
                    </div>
                    <div className="text-xs text-white/80">{dest.code}</div>
                  </div>
                </div>
                <div className="absolute bottom-2 right-2 h-6 w-6 bg-blue-600 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all">
                  <Search className="h-3 w-3 text-white" />
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Dates & Guests Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Check-in Date */}
          <div className="bg-white rounded-2xl border border-blue-100 p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="h-10 w-10 bg-blue-100 rounded-xl flex items-center justify-center">
                <Calendar className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <label className="block font-medium text-gray-900">
                  Check-in
                </label>
                <p className="text-sm text-gray-500">Arrival date</p>
              </div>
            </div>
            <input
              type="date"
              value={searchParams.checkInDate}
              onChange={(e) => setSearchParams({ checkInDate: e.target.value })}
              min={new Date().toISOString().split("T")[0]}
              className="w-full px-4 py-3 bg-blue-50/50 border border-blue-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 font-medium"
            />
          </div>

          {/* Check-out Date */}
          <div className="bg-white rounded-2xl border border-blue-100 p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="h-10 w-10 bg-blue-100 rounded-xl flex items-center justify-center">
                <Calendar className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <label className="block font-medium text-gray-900">
                  Check-out
                </label>
                <p className="text-sm text-gray-500">Departure date</p>
              </div>
            </div>
            <input
              type="date"
              value={searchParams.checkOutDate}
              onChange={(e) =>
                setSearchParams({ checkOutDate: e.target.value })
              }
              min={searchParams.checkInDate}
              className="w-full px-4 py-3 bg-blue-50/50 border border-blue-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 font-medium"
            />
          </div>

          {/* Guests & Rooms Card */}
          <div className="bg-white rounded-2xl border border-blue-100 p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="h-10 w-10 bg-blue-100 rounded-xl flex items-center justify-center">
                <Users className="h-5 w-5 text-blue-600" />
              </div>
              <div className="flex-1">
                <label className="block font-medium text-gray-900">
                  Travelers
                </label>
                <p className="text-sm text-gray-500">Number of guests</p>
              </div>
              <div className="text-xl font-bold text-blue-600">
                {searchParams.guests}
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  if (searchParams.guests > 1) {
                    setSearchParams({ guests: searchParams.guests - 1 });
                  }
                }}
                className="flex-1 py-2 bg-blue-50 border border-blue-200 rounded-xl hover:bg-blue-100 disabled:opacity-30"
                disabled={searchParams.guests <= 1}
              >
                -
              </button>
              <button
                onClick={() =>
                  setSearchParams({ guests: searchParams.guests + 1 })
                }
                className="flex-1 py-2 bg-blue-50 border border-blue-200 rounded-xl hover:bg-blue-100"
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* Search Button */}
        <motion.button
          onClick={handleSearch}
          disabled={isLoading}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="relative w-full py-5 bg-gradient-to-r from-blue-600 via-blue-500 to-blue-600 text-white rounded-2xl font-bold text-lg shadow-xl shadow-blue-500/30 hover:shadow-2xl hover:shadow-blue-500/40 transition-all disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden group"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-blue-500 to-blue-600 group-hover:from-blue-700 group-hover:via-blue-600 group-hover:to-blue-700 transition-all" />

          <div className="relative flex items-center justify-center gap-3">
            {isLoading ? (
              <>
                <Loader className="h-6 w-6 animate-spin" />
                <span>Searching Hotels...</span>
              </>
            ) : (
              <>
                <div className="h-7 w-7 bg-white/20 backdrop-blur-sm rounded-lg flex items-center justify-center">
                  <Search className="h-4 w-4" />
                </div>
                <span>Search Hotels</span>
                <Sparkles className="h-5 w-5" />
              </>
            )}
          </div>

          {/* API Status Indicator */}
          <div className="absolute top-3 right-3">
            <div className="flex items-center gap-1">
              <div className="h-2 w-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-xs font-medium">API</span>
            </div>
          </div>
        </motion.button>

        {/* API Info */}
        <div className="bg-gradient-to-r from-blue-50 to-blue-50/50 rounded-2xl border border-blue-100 p-4">
          <div className="flex items-center gap-3">
            <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0" />
            <div className="text-sm text-gray-700">
              <span className="font-medium">Real-time hotel data</span> from
              Amadeus API. Prices and availability are live and updated
              constantly.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Helper function to get flag emoji
function getFlagEmoji(countryCode: string): string {
  const codePoints = countryCode
    .toUpperCase()
    .split("")
    .map((char) => 127397 + char.charCodeAt(0));
  return String.fromCodePoint(...codePoints);
}
