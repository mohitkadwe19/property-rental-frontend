import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { usePropertyStore, useBookingStore } from "../stores";
import type { Property, PropertyType, Amenity } from "../types";

const propertyTypes: PropertyType[] = [
  "house",
  "apartment",
  "cabin",
  "villa",
  "cottage",
  "condo",
];

const amenitiesList: { value: Amenity; label: string }[] = [
  { value: "wifi", label: "WiFi" },
  { value: "parking", label: "Parking" },
  { value: "pool", label: "Pool" },
  { value: "kitchen", label: "Kitchen" },
  { value: "ac", label: "AC" },
  { value: "heating", label: "Heating" },
  { value: "washer", label: "Washer" },
  { value: "dryer", label: "Dryer" },
  { value: "tv", label: "TV" },
  { value: "gym", label: "Gym" },
  { value: "hot_tub", label: "Hot Tub" },
];

const ITEMS_PER_PAGE = 6;

export function HomePage() {
  const { properties, fetchApprovedProperties, isLoading } = usePropertyStore();
  const { checkDateConflict } = useBookingStore();
  const [showFilters, setShowFilters] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [availabilityChecked, setAvailabilityChecked] = useState<
    Record<string, boolean>
  >({});
  const [checkingAvailability, setCheckingAvailability] = useState(false);
  const [filters, setFilters] = useState({
    city: "",
    type: "" as PropertyType | "",
    minPrice: "",
    maxPrice: "",
    capacity: "",
    checkIn: "",
    checkOut: "",
    amenities: [] as Amenity[],
  });

  useEffect(() => {
    fetchApprovedProperties();
  }, [fetchApprovedProperties]);

  // Check availability when dates change
  useEffect(() => {
    const checkAvailability = async () => {
      if (filters.checkIn && filters.checkOut && properties.length > 0) {
        setCheckingAvailability(true);
        const availability: Record<string, boolean> = {};
        for (const property of properties) {
          const hasConflict = await checkDateConflict(
            property.id,
            filters.checkIn,
            filters.checkOut,
          );
          availability[property.id] = !hasConflict;
        }
        setAvailabilityChecked(availability);
        setCheckingAvailability(false);
      } else {
        setAvailabilityChecked({});
      }
    };
    checkAvailability();
  }, [filters.checkIn, filters.checkOut, properties, checkDateConflict]);

  const filteredProperties = properties.filter((property: Property) => {
    if (
      filters.city &&
      !property.location.city.toLowerCase().includes(filters.city.toLowerCase())
    ) {
      return false;
    }
    if (filters.type && property.type !== filters.type) {
      return false;
    }
    if (filters.minPrice && property.pricePerNight < Number(filters.minPrice)) {
      return false;
    }
    if (filters.maxPrice && property.pricePerNight > Number(filters.maxPrice)) {
      return false;
    }
    if (filters.capacity && property.capacity < Number(filters.capacity)) {
      return false;
    }
    // Filter by amenities
    if (filters.amenities.length > 0) {
      const hasAllAmenities = filters.amenities.every((amenity) =>
        property.amenities.includes(amenity),
      );
      if (!hasAllAmenities) return false;
    }
    // Filter by date availability
    if (filters.checkIn && filters.checkOut) {
      if (availabilityChecked[property.id] === false) {
        return false;
      }
    }
    return true;
  });

  // Pagination
  const totalPages = Math.ceil(filteredProperties.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedProperties = filteredProperties.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE,
  );

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [filters]);

  const clearFilters = () => {
    setFilters({
      city: "",
      type: "",
      minPrice: "",
      maxPrice: "",
      capacity: "",
      checkIn: "",
      checkOut: "",
      amenities: [],
    });
    setAvailabilityChecked({});
  };

  const toggleAmenity = (amenity: Amenity) => {
    setFilters((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  const hasActiveFilters =
    filters.city ||
    filters.type ||
    filters.minPrice ||
    filters.maxPrice ||
    filters.capacity ||
    filters.checkIn ||
    filters.checkOut ||
    filters.amenities.length > 0;

  const activeFilterCount = [
    filters.city,
    filters.type,
    filters.minPrice,
    filters.maxPrice,
    filters.capacity,
    filters.checkIn && filters.checkOut ? "dates" : "",
    ...filters.amenities,
  ].filter(Boolean).length;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Find Your Perfect Rental
          </h1>
          <p className="text-xl text-blue-100 mb-8">
            Discover amazing properties for your next getaway
          </p>

          {/* Search Bar */}
          <div className="bg-white rounded-lg p-4 shadow-lg max-w-5xl">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <div className="md:col-span-1">
                <label className="block text-xs text-gray-500 mb-1">
                  Location
                </label>
                <input
                  type="text"
                  value={filters.city}
                  onChange={(e) =>
                    setFilters((prev) => ({ ...prev, city: e.target.value }))
                  }
                  placeholder="Search by city..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">
                  Check-in
                </label>
                <input
                  type="date"
                  value={filters.checkIn}
                  onChange={(e) =>
                    setFilters((prev) => ({ ...prev, checkIn: e.target.value }))
                  }
                  min={new Date().toISOString().split("T")[0]}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">
                  Check-out
                </label>
                <input
                  type="date"
                  value={filters.checkOut}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      checkOut: e.target.value,
                    }))
                  }
                  min={
                    filters.checkIn || new Date().toISOString().split("T")[0]
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">
                  Guests
                </label>
                <input
                  type="number"
                  value={filters.capacity}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      capacity: e.target.value,
                    }))
                  }
                  placeholder="Guests"
                  min="1"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="flex items-end">
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
                >
                  <span>More Filters</span>
                  {activeFilterCount > 0 && (
                    <span className="bg-blue-600 text-white text-xs px-2 py-0.5 rounded-full">
                      {activeFilterCount}
                    </span>
                  )}
                </button>
              </div>
            </div>

            {/* Extended Filters */}
            {showFilters && (
              <div className="mt-4 pt-4 border-t space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">
                      Property Type
                    </label>
                    <select
                      value={filters.type}
                      onChange={(e) =>
                        setFilters((prev) => ({
                          ...prev,
                          type: e.target.value as PropertyType | "",
                        }))
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">All types</option>
                      {propertyTypes.map((type) => (
                        <option key={type} value={type}>
                          {type.charAt(0).toUpperCase() + type.slice(1)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">
                      Min Price
                    </label>
                    <input
                      type="number"
                      value={filters.minPrice}
                      onChange={(e) =>
                        setFilters((prev) => ({
                          ...prev,
                          minPrice: e.target.value,
                        }))
                      }
                      placeholder="$0"
                      min="0"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">
                      Max Price
                    </label>
                    <input
                      type="number"
                      value={filters.maxPrice}
                      onChange={(e) =>
                        setFilters((prev) => ({
                          ...prev,
                          maxPrice: e.target.value,
                        }))
                      }
                      placeholder="$1000"
                      min="0"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div className="flex items-end">
                    <button
                      onClick={clearFilters}
                      className="w-full px-4 py-2 text-sm text-gray-600 hover:text-gray-900 transition-colors"
                    >
                      Clear all filters
                    </button>
                  </div>
                </div>

                {/* Amenities Filter */}
                <div>
                  <label className="block text-xs text-gray-500 mb-2">
                    Amenities
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {amenitiesList.map(({ value, label }) => (
                      <button
                        key={value}
                        onClick={() => toggleAmenity(value)}
                        className={`px-3 py-1.5 text-sm rounded-full border transition-colors ${
                          filters.amenities.includes(value)
                            ? "bg-blue-600 text-white border-blue-600"
                            : "bg-white text-gray-700 border-gray-300 hover:border-blue-500"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Properties Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-bold text-gray-900">
            {checkingAvailability
              ? "Checking availability..."
              : hasActiveFilters
                ? `${filteredProperties.length} properties found`
                : "Available Properties"}
          </h2>
        </div>

        {isLoading || checkingAvailability ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-gray-200 h-48 rounded-t-lg"></div>
                <div className="bg-white p-4 rounded-b-lg border border-t-0">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredProperties.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 mb-4">No properties found</p>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="text-blue-600 hover:text-blue-700"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {paginatedProperties.map((property: Property) => (
                <Link
                  key={property.id}
                  to={`/properties/${property.id}`}
                  className="bg-white rounded-lg shadow-sm border overflow-hidden hover:shadow-md transition-shadow group"
                >
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={
                        property.images[0] ||
                        "https://via.placeholder.com/400x300"
                      }
                      alt={property.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-3 right-3 bg-white px-2 py-1 rounded-lg text-sm font-semibold">
                      ${property.pricePerNight}/night
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                          {property.title}
                        </h3>
                        <p className="text-sm text-gray-500">
                          {property.location.city}, {property.location.state}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                      <span>{property.bedrooms} bed</span>
                      <span>{property.bathrooms} bath</span>
                      <span>{property.capacity} guests</span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {property.amenities.slice(0, 4).map((amenity) => {
                        const amenityLabel =
                          amenitiesList.find((a) => a.value === amenity)
                            ?.label || amenity;
                        return (
                          <span
                            key={amenity}
                            className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded"
                          >
                            {amenityLabel}
                          </span>
                        );
                      })}
                      {property.amenities.length > 4 && (
                        <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                          +{property.amenities.length - 4}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-2 mt-8">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="px-4 py-2 border rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <div className="flex gap-1">
                  {[...Array(totalPages)].map((_, i) => (
                    <button
                      key={i + 1}
                      onClick={() => setCurrentPage(i + 1)}
                      className={`w-10 h-10 rounded-lg ${
                        currentPage === i + 1
                          ? "bg-blue-600 text-white"
                          : "border text-gray-700 hover:bg-gray-50"
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 border rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
