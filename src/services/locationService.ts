import { hotelApi } from "./hotelApi";

// Define proper types for the API response
export interface ApiLocation {
  id?: string;
  name?: string;
  iataCode?: string;
  cityCode?: string;
  cityName?: string;
  countryCode?: string;
  subType?: string;
  address?: {
    cityName?: string;
    countryCode?: string;
    cityCode?: string;
  };
}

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
      // Use proper type annotation instead of 'any'
      const results: ApiLocation[] = await hotelApi.searchLocations(query);

      // Map the results to ensure they match Location interface
      return results.map(
        (item: ApiLocation): Location => ({
          id:
            item.id ||
            item.iataCode ||
            item.name ||
            `unknown-${Date.now()}-${Math.random()}`,
          name: item.name || "",
          iataCode: item.iataCode,
          address: item.address
            ? {
                cityName:
                  item.address.cityName ||
                  item.cityName ||
                  item.name ||
                  "Unknown",
                countryCode: item.address.countryCode || item.countryCode || "",
                cityCode:
                  item.address.cityCode || item.cityCode || item.iataCode,
              }
            : {
                cityName: item.cityName || item.name || "Unknown",
                countryCode: item.countryCode || "",
                cityCode: item.cityCode || item.iataCode,
              },
          subType: item.subType || "CITY",
        })
      );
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
      const locations: ApiLocation[] = await hotelApi.searchLocations(
        locationName,
        "CITY"
      );

      if (locations.length > 0) {
        // Fix: Check address.cityCode safely using optional chaining
        const location = locations[0];
        return (
          location.iataCode ||
          location.address?.cityCode ||
          location.cityCode ||
          null
        );
      }

      // Try airport search as fallback
      const airports: ApiLocation[] = await hotelApi.searchLocations(
        locationName,
        "AIRPORT"
      );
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
