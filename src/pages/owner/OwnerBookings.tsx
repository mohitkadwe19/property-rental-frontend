import { useEffect, useState } from "react";
import { useAuthStore, usePropertyStore, useBookingStore } from "../../stores";
import type { Booking, Property, BookingStatus } from "../../types";
import { userService } from "../../services";
import type { AuthUser } from "../../types";

export function OwnerBookings() {
  const { user } = useAuthStore();
  const { ownerProperties, fetchOwnerProperties } = usePropertyStore();
  const { ownerBookings, fetchOwnerBookings, updateBookingStatus, isLoading } =
    useBookingStore();
  const [filter, setFilter] = useState<"all" | BookingStatus>("all");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [customers, setCustomers] = useState<Record<string, AuthUser>>({});

  useEffect(() => {
    if (user?.id) {
      fetchOwnerProperties(user.id);
      fetchOwnerBookings(user.id);
    }
  }, [user?.id, fetchOwnerProperties, fetchOwnerBookings]);

  useEffect(() => {
    const fetchCustomers = async () => {
      const customerIds = [...new Set(ownerBookings.map((b) => b.customerId))];
      const customerData: Record<string, AuthUser> = {};
      for (const id of customerIds) {
        if (!customers[id]) {
          try {
            const customer = await userService.getById(id);
            customerData[id] = customer;
          } catch {
            // Skip if customer not found
          }
        }
      }
      if (Object.keys(customerData).length > 0) {
        setCustomers((prev) => ({ ...prev, ...customerData }));
      }
    };
    if (ownerBookings.length > 0) {
      fetchCustomers();
    }
  }, [ownerBookings, customers]);

  const handleStatusUpdate = async (id: string, status: BookingStatus) => {
    setUpdatingId(id);
    await updateBookingStatus(id, status);
    setUpdatingId(null);
  };

  const filteredBookings =
    filter === "all"
      ? ownerBookings
      : ownerBookings.filter((b: Booking) => b.status === filter);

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
    return ownerProperties.find((p: Property) => p.id === propertyId);
  };

  if (isLoading && ownerBookings.length === 0) {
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
        <h1 className="text-3xl font-bold text-gray-900">Booking Requests</h1>
        <p className="text-gray-600 mt-1">
          Manage booking requests for your properties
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
                ? ownerBookings.length
                : ownerBookings.filter((b: Booking) => b.status === status)
                    .length}
            </span>
          </button>
        ))}
      </div>

      {/* Bookings List */}
      {filteredBookings.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border">
          <p className="text-gray-500">No booking requests found</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((booking: Booking) => {
            const property = getProperty(booking.propertyId);
            const customer = customers[booking.customerId];

            return (
              <div
                key={booking.id}
                className="bg-white rounded-lg border shadow-sm p-6"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  {/* Booking Info */}
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                          {property?.title || "Property"}
                        </h3>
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

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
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

                    {/* Customer Info */}
                    {customer && (
                      <div className="mt-4 pt-4 border-t">
                        <p className="text-sm text-gray-500 mb-1">Customer</p>
                        <div className="flex items-center gap-3">
                          <img
                            src={
                              customer.avatar ||
                              "https://via.placeholder.com/40"
                            }
                            alt={customer.name}
                            className="w-10 h-10 rounded-full"
                          />
                          <div>
                            <p className="font-medium">{customer.name}</p>
                            <p className="text-sm text-gray-500">
                              {customer.email}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  {booking.status === "pending" && (
                    <div className="flex md:flex-col gap-2">
                      <button
                        onClick={() =>
                          handleStatusUpdate(booking.id, "confirmed")
                        }
                        disabled={updatingId === booking.id}
                        className="flex-1 md:flex-none px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 text-sm"
                      >
                        {updatingId === booking.id ? "..." : "Accept"}
                      </button>
                      <button
                        onClick={() =>
                          handleStatusUpdate(booking.id, "rejected")
                        }
                        disabled={updatingId === booking.id}
                        className="flex-1 md:flex-none px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 text-sm"
                      >
                        {updatingId === booking.id ? "..." : "Reject"}
                      </button>
                    </div>
                  )}
                </div>

                <p className="text-xs text-gray-400 mt-4">
                  Booked on {new Date(booking.createdAt).toLocaleDateString()}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
