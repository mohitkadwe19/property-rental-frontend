import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { usePropertyStore, useBookingStore } from "../../stores";
import { userService } from "../../services";
import type { Property, Booking, AuthUser } from "../../types";

export function AdminDashboard() {
  const {
    properties,
    fetchProperties,
    isLoading: propertiesLoading,
  } = usePropertyStore();
  const {
    bookings,
    fetchAllBookings,
    isLoading: bookingsLoading,
  } = useBookingStore();
  const [users, setUsers] = useState<AuthUser[]>([]);
  const [usersLoading, setUsersLoading] = useState(true);

  useEffect(() => {
    fetchProperties();
    fetchAllBookings();
    loadUsers();
  }, [fetchProperties, fetchAllBookings]);

  const loadUsers = async () => {
    try {
      const allUsers = await userService.getAll();
      setUsers(allUsers);
    } catch (error) {
      console.error("Failed to load users:", error);
    } finally {
      setUsersLoading(false);
    }
  };

  const isLoading = propertiesLoading || bookingsLoading || usersLoading;

  // Calculate stats
  const stats = {
    totalProperties: properties.length,
    approvedProperties: properties.filter(
      (p: Property) => p.status === "approved",
    ).length,
    pendingProperties: properties.filter(
      (p: Property) => p.status === "pending",
    ).length,
    totalUsers: users.length,
    owners: users.filter((u) => u.role === "owner").length,
    customers: users.filter((u) => u.role === "customer").length,
    totalBookings: bookings.length,
    pendingBookings: bookings.filter((b: Booking) => b.status === "pending")
      .length,
    confirmedBookings: bookings.filter((b: Booking) => b.status === "confirmed")
      .length,
    totalRevenue: bookings
      .filter(
        (b: Booking) => b.status === "confirmed" || b.status === "completed",
      )
      .reduce((sum: number, b: Booking) => sum + b.totalPrice, 0),
  };

  // Recent items
  const recentProperties = [...properties]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
    .slice(0, 5);

  const recentBookings = [...bookings]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
    .slice(0, 5);

  // Popular properties (by booking count)
  const propertyBookingCounts = properties.map((property: Property) => ({
    property,
    bookingCount: bookings.filter((b: Booking) => b.propertyId === property.id)
      .length,
    revenue: bookings
      .filter(
        (b: Booking) =>
          b.propertyId === property.id &&
          (b.status === "confirmed" || b.status === "completed"),
      )
      .reduce((sum: number, b: Booking) => sum + b.totalPrice, 0),
  }));

  const popularProperties = [...propertyBookingCounts]
    .sort((a, b) => b.bookingCount - a.bookingCount)
    .slice(0, 5);

  // Booking trends (last 6 months)
  const getMonthlyBookings = () => {
    const months: { month: string; count: number; revenue: number }[] = [];
    const now = new Date();

    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthStr = date.toLocaleDateString("en-US", {
        month: "short",
        year: "2-digit",
      });
      const monthBookings = bookings.filter((b: Booking) => {
        const bookingDate = new Date(b.createdAt);
        return (
          bookingDate.getMonth() === date.getMonth() &&
          bookingDate.getFullYear() === date.getFullYear()
        );
      });
      months.push({
        month: monthStr,
        count: monthBookings.length,
        revenue: monthBookings
          .filter(
            (b: Booking) =>
              b.status === "confirmed" || b.status === "completed",
          )
          .reduce((sum: number, b: Booking) => sum + b.totalPrice, 0),
      });
    }
    return months;
  };

  const bookingTrends = getMonthlyBookings();

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            {[...Array(4)].map((_, i) => (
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
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-600 mt-1">Platform overview and management</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <p className="text-sm text-gray-500 mb-1">Total Revenue</p>
          <p className="text-3xl font-bold text-green-600">
            ${stats.totalRevenue}
          </p>
          <p className="text-xs text-gray-400 mt-2">From confirmed bookings</p>
        </div>
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <p className="text-sm text-gray-500 mb-1">Properties</p>
          <p className="text-3xl font-bold text-gray-900">
            {stats.totalProperties}
          </p>
          <div className="flex gap-4 mt-2 text-xs">
            <span className="text-green-600">
              {stats.approvedProperties} approved
            </span>
            <span className="text-yellow-600">
              {stats.pendingProperties} pending
            </span>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <p className="text-sm text-gray-500 mb-1">Users</p>
          <p className="text-3xl font-bold text-gray-900">{stats.totalUsers}</p>
          <div className="flex gap-4 mt-2 text-xs">
            <span className="text-blue-600">{stats.owners} owners</span>
            <span className="text-purple-600">{stats.customers} customers</span>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <p className="text-sm text-gray-500 mb-1">Bookings</p>
          <p className="text-3xl font-bold text-gray-900">
            {stats.totalBookings}
          </p>
          <div className="flex gap-4 mt-2 text-xs">
            <span className="text-yellow-600">
              {stats.pendingBookings} pending
            </span>
            <span className="text-green-600">
              {stats.confirmedBookings} confirmed
            </span>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Link
          to="/admin/properties"
          className="bg-blue-50 border border-blue-200 rounded-lg p-4 hover:bg-blue-100 transition-colors"
        >
          <h3 className="font-semibold text-blue-900">Manage Properties</h3>
          <p className="text-sm text-blue-700 mt-1">
            {stats.pendingProperties} properties awaiting approval
          </p>
        </Link>
        <Link
          to="/admin/users"
          className="bg-purple-50 border border-purple-200 rounded-lg p-4 hover:bg-purple-100 transition-colors"
        >
          <h3 className="font-semibold text-purple-900">Manage Users</h3>
          <p className="text-sm text-purple-700 mt-1">
            {stats.totalUsers} registered users
          </p>
        </Link>
        <Link
          to="/admin/bookings"
          className="bg-green-50 border border-green-200 rounded-lg p-4 hover:bg-green-100 transition-colors"
        >
          <h3 className="font-semibold text-green-900">View Bookings</h3>
          <p className="text-sm text-green-700 mt-1">
            {stats.pendingBookings} pending reviews
          </p>
        </Link>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Properties */}
        <div className="bg-white rounded-lg shadow-sm border">
          <div className="px-6 py-4 border-b flex justify-between items-center">
            <h2 className="font-semibold text-gray-900">Recent Properties</h2>
            <Link
              to="/admin/properties"
              className="text-sm text-blue-600 hover:text-blue-700"
            >
              View all
            </Link>
          </div>
          <div className="divide-y">
            {recentProperties.map((property: Property) => (
              <div
                key={property.id}
                className="px-6 py-4 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={property.images[0] || "https://via.placeholder.com/48"}
                    alt={property.title}
                    className="w-12 h-12 rounded-lg object-cover"
                  />
                  <div>
                    <p className="font-medium text-gray-900">
                      {property.title}
                    </p>
                    <p className="text-sm text-gray-500">
                      {property.location.city}
                    </p>
                  </div>
                </div>
                <span
                  className={`text-xs px-2 py-1 rounded-full ${
                    property.status === "approved"
                      ? "bg-green-100 text-green-800"
                      : property.status === "pending"
                        ? "bg-yellow-100 text-yellow-800"
                        : "bg-red-100 text-red-800"
                  }`}
                >
                  {property.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Bookings */}
        <div className="bg-white rounded-lg shadow-sm border">
          <div className="px-6 py-4 border-b flex justify-between items-center">
            <h2 className="font-semibold text-gray-900">Recent Bookings</h2>
            <Link
              to="/admin/bookings"
              className="text-sm text-blue-600 hover:text-blue-700"
            >
              View all
            </Link>
          </div>
          <div className="divide-y">
            {recentBookings.map((booking: Booking) => {
              const property = properties.find(
                (p: Property) => p.id === booking.propertyId,
              );
              return (
                <div
                  key={booking.id}
                  className="px-6 py-4 flex items-center justify-between"
                >
                  <div>
                    <p className="font-medium text-gray-900">
                      {property?.title || "Property"}
                    </p>
                    <p className="text-sm text-gray-500">
                      {booking.checkIn} - {booking.checkOut}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-green-600">
                      ${booking.totalPrice}
                    </p>
                    <span
                      className={`text-xs px-2 py-1 rounded-full ${
                        booking.status === "confirmed"
                          ? "bg-green-100 text-green-800"
                          : booking.status === "pending"
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {booking.status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Popular Properties & Booking Trends */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
        {/* Popular Properties */}
        <div className="bg-white rounded-lg shadow-sm border">
          <div className="px-6 py-4 border-b">
            <h2 className="font-semibold text-gray-900">Popular Properties</h2>
            <p className="text-sm text-gray-500">
              Properties with most bookings
            </p>
          </div>
          <div className="divide-y">
            {popularProperties.map(
              ({ property, bookingCount, revenue }, index) => (
                <div
                  key={property.id}
                  className="px-6 py-4 flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-lg font-bold text-gray-400 w-6">
                      #{index + 1}
                    </span>
                    <img
                      src={
                        property.images[0] || "https://via.placeholder.com/48"
                      }
                      alt={property.title}
                      className="w-12 h-12 rounded-lg object-cover"
                    />
                    <div>
                      <p className="font-medium text-gray-900">
                        {property.title}
                      </p>
                      <p className="text-sm text-gray-500">
                        {property.location.city}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-blue-600">
                      {bookingCount} bookings
                    </p>
                    <p className="text-sm text-green-600">${revenue} revenue</p>
                  </div>
                </div>
              ),
            )}
            {popularProperties.length === 0 && (
              <div className="px-6 py-8 text-center text-gray-500">
                No booking data available
              </div>
            )}
          </div>
        </div>

        {/* Booking Trends */}
        <div className="bg-white rounded-lg shadow-sm border">
          <div className="px-6 py-4 border-b">
            <h2 className="font-semibold text-gray-900">Booking Trends</h2>
            <p className="text-sm text-gray-500">Last 6 months overview</p>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {bookingTrends.map((month) => {
                const maxCount = Math.max(
                  ...bookingTrends.map((m) => m.count),
                  1,
                );
                const percentage = (month.count / maxCount) * 100;
                return (
                  <div key={month.month}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium text-gray-700">
                        {month.month}
                      </span>
                      <span className="text-gray-500">
                        {month.count} bookings / ${month.revenue}
                      </span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full transition-all"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-6 pt-4 border-t">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Total (6 months)</span>
                <span className="font-medium text-gray-900">
                  {bookingTrends.reduce((sum, m) => sum + m.count, 0)} bookings
                  / ${bookingTrends.reduce((sum, m) => sum + m.revenue, 0)}{" "}
                  revenue
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
