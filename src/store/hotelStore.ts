import { create } from "zustand";
import { HotelOffer } from "../services/hotelApi";

interface SearchParams {
  cityCode: string;
  checkInDate: string;
  checkOutDate: string;
  guests: number;
}

interface Filters {
  priceRange: { min: number; max: number };
  rating: number | null;
  amenities: string[];
}

interface HotelStore {
  // State
  hotels: HotelOffer[];
  filteredHotels: HotelOffer[];
  isLoading: boolean;
  error: string | null;
  searchParams: SearchParams;
  filters: Filters;

  // Actions
  setHotels: (hotels: HotelOffer[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setSearchParams: (params: Partial<SearchParams>) => void;
  setFilters: (filters: Partial<Filters>) => void;
  searchHotels: () => Promise<void>;
  clearResults: () => void;
}

// Helper to safely get environment variable
const getEnvVariable = (key: string, defaultValue: string = ""): string => {
  // Check if we're in Vite environment
  if (typeof import.meta !== "undefined" && import.meta.env) {
    // import.meta.env has a typed interface; cast to a record so we can index by string
    const env = import.meta.env as unknown as Record<
      string,
      string | undefined
    >;
    return env[key] || defaultValue;
  }
  // Fallback for Node.js/other environments
  if (typeof process !== "undefined" && process.env) {
    return process.env[key] || defaultValue;
  }
  return defaultValue;
};

// Default dates (tomorrow to 3 days from now)
const tomorrow = new Date();
tomorrow.setDate(tomorrow.getDate() + 1);
const checkOutDate = new Date();
checkOutDate.setDate(tomorrow.getDate() + 3);

// Get default city code from environment or use Paris as default
const DEFAULT_CITY_CODE = getEnvVariable("VITE_DEFAULT_CITY_CODE", "PAR");

export const useHotelStore = create<HotelStore>((set, get) => ({
  // Initial state
  hotels: [],
  filteredHotels: [],
  isLoading: false,
  error: null,
  searchParams: {
    cityCode: DEFAULT_CITY_CODE,
    checkInDate: tomorrow.toISOString().split("T")[0],
    checkOutDate: checkOutDate.toISOString().split("T")[0],
    guests: 2,
  },
  filters: {
    priceRange: { min: 0, max: 1000 },
    rating: null,
    amenities: [],
  },

  // Actions
  setHotels: (hotels) => {
    set({
      hotels,
      filteredHotels: hotels, // Initially show all hotels
      error: null, // Clear any previous errors
    });
  },

  setLoading: (loading) => set({ isLoading: loading }),

  setError: (error) => set({ error }),

  setSearchParams: (params) => {
    set((state) => ({
      searchParams: { ...state.searchParams, ...params },
    }));
  },

  setFilters: (newFilters) => {
    set((state) => {
      const filters = { ...state.filters, ...newFilters };
      const filteredHotels = applyFilters(state.hotels, filters);
      return { filters, filteredHotels };
    });
  },

  searchHotels: async () => {
    const { searchParams } = get();
    set({ isLoading: true, error: null });

    try {
      // Dynamic import to avoid circular dependencies
      const { hotelApi } = await import("../services/hotelApi");

      const hotels = await hotelApi.searchHotels({
        cityCode: searchParams.cityCode,
        checkInDate: searchParams.checkInDate,
        checkOutDate: searchParams.checkOutDate,
        adults: searchParams.guests,
        sort: "DISTANCE",
        view: "LIGHT",
      });

      if (hotels.length === 0) {
        throw new Error(
          `No hotels found in ${searchParams.cityCode}. Try a different location or dates.`
        );
      }

      set({
        hotels,
        filteredHotels: hotels,
        isLoading: false,
        error: null,
      });
    } catch (err) {
      console.error("Hotel search error:", err);
      const errorMessage =
        err instanceof Error ? err.message : "Failed to search hotels";
      set({
        isLoading: false,
        error: errorMessage,
        hotels: [],
        filteredHotels: [],
      });
    }
  },

  clearResults: () => {
    set({
      hotels: [],
      filteredHotels: [],
      error: null,
    });
  },
}));

// Helper function to apply filters
function applyFilters(hotels: HotelOffer[], filters: Filters): HotelOffer[] {
  return hotels.filter((hotel) => {
    // Price filter
    const price = parseFloat(hotel.offers[0]?.price?.total || "0");
    if (price < filters.priceRange.min || price > filters.priceRange.max) {
      return false;
    }

    // Rating filter
    if (filters.rating !== null) {
      // Handle both string and number ratings
      const hotelRating =
        typeof hotel.hotel.rating === "string"
          ? parseFloat(hotel.hotel.rating)
          : hotel.hotel.rating || 0;
      if (hotelRating < filters.rating) {
        return false;
      }
    }

    // Amenities filter
    if (filters.amenities.length > 0) {
      const hotelAmenities = hotel.hotel.amenities || [];
      const hasAllAmenities = filters.amenities.every((amenity) =>
        hotelAmenities.includes(amenity)
      );
      if (!hasAllAmenities) {
        return false;
      }
    }

    return true;
  });
}
