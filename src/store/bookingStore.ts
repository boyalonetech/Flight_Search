import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { Booking } from "@/types";

interface BookingState {
  bookings: Booking[];
  addBooking: (
    booking: Omit<Booking, "id" | "bookingDate" | "bookingReference">
  ) => Booking;
  removeBooking: (bookingId: string) => void;
  cancelBooking: (bookingId: string) => void;
  getBookingByReference: (reference: string) => Booking | undefined;
  getTotalSpent: () => number;
  clearBookings: () => void;
}

const generateBookingReference = () => {
  const prefix = "SKY";
  const random = Math.random().toString(36).substr(2, 8).toUpperCase();
  return `${prefix}-${random}`;
};

export const useBookingStore = create<BookingState>()(
  persist(
    (set, get) => ({
      bookings: [],

      addBooking: (bookingData) => {
        const booking: Booking = {
          ...bookingData,
          id: `booking-${Date.now()}-${Math.random()
            .toString(36)
            .substr(2, 9)}`,
          bookingReference: generateBookingReference(),
          bookingDate: new Date().toISOString(),
        };

        set((state) => ({
          bookings: [booking, ...state.bookings],
        }));

        return booking;
      },

      removeBooking: (bookingId) => {
        set((state) => ({
          bookings: state.bookings.filter(
            (booking) => booking.id !== bookingId
          ),
        }));
      },

      cancelBooking: (bookingId) => {
        set((state) => ({
          bookings: state.bookings.map((booking) =>
            booking.id === bookingId
              ? { ...booking, status: "cancelled" as const }
              : booking
          ),
        }));
      },

      getBookingByReference: (reference) => {
        return get().bookings.find(
          (booking) => booking.bookingReference === reference
        );
      },

      getTotalSpent: () => {
        const confirmedBookings = get().bookings.filter(
          (booking) => booking.status === "confirmed"
        );
        return confirmedBookings.reduce(
          (total, booking) => total + booking.totalPrice,
          0
        );
      },

      clearBookings: () => {
        set({ bookings: [] });
      },
    }),
    {
      name: "flight-bookings-storage",
      storage:
        typeof window !== "undefined"
          ? createJSONStorage(() => localStorage)
          : undefined,
    }
  )
);
