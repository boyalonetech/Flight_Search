// store/flightStore.ts - UPDATED VERSION
import { create } from "zustand";
import { FlightOffer, SearchFilters, SearchParams } from "../types";
import { hotelApi } from "../services/hotelApi";
import { locationService } from "../services/locationService";

interface FlightState {
  searchParams: SearchParams;
  filters: SearchFilters;
  flights: FlightOffer[];
  isLoading: boolean;
  error: string | null;
  selectedFlight: FlightOffer | null;

  // Hotel-related state
  hotelsLoading: boolean;
  hotelsError: string | null;
  destinationCityCode: string | null; // Store destination for hotel search

  // Actions
  setSearchParams: (params: Partial<SearchParams>) => void;
  setFilters: (filters: Partial<SearchFilters>) => void;
  setFlights: (flights: FlightOffer[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setSelectedFlight: (flight: FlightOffer | null) => void;
  resetFilters: () => void;

  // Hotel actions
  setHotelsLoading: (loading: boolean) => void;
  setHotelsError: (error: string | null) => void;
  setDestinationCityCode: (code: string | null) => void;
  searchHotelsForDestination: (
    destination: string,
    checkInDate: string,
    checkOutDate: string,
    guests: number
  ) => Promise<void>;
}

const defaultFilters: SearchFilters = {
  minPrice: 0,
  maxPrice: 5000,
  airlines: [],
  stops: [0, 1, 2],
  departureTime: { start: "00:00", end: "23:59" },
  arrivalTime: { start: "00:00", end: "23:59" },
  duration: { min: 0, max: 1440 },
};

const defaultSearchParams: SearchParams = {
  origin: "",
  destination: "",
  departureDate: new Date().toISOString().split("T")[0],
  passengers: { adults: 1, children: 0, infants: 0 },
  cabinClass: "economy",
  tripType: "one-way",
};

export const useFlightStore = create<FlightState>((set, get) => ({
  searchParams: defaultSearchParams,
  filters: defaultFilters,
  flights: [],
  isLoading: false,
  error: null,
  selectedFlight: null,

  // Hotel state
  hotelsLoading: false,
  hotelsError: null,
  destinationCityCode: null,

  setSearchParams: (params) =>
    set((state) => ({
      searchParams: { ...state.searchParams, ...params },
    })),

  setFilters: (filters) =>
    set((state) => ({
      filters: { ...state.filters, ...filters },
    })),

  setFlights: (flights) => set({ flights }),

  setLoading: (isLoading) => set({ isLoading }),

  setError: (error) => set({ error }),

  setSelectedFlight: (selectedFlight) => set({ selectedFlight }),

  resetFilters: () => set({ filters: defaultFilters }),

  // Hotel actions
  setHotelsLoading: (hotelsLoading) => set({ hotelsLoading }),

  setHotelsError: (hotelsError) => set({ hotelsError }),

  setDestinationCityCode: (destinationCityCode) => set({ destinationCityCode }),

  searchHotelsForDestination: async (
    destination: string,
    checkInDate: string,
    checkOutDate: string,
    guests: number
  ) => {
    set({ hotelsLoading: true, hotelsError: null });

    try {
      // Get city code from destination (could be airport code or city name)
      let cityCode = destination;

      // If it looks like a city name (not a 3-letter airport code), try to convert
      if (
        destination.length > 3 ||
        !/^[A-Z]{3}$/.test(destination.toUpperCase())
      ) {
        cityCode = await locationService.getCityCode(destination);

        if (!cityCode) {
          throw new Error(`Could not find city code for: ${destination}`);
        }
      }

      // Store the city code for later use
      set({ destinationCityCode: cityCode });

      // Now search for hotels using the hotel store
      const { setHotels } : any = await import("./hotelStore");
      const hotelStore = await import("./hotelStore");

      // Update hotel search params
      hotelStore.useHotelStore.getState().setSearchParams({
        cityCode,
        checkInDate,
        checkOutDate,
        guests,
        rooms: 1,
      });

      // Search for hotels
      const hotels = await hotelApi.searchHotelsByCity(
        cityCode,
        checkInDate,
        checkOutDate,
        guests
      );

      hotelStore.useHotelStore.getState().setHotels(hotels);
    } catch (error: any) {
      set({
        hotelsError: error.message || "Failed to search for hotels",
      });
      console.error("Hotel search error:", error);
    } finally {
      set({ hotelsLoading: false });
    }
  },
}));
