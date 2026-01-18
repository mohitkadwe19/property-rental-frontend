import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuthStore, usePropertyStore } from "../../stores";
import type { Property } from "../../types";

export function OwnerProperties() {
  const { user } = useAuthStore();
  const { ownerProperties, fetchOwnerProperties, deleteProperty, isLoading } =
    usePropertyStore();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [filter, setFilter] = useState<
    "all" | "approved" | "pending" | "rejected"
  >("all");

  useEffect(() => {
    if (user?.id) {
      fetchOwnerProperties(user.id);
    }
  }, [user?.id, fetchOwnerProperties]);

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this property?")) {
      setDeletingId(id);
      await deleteProperty(id);
      setDeletingId(null);
    }
  };

  const filteredProperties =
    filter === "all"
      ? ownerProperties
      : ownerProperties.filter((p: Property) => p.status === filter);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return "bg-green-100 text-green-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "rejected":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  if (isLoading && ownerProperties.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-48 bg-gray-200 rounded-lg"></div>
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
          <h1 className="text-3xl font-bold text-gray-900">My Properties</h1>
          <p className="text-gray-600 mt-1">Manage your property listings</p>
        </div>
        <Link
          to="/owner/properties/new"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          + Add Property
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-6">
        {(["all", "approved", "pending", "rejected"] as const).map((status) => (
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
            {status !== "all" && (
              <span className="ml-2 bg-white/20 px-2 py-0.5 rounded-full text-xs">
                {
                  ownerProperties.filter((p: Property) => p.status === status)
                    .length
                }
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Properties List */}
      {filteredProperties.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border">
          <p className="text-gray-500 mb-4">No properties found</p>
          <Link
            to="/owner/properties/new"
            className="text-blue-600 hover:text-blue-700"
          >
            Add your first property
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredProperties.map((property: Property) => (
            <div
              key={property.id}
              className="bg-white rounded-lg border shadow-sm overflow-hidden"
            >
              <div className="flex flex-col md:flex-row">
                {/* Image */}
                <div className="md:w-64 h-48 md:h-auto flex-shrink-0">
                  <img
                    src={
                      property.images[0] ||
                      "https://via.placeholder.com/300x200"
                    }
                    alt={property.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Content */}
                <div className="flex-1 p-6">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900">
                        {property.title}
                      </h3>
                      <p className="text-gray-500 text-sm">
                        {property.location.address}, {property.location.city},{" "}
                        {property.location.state}
                      </p>
                    </div>
                    <span
                      className={`text-xs px-3 py-1 rounded-full font-medium ${getStatusBadge(
                        property.status,
                      )}`}
                    >
                      {property.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-4">
                    <span>{property.type}</span>
                    <span>{property.bedrooms} bedrooms</span>
                    <span>{property.bathrooms} bathrooms</span>
                    <span>Up to {property.capacity} guests</span>
                    <span className="font-semibold text-gray-900">
                      ${property.pricePerNight}/night
                    </span>
                  </div>

                  <p className="text-gray-600 text-sm line-clamp-2 mb-4">
                    {property.description}
                  </p>

                  <div className="flex gap-3">
                    <Link
                      to={`/owner/properties/${property.id}/edit`}
                      className="px-4 py-2 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                    >
                      Edit
                    </Link>
                    <Link
                      to={`/properties/${property.id}`}
                      className="px-4 py-2 text-sm bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors"
                    >
                      View
                    </Link>
                    <button
                      onClick={() => handleDelete(property.id)}
                      disabled={deletingId === property.id}
                      className="px-4 py-2 text-sm bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors disabled:opacity-50"
                    >
                      {deletingId === property.id ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
