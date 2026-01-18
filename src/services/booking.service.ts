import api from "./api";
import type { Booking, BookingForm, BookingStatus, Property } from "../types";

export const bookingService = {
  async getAll(): Promise<Booking[]> {
    const { data } = await api.get<Booking[]>("/bookings");
    return data;
  },

  async getById(id: string): Promise<Booking> {
    const { data } = await api.get<Booking>(`/bookings/${id}`);
    return data;
  },

  async getByCustomerId(customerId: string): Promise<Booking[]> {
    const { data } = await api.get<Booking[]>("/bookings", {
      params: { customerId },
    });
    return data;
  },

  async getByPropertyId(propertyId: string): Promise<Booking[]> {
    const { data } = await api.get<Booking[]>("/bookings", {
      params: { propertyId },
    });
    return data;
  },

  async getByOwnerId(ownerId: string): Promise<Booking[]> {
    // First get owner's properties
    const { data: properties } = await api.get<Property[]>("/properties", {
      params: { ownerId },
    });

    const propertyIds = properties.map((p) => p.id);

    // Get all bookings and filter by property IDs
    const { data: allBookings } = await api.get<Booking[]>("/bookings");
    return allBookings.filter((b) => propertyIds.includes(b.propertyId));
  },

  async create(
    customerId: string,
    bookingData: BookingForm,
    pricePerNight: number,
  ): Promise<Booking> {
    // Check for date conflicts
    const hasConflict = await this.checkDateConflict(
      bookingData.propertyId,
      bookingData.checkIn,
      bookingData.checkOut,
    );

    if (hasConflict) {
      throw new Error("Property is not available for selected dates");
    }

    // Calculate total price
    const checkInDate = new Date(bookingData.checkIn);
    const checkOutDate = new Date(bookingData.checkOut);
    const nights = Math.ceil(
      (checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24),
    );
    const totalPrice = nights * pricePerNight;

    const newBooking = {
      ...bookingData,
      customerId,
      totalPrice,
      status: "pending" as BookingStatus,
      createdAt: new Date().toISOString(),
    };

    const { data } = await api.post<Booking>("/bookings", newBooking);
    return data;
  },

  async updateStatus(id: string, status: BookingStatus): Promise<Booking> {
    const { data } = await api.patch<Booking>(`/bookings/${id}`, { status });
    return data;
  },

  async cancel(id: string): Promise<Booking> {
    return this.updateStatus(id, "cancelled");
  },

  async checkDateConflict(
    propertyId: string,
    checkIn: string,
    checkOut: string,
    excludeBookingId?: string,
  ): Promise<boolean> {
    // Check blocked dates from property
    const { data: property } = await api.get<Property>(
      `/properties/${propertyId}`,
    );
    const newCheckIn = new Date(checkIn);
    const newCheckOut = new Date(checkOut);

    // Check if any blocked date falls within the requested range
    if (property.blockedDates && property.blockedDates.length > 0) {
      const hasBlockedDate = property.blockedDates.some((blockedDate) => {
        const blocked = new Date(blockedDate);
        return blocked >= newCheckIn && blocked < newCheckOut;
      });
      if (hasBlockedDate) {
        return true;
      }
    }

    // Check existing bookings
    const { data: bookings } = await api.get<Booking[]>("/bookings", {
      params: { propertyId },
    });

    return bookings.some((booking) => {
      // Skip cancelled/rejected bookings and the booking being edited
      if (
        booking.status === "cancelled" ||
        booking.status === "rejected" ||
        booking.id === excludeBookingId
      ) {
        return false;
      }

      const existingCheckIn = new Date(booking.checkIn);
      const existingCheckOut = new Date(booking.checkOut);

      // Check for overlap
      return newCheckIn < existingCheckOut && newCheckOut > existingCheckIn;
    });
  },
};
