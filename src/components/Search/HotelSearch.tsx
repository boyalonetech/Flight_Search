// components/HotelSearch.tsx
import React, { useState } from "react";
import { hotelApi } from "../../services/hotelApi";
import { useHotelStore } from "../../store/hotelStore";
import { Calendar, Users, MapPin } from "lucide-react";

export const HotelSearch: React.FC = () => {
  const {
    searchParams,
    setSearchParams,
    setHotels,
    setLoading,
    setError,
    isLoading,
  } = useHotelStore();

  const [location, setLocation] = useState("");
  const [locationSuggestions, setLocationSuggestions] = useState<any[]>([]);

  const handleSearch = async () => {
    if (!searchParams.cityCode && !location) {
      setError("Please enter a location");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      let cityCode = searchParams.cityCode;

      // If no cityCode but we have location text, try to find city code
      if (!cityCode && location) {
        // You would need to implement city/airport search here
        // For now, use a mock or implement airport API
        cityCode = getCityCodeFromLocation(location);
      }

      if (!cityCode) {
        throw new Error("Please enter a valid city or airport code");
      }

      const hotels = await hotelApi.searchHotelsByCity(
        cityCode,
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

  const getCityCodeFromLocation = (location: string): string => {
    // Mock mapping - in production, use Amadeus Location API
    const cityMap: Record<string, string> = {
      "new york": "NYC",
      nyc: "NYC",
      london: "LON",
      paris: "PAR",
      tokyo: "TYO",
      "los angeles": "LAX",
      chicago: "CHI",
      miami: "MIA",
    };

    return cityMap[location.toLowerCase()] || "";
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Find Hotels</h2>

      <div className="space-y-4">
        {/* Location */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            <MapPin className="h-4 w-4 inline mr-1" />
            Location
          </label>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="City or airport"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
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
          className="w-full py-4 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors disabled:opacity-50"
        >
          {isLoading ? "Searching..." : "Search Hotels"}
        </button>
      </div>
    </div>
  );
};
