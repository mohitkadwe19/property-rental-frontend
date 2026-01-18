import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { usePropertyStore } from "../../stores";
import type { PropertyForm, PropertyType, Amenity } from "../../types";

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
  { value: "ac", label: "Air Conditioning" },
  { value: "heating", label: "Heating" },
  { value: "washer", label: "Washer" },
  { value: "dryer", label: "Dryer" },
  { value: "tv", label: "TV" },
  { value: "gym", label: "Gym" },
  { value: "fireplace", label: "Fireplace" },
  { value: "hot_tub", label: "Hot Tub" },
  { value: "bbq", label: "BBQ" },
  { value: "garden", label: "Garden" },
];

export function EditProperty() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    currentProperty,
    fetchPropertyById,
    updateProperty,
    isLoading,
    error,
    clearCurrentProperty,
  } = usePropertyStore();

  const [formData, setFormData] = useState<PropertyForm | null>(null);
  const [imageUrl, setImageUrl] = useState("");
  const [validationError, setValidationError] = useState("");
  const [blockedDates, setBlockedDates] = useState<string[]>([]);
  const [newBlockedDate, setNewBlockedDate] = useState("");

  useEffect(() => {
    if (id) {
      fetchPropertyById(id);
    }
    return () => clearCurrentProperty();
  }, [id, fetchPropertyById, clearCurrentProperty]);

  useEffect(() => {
    if (currentProperty) {
      setFormData({
        title: currentProperty.title,
        description: currentProperty.description,
        location: currentProperty.location,
        type: currentProperty.type,
        capacity: currentProperty.capacity,
        bedrooms: currentProperty.bedrooms,
        bathrooms: currentProperty.bathrooms,
        amenities: currentProperty.amenities,
        pricePerNight: currentProperty.pricePerNight,
        images: currentProperty.images,
      });
      setBlockedDates(currentProperty.blockedDates || []);
    }
  }, [currentProperty]);

  if (!formData) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
          <div className="space-y-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = e.target;
    if (name.startsWith("location.")) {
      const locationField = name.split(".")[1];
      setFormData((prev) =>
        prev
          ? {
              ...prev,
              location: { ...prev.location, [locationField]: value },
            }
          : prev,
      );
    } else if (
      ["capacity", "bedrooms", "bathrooms", "pricePerNight"].includes(name)
    ) {
      setFormData((prev) => (prev ? { ...prev, [name]: Number(value) } : prev));
    } else {
      setFormData((prev) => (prev ? { ...prev, [name]: value } : prev));
    }
  };

  const handleAmenityToggle = (amenity: Amenity) => {
    setFormData((prev) =>
      prev
        ? {
            ...prev,
            amenities: prev.amenities.includes(amenity)
              ? prev.amenities.filter((a) => a !== amenity)
              : [...prev.amenities, amenity],
          }
        : prev,
    );
  };

  const handleAddImage = () => {
    if (imageUrl.trim() && formData) {
      setFormData((prev) =>
        prev ? { ...prev, images: [...prev.images, imageUrl.trim()] } : prev,
      );
      setImageUrl("");
    }
  };

  const handleRemoveImage = (index: number) => {
    setFormData((prev) =>
      prev
        ? { ...prev, images: prev.images.filter((_, i) => i !== index) }
        : prev,
    );
  };

  const handleAddBlockedDate = () => {
    if (newBlockedDate && !blockedDates.includes(newBlockedDate)) {
      setBlockedDates((prev) => [...prev, newBlockedDate].sort());
      setNewBlockedDate("");
    }
  };

  const handleRemoveBlockedDate = (date: string) => {
    setBlockedDates((prev) => prev.filter((d) => d !== date));
  };

  const validateForm = (): boolean => {
    if (!formData) return false;
    if (!formData.title.trim()) {
      setValidationError("Title is required");
      return false;
    }
    if (!formData.description.trim()) {
      setValidationError("Description is required");
      return false;
    }
    if (!formData.location.address.trim()) {
      setValidationError("Address is required");
      return false;
    }
    if (!formData.location.city.trim()) {
      setValidationError("City is required");
      return false;
    }
    if (!formData.location.state.trim()) {
      setValidationError("State is required");
      return false;
    }
    if (formData.pricePerNight < 1) {
      setValidationError("Price must be at least $1");
      return false;
    }
    if (formData.capacity < 1) {
      setValidationError("Capacity must be at least 1");
      return false;
    }
    if (formData.images.length === 0) {
      setValidationError("At least one image is required");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError("");

    if (!validateForm() || !id || !formData) return;

    const success = await updateProperty(id, { ...formData, blockedDates });
    if (success) {
      navigate("/owner/properties");
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Edit Property</h1>
        <p className="text-gray-600 mt-1">Update your property listing</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {(error || validationError) && (
          <div className="bg-red-50 text-red-600 p-4 rounded-lg">
            {error || validationError}
          </div>
        )}

        {/* Basic Information */}
        <div className="bg-white p-6 rounded-lg border shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Basic Information
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Property Title *
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description *
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Property Type *
              </label>
              <select
                name="type"
                value={formData.type}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {propertyTypes.map((type) => (
                  <option key={type} value={type}>
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Location */}
        <div className="bg-white p-6 rounded-lg border shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Location</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Street Address *
              </label>
              <input
                type="text"
                name="location.address"
                value={formData.location.address}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                City *
              </label>
              <input
                type="text"
                name="location.city"
                value={formData.location.city}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                State *
              </label>
              <input
                type="text"
                name="location.state"
                value={formData.location.state}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Country
              </label>
              <input
                type="text"
                name="location.country"
                value={formData.location.country}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                ZIP Code
              </label>
              <input
                type="text"
                name="location.zipCode"
                value={formData.location.zipCode}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Property Details */}
        <div className="bg-white p-6 rounded-lg border shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Property Details
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Max Guests *
              </label>
              <input
                type="number"
                name="capacity"
                value={formData.capacity}
                onChange={handleChange}
                min="1"
                max="20"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Bedrooms
              </label>
              <input
                type="number"
                name="bedrooms"
                value={formData.bedrooms}
                onChange={handleChange}
                min="0"
                max="20"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Bathrooms
              </label>
              <input
                type="number"
                name="bathrooms"
                value={formData.bathrooms}
                onChange={handleChange}
                min="1"
                max="20"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Price/Night ($) *
              </label>
              <input
                type="number"
                name="pricePerNight"
                value={formData.pricePerNight}
                onChange={handleChange}
                min="1"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Amenities */}
        <div className="bg-white p-6 rounded-lg border shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Amenities
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {amenitiesList.map(({ value, label }) => (
              <label
                key={value}
                className={`flex items-center gap-2 p-3 border rounded-lg cursor-pointer transition-colors ${
                  formData.amenities.includes(value)
                    ? "bg-blue-50 border-blue-500"
                    : "hover:bg-gray-50"
                }`}
              >
                <input
                  type="checkbox"
                  checked={formData.amenities.includes(value)}
                  onChange={() => handleAmenityToggle(value)}
                  className="rounded text-blue-600"
                />
                <span className="text-sm">{label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Images */}
        <div className="bg-white p-6 rounded-lg border shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Property Images *
          </h2>
          <div className="flex gap-2 mb-4">
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="Enter image URL"
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="button"
              onClick={handleAddImage}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Add
            </button>
          </div>
          {formData.images.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {formData.images.map((url, index) => (
                <div key={index} className="relative group">
                  <img
                    src={url}
                    alt={`Property ${index + 1}`}
                    className="w-full h-32 object-cover rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(index)}
                    className="absolute top-2 right-2 bg-red-500 text-white w-6 h-6 rounded-full text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    X
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Availability Management */}
        <div className="bg-white p-6 rounded-lg border shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Availability Management
          </h2>
          <p className="text-sm text-gray-600 mb-4">
            Block specific dates when your property is unavailable for booking.
          </p>
          <div className="flex gap-2 mb-4">
            <input
              type="date"
              value={newBlockedDate}
              onChange={(e) => setNewBlockedDate(e.target.value)}
              min={new Date().toISOString().split("T")[0]}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="button"
              onClick={handleAddBlockedDate}
              className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors"
            >
              Block Date
            </button>
          </div>
          {blockedDates.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-medium text-gray-700">
                Blocked Dates:
              </p>
              <div className="flex flex-wrap gap-2">
                {blockedDates.map((date) => (
                  <span
                    key={date}
                    className="inline-flex items-center gap-1 px-3 py-1 bg-red-50 text-red-700 rounded-full text-sm"
                  >
                    {new Date(date).toLocaleDateString()}
                    <button
                      type="button"
                      onClick={() => handleRemoveBlockedDate(date)}
                      className="ml-1 text-red-500 hover:text-red-700"
                    >
                      x
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Submit */}
        <div className="flex gap-4">
          <button
            type="button"
            onClick={() => navigate("/owner/properties")}
            className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
