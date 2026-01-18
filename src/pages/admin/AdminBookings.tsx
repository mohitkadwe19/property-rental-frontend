import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useBookingStore, usePropertyStore } from "../../stores";
import { userService } from "../../services";
import type { Booking, Property, BookingStatus, AuthUser } from "../../types";

export function AdminBookings() {
  const {
    bookings,
    fetchAllBookings,
    isLoading: bookingsLoading,
  } = useBookingStore();
  const {
    properties,
    fetchProperties,
    isLoading: propertiesLoading,
  } = usePropertyStore();
  const [filter, setFilter] = useState<"all" | BookingStatus>("all");
  const [users, setUsers] = useState<Record<string, AuthUser>>({});
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 10;

  useEffect(() => {
    fetchAllBookings();
    fetchProperties();
  }, [fetchAllBookings, fetchProperties]);

  useEffect(() => {
    const fetchUsers = async () => {
      const userIds = [
        ...new Set([
          ...bookings.map((b) => b.customerId),
          ...properties.map((p) => p.ownerId),
        ]),
      ];
      const userData: Record<string, AuthUser> = {};
      for (const id of userIds) {
        if (!users[id]) {
          try {
            const user = await userService.getById(id);
            userData[id] = user;
          } catch {
            // Skip if user not found
          }
        }
      }
      if (Object.keys(userData).length > 0) {
        setUsers((prev) => ({ ...prev, ...userData }));
      }
    };
    if (bookings.length > 0 || properties.length > 0) {
      fetchUsers();
    }
  }, [bookings, properties, users]);

  const isLoading = bookingsLoading || propertiesLoading;

  const filteredBookings =
    filter === "all"
      ? bookings
      : bookings.filter((b: Booking) => b.status === filter);

  // Pagination logic
  const totalPages = Math.ceil(filteredBookings.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedBookings = filteredBookings.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE,
  );

  // Reset to page 1 when filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [filter]);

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

  // Calculate stats
  const stats = {
    total: bookings.length,
    pending: bookings.filter((b: Booking) => b.status === "pending").length,
    confirmed: bookings.filter((b: Booking) => b.status === "confirmed").length,
    completed: bookings.filter((b: Booking) => b.status === "completed").length,
    totalRevenue: bookings
      .filter(
        (b: Booking) => b.status === "confirmed" || b.status === "completed",
      )
      .reduce((sum: number, b: Booking) => sum + b.totalPrice, 0),
  };

  if (isLoading && bookings.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-24 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">All Bookings</h1>
          <p className="text-gray-600 mt-1">View all platform bookings</p>
        </div>
        <Link
          to="/admin/dashboard"
          className="text-blue-600 hover:text-blue-700"
        >
          Back to Dashboard
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
        <div className="bg-white rounded-lg shadow-sm border p-4">
          <p className="text-sm text-gray-500">Total Bookings</p>
          <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
        </div>
        <div className="bg-white rounded-lg shadow-sm border p-4">
          <p className="text-sm text-gray-500">Pending</p>
          <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
        </div>
        <div className="bg-white rounded-lg shadow-sm border p-4">
          <p className="text-sm text-gray-500">Confirmed</p>
          <p className="text-2xl font-bold text-green-600">{stats.confirmed}</p>
        </div>
        <div className="bg-white rounded-lg shadow-sm border p-4">
          <p className="text-sm text-gray-500">Completed</p>
          <p className="text-2xl font-bold text-blue-600">{stats.completed}</p>
        </div>
        <div className="bg-white rounded-lg shadow-sm border p-4">
          <p className="text-sm text-gray-500">Revenue</p>
          <p className="text-2xl font-bold text-green-600">
            ${stats.totalRevenue}
          </p>
        </div>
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
                ? bookings.length
                : bookings.filter((b: Booking) => b.status === status).length}
            </span>
          </button>
        ))}
      </div>

      {/* Bookings List */}
      {filteredBookings.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border">
          <p className="text-gray-500">No bookings found</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg border shadow-sm overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Property
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Customer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Dates
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Booked
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {paginatedBookings.map((booking: Booking) => {
                const property = getProperty(booking.propertyId);
                const customer = users[booking.customerId];
                const owner = property ? users[property.ownerId] : undefined;

                return (
                  <tr key={booking.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <img
                          src={
                            property?.images[0] ||
                            "https://via.placeholder.com/40"
                          }
                          alt={property?.title || "Property"}
                          className="w-10 h-10 rounded-lg object-cover"
                        />
                        <div className="ml-4">
                          <Link
                            to={`/properties/${booking.propertyId}`}
                            className="text-sm font-medium text-gray-900 hover:text-blue-600"
                          >
                            {property?.title || "Property"}
                          </Link>
                          <p className="text-xs text-gray-500">
                            Owner: {owner?.name || "Unknown"}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <img
                          src={
                            customer?.avatar || "https://via.placeholder.com/32"
                          }
                          alt={customer?.name || "Customer"}
                          className="w-8 h-8 rounded-full"
                        />
                        <div className="ml-3">
                          <p className="text-sm font-medium text-gray-900">
                            {customer?.name || "Unknown"}
                          </p>
                          <p className="text-xs text-gray-500">
                            {customer?.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {booking.checkIn}
                      </div>
                      <div className="text-xs text-gray-500">
                        to {booking.checkOut}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-green-600">
                        ${booking.totalPrice}
                      </div>
                      <div className="text-xs text-gray-500">
                        {booking.guests} guests
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`text-xs px-2 py-1 rounded-full font-medium ${getStatusBadge(
                          booking.status,
                        )}`}
                      >
                        {booking.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(booking.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-6 bg-white rounded-lg border p-4">
          <p className="text-sm text-gray-600">
            Showing {startIndex + 1}-
            {Math.min(startIndex + ITEMS_PER_PAGE, filteredBookings.length)} of{" "}
            {filteredBookings.length} bookings
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-4 py-2 border rounded-lg text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
            >
              Previous
            </button>
            <div className="flex gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                (page) => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`w-10 h-10 rounded-lg text-sm font-medium ${
                      currentPage === page
                        ? "bg-blue-600 text-white"
                        : "border hover:bg-gray-50"
                    }`}
                  >
                    {page}
                  </button>
                ),
              )}
            </div>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="px-4 py-2 border rounded-lg text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
