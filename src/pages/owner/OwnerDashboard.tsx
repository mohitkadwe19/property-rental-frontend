import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuthStore, usePropertyStore, useBookingStore } from "../../stores";
import type { Property, Booking } from "../../types";

export function OwnerDashboard() {
  const { user } = useAuthStore();
  const { ownerProperties, fetchOwnerProperties } = usePropertyStore();
  const { ownerBookings, fetchOwnerBookings } = useBookingStore();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      if (user?.id) {
        await Promise.all([
          fetchOwnerProperties(user.id),
          fetchOwnerBookings(user.id),
        ]);
        setIsLoading(false);
      }
    };
    loadData();
  }, [user?.id, fetchOwnerProperties, fetchOwnerBookings]);

  const stats = {
    totalProperties: ownerProperties.length,
    activeProperties: ownerProperties.filter(
      (p: Property) => p.status === "approved" && p.isActive,
    ).length,
    pendingApproval: ownerProperties.filter(
      (p: Property) => p.status === "pending",
    ).length,
    totalBookings: ownerBookings.length,
    pendingBookings: ownerBookings.filter(
      (b: Booking) => b.status === "pending",
    ).length,
    confirmedBookings: ownerBookings.filter(
      (b: Booking) => b.status === "confirmed",
    ).length,
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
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
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Owner Dashboard</h1>
          <p className="text-gray-600 mt-1">Welcome back, {user?.name}</p>
        </div>
        <Link
          to="/owner/properties/new"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          + Add Property
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <p className="text-sm text-gray-500 mb-1">Total Properties</p>
          <p className="text-3xl font-bold text-gray-900">
            {stats.totalProperties}
          </p>
          <p className="text-sm text-green-600 mt-2">
            {stats.activeProperties} active
          </p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <p className="text-sm text-gray-500 mb-1">Pending Approval</p>
          <p className="text-3xl font-bold text-yellow-600">
            {stats.pendingApproval}
          </p>
          <p className="text-sm text-gray-500 mt-2">Awaiting admin review</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <p className="text-sm text-gray-500 mb-1">Booking Requests</p>
          <p className="text-3xl font-bold text-blue-600">
            {stats.pendingBookings}
          </p>
          <p className="text-sm text-gray-500 mt-2">
            {stats.confirmedBookings} confirmed
          </p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <p className="text-sm text-gray-500 mb-1">Total Bookings</p>
          <p className="text-3xl font-bold text-green-600">
            {stats.totalBookings}
          </p>
          <p className="text-sm text-gray-500 mt-2">All time bookings</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Recent Properties */}
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-900">
              Recent Properties
            </h2>
            <Link
              to="/owner/properties"
              className="text-sm text-blue-600 hover:text-blue-700"
            >
              View all
            </Link>
          </div>
          {ownerProperties.length === 0 ? (
            <p className="text-gray-500 text-sm">No properties yet</p>
          ) : (
            <div className="space-y-3">
              {ownerProperties.slice(0, 3).map((property: Property) => (
                <div
                  key={property.id}
                  className="flex items-center justify-between py-2 border-b last:border-0"
                >
                  <div>
                    <p className="font-medium text-gray-900">
                      {property.title}
                    </p>
                    <p className="text-sm text-gray-500">
                      {property.location.city}, {property.location.state}
                    </p>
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
          )}
        </div>

        {/* Recent Booking Requests */}
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-900">
              Recent Booking Requests
            </h2>
            <Link
              to="/owner/bookings"
              className="text-sm text-blue-600 hover:text-blue-700"
            >
              View all
            </Link>
          </div>
          {ownerBookings.length === 0 ? (
            <p className="text-gray-500 text-sm">No booking requests yet</p>
          ) : (
            <div className="space-y-3">
              {ownerBookings.slice(0, 3).map((booking: Booking) => {
                const property = ownerProperties.find(
                  (p: Property) => p.id === booking.propertyId,
                );
                return (
                  <div
                    key={booking.id}
                    className="flex items-center justify-between py-2 border-b last:border-0"
                  >
                    <div>
                      <p className="font-medium text-gray-900">
                        {property?.title || "Property"}
                      </p>
                      <p className="text-sm text-gray-500">
                        {booking.checkIn} - {booking.checkOut}
                      </p>
                    </div>
                    <span
                      className={`text-xs px-2 py-1 rounded-full ${
                        booking.status === "confirmed"
                          ? "bg-green-100 text-green-800"
                          : booking.status === "pending"
                            ? "bg-yellow-100 text-yellow-800"
                            : booking.status === "cancelled"
                              ? "bg-gray-100 text-gray-800"
                              : "bg-red-100 text-red-800"
                      }`}
                    >
                      {booking.status}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
