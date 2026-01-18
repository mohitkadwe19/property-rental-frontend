import { create } from "zustand";
import type { Booking, BookingForm, BookingStatus } from "../types";
import { bookingService } from "../services";

interface BookingState {
  bookings: Booking[];
  customerBookings: Booking[];
  ownerBookings: Booking[];
  currentBooking: Booking | null;
  isLoading: boolean;
  error: string | null;

  fetchAllBookings: () => Promise<void>;
  fetchCustomerBookings: (customerId: string) => Promise<void>;
  fetchOwnerBookings: (ownerId: string) => Promise<void>;
  fetchBookingById: (id: string) => Promise<void>;
  createBooking: (
    customerId: string,
    data: BookingForm,
    pricePerNight: number,
  ) => Promise<boolean>;
  updateBookingStatus: (id: string, status: BookingStatus) => Promise<boolean>;
  cancelBooking: (id: string) => Promise<boolean>;
  checkDateConflict: (
    propertyId: string,
    checkIn: string,
    checkOut: string,
  ) => Promise<boolean>;
  clearError: () => void;
  clearCurrentBooking: () => void;
}

export const useBookingStore = create<BookingState>((set, get) => ({
  bookings: [],
  customerBookings: [],
  ownerBookings: [],
  currentBooking: null,
  isLoading: false,
  error: null,

  fetchAllBookings: async () => {
    set({ isLoading: true, error: null });
    try {
      const bookings = await bookingService.getAll();
      set({ bookings, isLoading: false });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to fetch bookings";
      set({ error: message, isLoading: false });
    }
  },

  fetchCustomerBookings: async (customerId) => {
    set({ isLoading: true, error: null });
    try {
      const bookings = await bookingService.getByCustomerId(customerId);
      set({ customerBookings: bookings, isLoading: false });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to fetch bookings";
      set({ error: message, isLoading: false });
    }
  },

  fetchOwnerBookings: async (ownerId) => {
    set({ isLoading: true, error: null });
    try {
      const bookings = await bookingService.getByOwnerId(ownerId);
      set({ ownerBookings: bookings, isLoading: false });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to fetch bookings";
      set({ error: message, isLoading: false });
    }
  },

  fetchBookingById: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const booking = await bookingService.getById(id);
      set({ currentBooking: booking, isLoading: false });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to fetch booking";
      set({ error: message, isLoading: false });
    }
  },

  createBooking: async (customerId, data, pricePerNight) => {
    set({ isLoading: true, error: null });
    try {
      const booking = await bookingService.create(
        customerId,
        data,
        pricePerNight,
      );
      const { customerBookings } = get();
      set({
        customerBookings: [...customerBookings, booking],
        isLoading: false,
      });
      return true;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to create booking";
      set({ error: message, isLoading: false });
      return false;
    }
  },

  updateBookingStatus: async (id, status) => {
    set({ isLoading: true, error: null });
    try {
      const updated = await bookingService.updateStatus(id, status);
      const { bookings, customerBookings, ownerBookings } = get();
      set({
        bookings: bookings.map((b) => (b.id === id ? updated : b)),
        customerBookings: customerBookings.map((b) =>
          b.id === id ? updated : b,
        ),
        ownerBookings: ownerBookings.map((b) => (b.id === id ? updated : b)),
        currentBooking: updated,
        isLoading: false,
      });
      return true;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to update booking";
      set({ error: message, isLoading: false });
      return false;
    }
  },

  cancelBooking: async (id) => {
    return get().updateBookingStatus(id, "cancelled");
  },

  checkDateConflict: async (propertyId, checkIn, checkOut) => {
    try {
      return await bookingService.checkDateConflict(
        propertyId,
        checkIn,
        checkOut,
      );
    } catch {
      return false;
    }
  },

  clearError: () => set({ error: null }),
  clearCurrentBooking: () => set({ currentBooking: null }),
}));
