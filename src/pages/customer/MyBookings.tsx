import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuthStore, useBookingStore, usePropertyStore } from "../../stores";
import type { Booking, Property, BookingStatus } from "../../types";

export function MyBookings() {
  const { user } = useAuthStore();
  const {
    customerBookings,
    fetchCustomerBookings,
    updateBookingStatus,
    isLoading,
  } = useBookingStore();
  const { properties, fetchApprovedProperties } = usePropertyStore();
  const [filter, setFilter] = useState<"all" | BookingStatus>("all");
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  useEffect(() => {
    if (user?.id) {
      fetchCustomerBookings(user.id);
    }
    fetchApprovedProperties();
  }, [user?.id, fetchCustomerBookings, fetchApprovedProperties]);

  const handleCancel = async (bookingId: string) => {
    if (!confirm("Are you sure you want to cancel this booking?")) return;
    setCancellingId(bookingId);
    await updateBookingStatus(bookingId, "cancelled");
    setCancellingId(null);
  };

  const filteredBookings =
    filter === "all"
      ? customerBookings
      : customerBookings.filter((b: Booking) => b.status === filter);

  const getStatusBadge = (status: BookingStatus) => {
    switch (status) {
      case "confirmed":
        return "bg-green-100 text-green-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "rejected":
        return "bg-red-100 text-red-800";
      case "cancelled":
        return "bg-gray-100 text-gray-800";
      case "completed":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getProperty = (propertyId: string): Property | undefined => {
    return properties.find((p: Property) => p.id === propertyId);
  };

  const canCancel = (booking: Booking) => {
    return booking.status === "pending" || booking.status === "confirmed";
  };

  if (isLoading && customerBookings.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">My Bookings</h1>
        <p className="text-gray-600 mt-1">
          View and manage your booking requests
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {(
          [
            "all",
            "pending",
            "confirmed",
            "rejected",
            "cancelled",
            "completed",
          ] as const
        ).map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === status
                ? "bg-blue-600 text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {status.charAt(0).toUpperCase() + status.slice(1)}
            <span className="ml-2 bg-white/20 px-2 py-0.5 rounded-full text-xs">
              {status === "all"
                ? customerBookings.length
                : customerBookings.filter((b: Booking) => b.status === status)
                    .length}
            </span>
          </button>
        ))}
      </div>

      {/* Bookings List */}
      {filteredBookings.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border">
          <p className="text-gray-500 mb-4">No bookings found</p>
          <Link
            to="/"
            className="text-blue-600 hover:text-blue-700 font-medium"
          >
            Browse properties
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((booking: Booking) => {
            const property = getProperty(booking.propertyId);

            return (
              <div
                key={booking.id}
                className="bg-white rounded-lg border shadow-sm overflow-hidden"
              >
                <div className="flex flex-col md:flex-row">
                  {/* Property Image */}
                  <div className="md:w-48 h-40 md:h-auto flex-shrink-0">
                    <img
                      src={
                        property?.images[0] ||
                        "https://via.placeholder.com/200x150"
                      }
                      alt={property?.title || "Property"}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Booking Info */}
                  <div className="flex-1 p-6">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <Link
                          to={`/properties/${booking.propertyId}`}
                          className="text-lg font-semibold text-gray-900 hover:text-blue-600"
                        >
                          {property?.title || "Property"}
                        </Link>
                        <p className="text-sm text-gray-500">
                          {property?.location.city}, {property?.location.state}
                        </p>
                      </div>
                      <span
                        className={`text-xs px-3 py-1 rounded-full font-medium ${getStatusBadge(
                          booking.status,
                        )}`}
                      >
                        {booking.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-4">
                      <div>
                        <p className="text-gray-500">Check-in</p>
                        <p className="font-medium">{booking.checkIn}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Check-out</p>
                        <p className="font-medium">{booking.checkOut}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Guests</p>
                        <p className="font-medium">{booking.guests}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Total</p>
                        <p className="font-medium text-green-600">
                          ${booking.totalPrice}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t">
                      <p className="text-xs text-gray-400">
                        Booked on{" "}
                        {new Date(booking.createdAt).toLocaleDateString()}
                      </p>

                      {canCancel(booking) && (
                        <button
                          onClick={() => handleCancel(booking.id)}
                          disabled={cancellingId === booking.id}
                          className="px-4 py-2 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                        >
                          {cancellingId === booking.id
                            ? "Cancelling..."
                            : "Cancel Booking"}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
