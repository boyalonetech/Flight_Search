import { hotelApi } from "./hotelApi";

// Update your Location interface to match what hotelApi returns
export interface Location {
  id: string;
  name: string;
  iataCode?: string;
  address?: {
    cityName: string;
    countryCode: string;
    cityCode?: string; // Add cityCode here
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
      // Cast the result to Location[] since they should be compatible
      const results = (await hotelApi.searchLocations(query)) as any[];

      // Map the results to ensure they match Location interface
      return results.map((item: any) => ({
        id: item.id || item.iataCode || item.name,
        name: item.name || "",
        iataCode: item.iataCode,
        address: item.address || {
          cityName: item.cityName || item.name,
          countryCode: item.countryCode || "",
          cityCode: item.cityCode || item.iataCode,
        },
        subType: item.subType || "CITY",
      }));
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
      const locations = (await hotelApi.searchLocations(
        locationName,
        "CITY"
      )) as any[];

      if (locations.length > 0) {
        // Fix: Check address.cityCode safely
        const location = locations[0];
        return (
          location.iataCode ||
          (location.address && location.address.cityCode) ||
          location.iataCode ||
          null
        );
      }

      // Try airport search as fallback
      const airports = (await hotelApi.searchLocations(
        locationName,
        "AIRPORT"
      )) as any[];
      if (airports.length > 0) {
        const airport = airports[0];
        return airport.iataCode || null;
      }

      return null;
    } catch (error) {
      console.error("Get city code error:", error);
      return null;
    }
  },
};
