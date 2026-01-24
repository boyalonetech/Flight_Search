import { hotelApi } from "./hotelApi";

export interface Location {
  id: string;
  name: string;
  iataCode?: string;
  address?: {
    cityName: string;
    countryCode: string;
  };
  subType: string;
}

export interface PopularCity {
  name: string;
  code: string;
  country: string;
  image?: string;
}

export const locationService = {
  // Search locations with caching
  searchLocations: async (query: string): Promise<Location[]> => {
    if (query.length < 2) return [];

    try {
      return await hotelApi.searchLocations(query);
    } catch (error) {
      console.error("Location search error:", error);
      return [];
    }
  },

  // Get popular destinations
  getPopularCities: (): PopularCity[] => [
    { name: "Paris", code: "PAR", country: "FR" },
    { name: "New York", code: "NYC", country: "US" },
    { name: "London", code: "LON", country: "GB" },
    { name: "Tokyo", code: "TYO", country: "JP" },
    { name: "Dubai", code: "DXB", country: "AE" },
    { name: "Singapore", code: "SIN", country: "SG" },
    { name: "Bangkok", code: "BKK", country: "TH" },
    { name: "Rome", code: "ROM", country: "IT" },
    { name: "Sydney", code: "SYD", country: "AU" },
    { name: "Los Angeles", code: "LAX", country: "US" },
  ],

  // Extract city code from location
  getCityCode: async (locationName: string): Promise<string | null> => {
    try {
      const locations = await hotelApi.searchLocations(locationName, "CITY");

      if (locations.length > 0) {
        // Return IATA code or use city name as fallback
        return locations[0].iataCode || locations[0].address?.cityCode || null;
      }

      // Try airport search as fallback
      const airports = await hotelApi.searchLocations(locationName, "AIRPORT");
      if (airports.length > 0) {
        return airports[0].iataCode || null;
      }

      return null;
    } catch (error) {
      console.error("Get city code error:", error);
      return null;
    }
  },
};
