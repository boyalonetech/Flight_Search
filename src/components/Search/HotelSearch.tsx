// components/HotelSearch.tsx
import React, { useState, useCallback, useEffect } from "react";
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
} from "lucide-react";

export const HotelSearch: React.FC = () => {
  const {
    searchParams,
    setSearchParams,
    setHotels,
    setLoading,
    setError,
    isLoading,
  } = useHotelStore();

  const { destinationCityCode } = useFlightStore();

  const [locationInput, setLocationInput] = useState("");
  const [locationSuggestions, setLocationSuggestions] = useState<any[]>([]);
  const [isFetchingLocation, setIsFetchingLocation] = useState(false);

  // Auto-fill from flight search when available
  useEffect(() => {
    if (destinationCityCode && !searchParams.cityCode) {
      setLocationInput(destinationCityCode);
      setSearchParams({ cityCode: destinationCityCode });

      // Auto-search if we have dates
      if (searchParams.checkInDate && searchParams.checkOutDate) {
        handleSearch();
      }
    }
  }, [destinationCityCode, searchParams.cityCode]);

  // Fetch location suggestions
  const fetchLocationSuggestions = useCallback(async (query: string) => {
    if (query.length < 2) {
      setLocationSuggestions([]);
      return;
    }

    setIsFetchingLocation(true);
    try {
      const suggestions = await locationService.searchLocations(query);
      setLocationSuggestions(suggestions.slice(0, 5));
    } catch (error) {
      console.error("Failed to fetch location suggestions:", error);
    } finally {
      setIsFetchingLocation(false);
    }
  }, []);

  const handleSearch = async () => {
    if (!searchParams.cityCode && !locationInput) {
      setError("Please enter a location");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      let cityCode = searchParams.cityCode;

      // If we have location input but no city code, try to get it
      if (!cityCode && locationInput) {
        cityCode = await locationService.getCityCode(locationInput);

        if (!cityCode) {
          throw new Error(
            `Could not find hotels for "${locationInput}". Please try a major city or airport code.`
          );
        }

        setSearchParams({ cityCode });
      }

      const hotels = await hotelApi.searchHotelsByCity(
        cityCode!,
        searchParams.checkInDate,
        searchParams.checkOutDate,
        searchParams.guests
      );

      setHotels(hotels);
    } catch (err: any) {
      setError(err.message || "Failed to search hotels");
    } finally {
      setLoading(false);
    }
  };

  // Quick search for popular destinations
  const popularDestinations = [
    { name: "New York", code: "NYC", icon: "🗽" },
    { name: "London", code: "LON", icon: "🇬🇧" },
    { name: "Paris", code: "PAR", icon: "🗼" },
    { name: "Tokyo", code: "TYO", icon: "🗾" },
    { name: "Dubai", code: "DXB", icon: "🏙️" },
    { name: "Bangkok", code: "BKK", icon: "🐘" },
  ];

  const handleQuickSearch = (cityCode: string, cityName: string) => {
    setLocationInput(cityName);
    setSearchParams({ cityCode });
    // Auto-search after a delay
    setTimeout(() => handleSearch(), 300);
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="h-12 w-12 bg-green-100 rounded-xl flex items-center justify-center">
          <Hotel className="h-6 w-6 text-green-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Find Hotels</h2>
          <p className="text-sm text-gray-500">
            {destinationCityCode
              ? `Hotels for your destination: ${destinationCityCode}`
              : "Search for accommodations"}
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {/* Location with suggestions */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            <MapPin className="h-4 w-4 inline mr-1" />
            City or Airport
          </label>
          <div className="relative">
            <input
              type="text"
              value={locationInput}
              onChange={(e) => {
                const value = e.target.value;
                setLocationInput(value);
                fetchLocationSuggestions(value);
              }}
              placeholder="e.g., New York, LON, Paris..."
              className="w-full px-4 py-3 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
            />
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />

            {isFetchingLocation && (
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                <div className="h-5 w-5 border-2 border-green-600 border-t-transparent rounded-full animate-spin"></div>
              </div>
            )}
          </div>

          {/* Location suggestions dropdown */}
          {locationSuggestions.length > 0 && (
            <div className="mt-2 border border-gray-200 rounded-lg bg-white shadow-lg absolute z-10 w-full">
              {locationSuggestions.map((location) => (
                <button
                  key={location.id}
                  onClick={() => {
                    setLocationInput(location.name);
                    setSearchParams({ cityCode: location.iataCode });
                    setLocationSuggestions([]);
                  }}
                  className="w-full text-left px-4 py-3 hover:bg-gray-50 flex items-center gap-3"
                >
                  {location.subType === "AIRPORT" ? (
                    <Plane className="h-4 w-4 text-blue-500" />
                  ) : (
                    <Building className="h-4 w-4 text-green-500" />
                  )}
                  <div>
                    <div className="font-medium">{location.name}</div>
                    <div className="text-sm text-gray-500">
                      {location.address.cityName},{" "}
                      {location.address.countryCode}
                      {location.iataCode && ` • ${location.iataCode}`}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Quick Destination Buttons */}
        <div>
          <p className="text-sm text-gray-600 mb-2">Popular destinations:</p>
          <div className="flex flex-wrap gap-2">
            {popularDestinations.map((dest) => (
              <button
                key={dest.code}
                onClick={() => handleQuickSearch(dest.code, dest.name)}
                className="px-3 py-2 bg-gray-100 hover:bg-green-50 hover:text-green-700 rounded-lg text-sm transition-colors flex items-center gap-2"
              >
                <span>{dest.icon}</span>
                <span>{dest.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Dates */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              <Calendar className="h-4 w-4 inline mr-1" />
              Check-in
            </label>
            <input
              type="date"
              value={searchParams.checkInDate}
              onChange={(e) => setSearchParams({ checkInDate: e.target.value })}
              min={new Date().toISOString().split("T")[0]}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              <Calendar className="h-4 w-4 inline mr-1" />
              Check-out
            </label>
            <input
              type="date"
              value={searchParams.checkOutDate}
              onChange={(e) =>
                setSearchParams({ checkOutDate: e.target.value })
              }
              min={searchParams.checkInDate}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg"
            />
          </div>
        </div>

        {/* Guests & Rooms */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              <Users className="h-4 w-4 inline mr-1" />
              Guests
            </label>
            <select
              value={searchParams.guests}
              onChange={(e) =>
                setSearchParams({ guests: parseInt(e.target.value) })
              }
              className="w-full px-4 py-3 border border-gray-300 rounded-lg"
            >
              {[1, 2, 3, 4, 5, 6].map((num) => (
                <option key={num} value={num}>
                  {num} Guest{num > 1 ? "s" : ""}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Rooms
            </label>
            <select
              value={searchParams.rooms}
              onChange={(e) =>
                setSearchParams({ rooms: parseInt(e.target.value) })
              }
              className="w-full px-4 py-3 border border-gray-300 rounded-lg"
            >
              {[1, 2, 3, 4].map((num) => (
                <option key={num} value={num}>
                  {num} Room{num > 1 ? "s" : ""}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Search Button */}
        <button
          onClick={handleSearch}
          disabled={isLoading}
          className="w-full py-4 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              Searching...
            </>
          ) : (
            "Search Hotels"
          )}
        </button>
      </div>
    </div>
  );
};
