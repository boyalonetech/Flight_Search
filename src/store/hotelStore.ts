// store/hotelStore.ts
import { create } from "zustand";
import { HotelOffer, HotelSearchParams } from "@/types/hotel";

interface HotelState {
  searchParams: HotelSearchParams;
  hotels: HotelOffer[];
  filteredHotels: HotelOffer[];
  selectedHotel: HotelOffer | null;
  isLoading: boolean;
  error: string | null;

  // Filters
  filters: {
    priceRange: { min: number; max: number };
    rating: number | null;
    amenities: string[];
    distance: number; // km
  };

  // Actions
  setSearchParams: (params: Partial<HotelSearchParams>) => void;
  setHotels: (hotels: HotelOffer[]) => void;
  setSelectedHotel: (hotel: HotelOffer | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setFilters: (filters: Partial<HotelState["filters"]>) => void;
  resetFilters: () => void;
}

const defaultFilters = {
  priceRange: { min: 0, max: 1000 },
  rating: null,
  amenities: [],
  distance: 5,
};

const defaultSearchParams: HotelSearchParams = {
  checkInDate: new Date().toISOString().split("T")[0],
  checkOutDate: new Date(Date.now() + 86400000 * 2).toISOString().split("T")[0],
  guests: 1,
  rooms: 1,
};

export const useHotelStore = create<HotelState>((set, get) => ({
  searchParams: defaultSearchParams,
  hotels: [],
  filteredHotels: [],
  selectedHotel: null,
  isLoading: false,
  error: null,
  filters: defaultFilters,

  setSearchParams: (params) =>
    set((state) => ({
      searchParams: { ...state.searchParams, ...params },
    })),

  setHotels: (hotels) => {
    const filteredHotels = applyHotelFilters(hotels, get().filters);
    set({ hotels, filteredHotels });
  },

  setSelectedHotel: (selectedHotel) => set({ selectedHotel }),

  setLoading: (isLoading) => set({ isLoading }),

  setError: (error) => set({ error }),

  setFilters: (filters) => {
    set((state) => {
      const newFilters = { ...state.filters, ...filters };
      const filteredHotels = applyHotelFilters(state.hotels, newFilters);
      return { filters: newFilters, filteredHotels };
    });
  },

  resetFilters: () => {
    const filteredHotels = applyHotelFilters(get().hotels, defaultFilters);
    set({ filters: defaultFilters, filteredHotels });
  },
}));

// Helper function to apply hotel filters
function applyHotelFilters(
  hotels: HotelOffer[],
  filters: HotelState["filters"]
): HotelOffer[] {
  return hotels.filter((hotel) => {
    const offerPrice = parseFloat(hotel.offers[0]?.price?.total || "0");

    // Price filter
    if (
      offerPrice < filters.priceRange.min ||
      offerPrice > filters.priceRange.max
    ) {
      return false;
    }

    // Rating filter
    if (filters.rating !== null) {
      const hotelRating = parseFloat(hotel.hotel.rating || "0");
      if (hotelRating < filters.rating) return false;
    }

    // Amenities filter
    if (filters.amenities.length > 0) {
      const hotelAmenities = hotel.hotel.amenities || [];
      const hasAllAmenities = filters.amenities.every((amenity) =>
        hotelAmenities.includes(amenity)
      );
      if (!hasAllAmenities) return false;
    }

    return true;
  });
}
