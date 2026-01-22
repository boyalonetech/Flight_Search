import { create } from "zustand";
import { FlightOffer, SearchFilters, SearchParams } from "@/types";

interface FlightState {
  searchParams: SearchParams;
  filters: SearchFilters;
  flights: FlightOffer[];
  isLoading: boolean;
  error: string | null;
  selectedFlight: FlightOffer | null;

  // Actions
  setSearchParams: (params: Partial<SearchParams>) => void;
  setFilters: (filters: Partial<SearchFilters>) => void;
  setFlights: (flights: FlightOffer[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setSelectedFlight: (flight: FlightOffer | null) => void;
  resetFilters: () => void;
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

export const useFlightStore = create<FlightState>((set) => ({
  searchParams: defaultSearchParams,
  filters: defaultFilters,
  flights: [],
  isLoading: false,
  error: null,
  selectedFlight: null,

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
}));
