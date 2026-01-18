import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { usePropertyStore } from "../../stores";
import { userService } from "../../services";
import type { Property, PropertyStatus, AuthUser } from "../../types";

export function AdminProperties() {
  const {
    properties,
    fetchProperties,
    updatePropertyStatus,
    togglePropertyActive,
    isLoading,
  } = usePropertyStore();
  const [filter, setFilter] = useState<"all" | PropertyStatus>("all");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [owners, setOwners] = useState<Record<string, AuthUser>>({});
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 6;

  useEffect(() => {
    fetchProperties();
  }, [fetchProperties]);

  useEffect(() => {
    const fetchOwners = async () => {
      const ownerIds = [...new Set(properties.map((p) => p.ownerId))];
      const ownerData: Record<string, AuthUser> = {};
      for (const id of ownerIds) {
        if (!owners[id]) {
          try {
            const owner = await userService.getById(id);
            ownerData[id] = owner;
          } catch {
            // Skip if owner not found
          }
        }
      }
      if (Object.keys(ownerData).length > 0) {
        setOwners((prev) => ({ ...prev, ...ownerData }));
      }
    };
    if (properties.length > 0) {
      fetchOwners();
    }
  }, [properties, owners]);

  const handleStatusUpdate = async (
    id: string,
    status: "approved" | "rejected",
  ) => {
    setUpdatingId(id);
    await updatePropertyStatus(id, status);
    setUpdatingId(null);
  };

  const handleToggleActive = async (id: string, currentActive: boolean) => {
    setUpdatingId(id);
    await togglePropertyActive(id, !currentActive);
    setUpdatingId(null);
  };

  const filteredProperties =
    filter === "all"
      ? properties
      : properties.filter((p: Property) => p.status === filter);

  // Pagination logic
  const totalPages = Math.ceil(filteredProperties.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedProperties = filteredProperties.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE,
  );

  // Reset to page 1 when filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [filter]);

  const getStatusBadge = (status: PropertyStatus) => {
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

  if (isLoading && properties.length === 0) {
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
          <h1 className="text-3xl font-bold text-gray-900">
            Manage Properties
          </h1>
          <p className="text-gray-600 mt-1">
            Review and approve property listings
          </p>
        </div>
        <Link
          to="/admin/dashboard"
          className="text-blue-600 hover:text-blue-700"
        >
          Back to Dashboard
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {(["all", "pending", "approved", "rejected"] as const).map((status) => (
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
                ? properties.length
                : properties.filter((p: Property) => p.status === status)
                    .length}
            </span>
          </button>
        ))}
      </div>

      {/* Properties List */}
      {filteredProperties.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border">
          <p className="text-gray-500">No properties found</p>
        </div>
      ) : (
        <div className="space-y-4">
          {paginatedProperties.map((property: Property) => {
            const owner = owners[property.ownerId];

            return (
              <div
                key={property.id}
                className="bg-white rounded-lg border shadow-sm overflow-hidden"
              >
                <div className="flex flex-col md:flex-row">
                  {/* Property Image */}
                  <div className="md:w-48 h-40 md:h-auto flex-shrink-0">
                    <img
                      src={
                        property.images[0] ||
                        "https://via.placeholder.com/200x150"
                      }
                      alt={property.title}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Property Info */}
                  <div className="flex-1 p-6">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <Link
                          to={`/properties/${property.id}`}
                          className="text-lg font-semibold text-gray-900 hover:text-blue-600"
                        >
                          {property.title}
                        </Link>
                        <p className="text-sm text-gray-500">
                          {property.location.city}, {property.location.state}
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

                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm mb-4">
                      <div>
                        <p className="text-gray-500">Type</p>
                        <p className="font-medium capitalize">
                          {property.type}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-500">Bedrooms</p>
                        <p className="font-medium">{property.bedrooms}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Bathrooms</p>
                        <p className="font-medium">{property.bathrooms}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Capacity</p>
                        <p className="font-medium">
                          {property.capacity} guests
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-500">Price</p>
                        <p className="font-medium text-green-600">
                          ${property.pricePerNight}/night
                        </p>
                      </div>
                    </div>

                    {/* Owner Info */}
                    {owner && (
                      <div className="flex items-center gap-3 pt-4 border-t">
                        <img
                          src={owner.avatar || "https://via.placeholder.com/32"}
                          alt={owner.name}
                          className="w-8 h-8 rounded-full"
                        />
                        <div>
                          <p className="text-sm font-medium">{owner.name}</p>
                          <p className="text-xs text-gray-500">{owner.email}</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  {property.status === "pending" && (
                    <div className="flex md:flex-col gap-2 p-6 border-t md:border-t-0 md:border-l bg-gray-50">
                      <button
                        onClick={() =>
                          handleStatusUpdate(property.id, "approved")
                        }
                        disabled={updatingId === property.id}
                        className="flex-1 md:flex-none px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 text-sm"
                      >
                        {updatingId === property.id ? "..." : "Approve"}
                      </button>
                      <button
                        onClick={() =>
                          handleStatusUpdate(property.id, "rejected")
                        }
                        disabled={updatingId === property.id}
                        className="flex-1 md:flex-none px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 text-sm"
                      >
                        {updatingId === property.id ? "..." : "Reject"}
                      </button>
                    </div>
                  )}
                  {property.status === "approved" && (
                    <div className="flex md:flex-col gap-2 p-6 border-t md:border-t-0 md:border-l bg-gray-50">
                      <button
                        onClick={() =>
                          handleToggleActive(property.id, property.isActive)
                        }
                        disabled={updatingId === property.id}
                        className={`flex-1 md:flex-none px-4 py-2 rounded-lg transition-colors disabled:opacity-50 text-sm ${
                          property.isActive
                            ? "bg-orange-600 text-white hover:bg-orange-700"
                            : "bg-green-600 text-white hover:bg-green-700"
                        }`}
                      >
                        {updatingId === property.id
                          ? "..."
                          : property.isActive
                            ? "Deactivate"
                            : "Activate"}
                      </button>
                    </div>
                  )}
                </div>

                <div className="px-6 py-3 bg-gray-50 border-t text-xs text-gray-400">
                  Created on {new Date(property.createdAt).toLocaleDateString()}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-8 bg-white rounded-lg border p-4">
          <p className="text-sm text-gray-600">
            Showing {startIndex + 1}-
            {Math.min(startIndex + ITEMS_PER_PAGE, filteredProperties.length)}{" "}
            of {filteredProperties.length} properties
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
