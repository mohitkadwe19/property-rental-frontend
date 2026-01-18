import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { usePropertyStore, useBookingStore, useAuthStore } from "../../stores";
import type { Amenity } from "../../types";

const amenitiesMap: Record<Amenity, string> = {
  wifi: "WiFi",
  parking: "Free Parking",
  pool: "Swimming Pool",
  kitchen: "Full Kitchen",
  ac: "Air Conditioning",
  heating: "Heating",
  washer: "Washer",
  dryer: "Dryer",
  tv: "TV",
  gym: "Gym Access",
  doorman: "Doorman",
  fireplace: "Fireplace",
  hot_tub: "Hot Tub",
  bbq: "BBQ Grill",
  garden: "Garden",
  boat_dock: "Boat Dock",
};

export function PropertyDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuthStore();
  const {
    currentProperty,
    fetchPropertyById,
    isLoading: propertyLoading,
    clearCurrentProperty,
  } = usePropertyStore();
  const {
    createBooking,
    checkDateConflict,
    isLoading: bookingLoading,
    error: bookingError,
  } = useBookingStore();

  const [selectedImage, setSelectedImage] = useState(0);
  const [bookingData, setBookingData] = useState({
    checkIn: "",
    checkOut: "",
    guests: 1,
  });
  const [dateError, setDateError] = useState("");
  const [bookingSuccess, setBookingSuccess] = useState(false);

  useEffect(() => {
    if (id) {
      fetchPropertyById(id);
    }
    return () => clearCurrentProperty();
  }, [id, fetchPropertyById, clearCurrentProperty]);

  const calculateNights = () => {
    if (!bookingData.checkIn || !bookingData.checkOut) return 0;
    const checkIn = new Date(bookingData.checkIn);
    const checkOut = new Date(bookingData.checkOut);
    const nights = Math.ceil(
      (checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24),
    );
    return nights > 0 ? nights : 0;
  };

  const totalPrice = currentProperty
    ? calculateNights() * currentProperty.pricePerNight
    : 0;

  const handleBookingChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setBookingData((prev) => ({ ...prev, [name]: value }));
    setDateError("");
    setBookingSuccess(false);
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setDateError("");

    if (!isAuthenticated) {
      navigate("/login", { state: { from: `/properties/${id}` } });
      return;
    }

    if (user?.role !== "customer") {
      setDateError("Only customers can make bookings");
      return;
    }

    if (!bookingData.checkIn || !bookingData.checkOut) {
      setDateError("Please select check-in and check-out dates");
      return;
    }

    const checkIn = new Date(bookingData.checkIn);
    const checkOut = new Date(bookingData.checkOut);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (checkIn < today) {
      setDateError("Check-in date cannot be in the past");
      return;
    }

    if (checkOut <= checkIn) {
      setDateError("Check-out must be after check-in");
      return;
    }

    if (!currentProperty || !user) return;

    // Check for date conflicts
    const hasConflict = await checkDateConflict(
      currentProperty.id,
      bookingData.checkIn,
      bookingData.checkOut,
    );

    if (hasConflict) {
      setDateError("Property is not available for selected dates");
      return;
    }

    const success = await createBooking(
      user.id,
      {
        propertyId: currentProperty.id,
        checkIn: bookingData.checkIn,
        checkOut: bookingData.checkOut,
        guests: bookingData.guests,
      },
      currentProperty.pricePerNight,
    );

    if (success) {
      setBookingSuccess(true);
      setBookingData({ checkIn: "", checkOut: "", guests: 1 });
    }
  };

  if (propertyLoading || !currentProperty) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse">
          <div className="h-96 bg-gray-200 rounded-lg mb-8"></div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              <div className="h-8 bg-gray-200 rounded w-3/4"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              <div className="h-32 bg-gray-200 rounded"></div>
            </div>
            <div className="h-64 bg-gray-200 rounded-lg"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Image Gallery */}
      <div className="mb-8">
        <div className="relative h-96 rounded-lg overflow-hidden mb-4">
          <img
            src={
              currentProperty.images[selectedImage] ||
              "https://via.placeholder.com/800x600"
            }
            alt={currentProperty.title}
            className="w-full h-full object-cover"
          />
        </div>
        {currentProperty.images.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-2">
            {currentProperty.images.map((image, index) => (
              <button
                key={index}
                onClick={() => setSelectedImage(index)}
                className={`flex-shrink-0 w-24 h-16 rounded-lg overflow-hidden border-2 transition-colors ${
                  selectedImage === index
                    ? "border-blue-600"
                    : "border-transparent"
                }`}
              >
                <img
                  src={image}
                  alt={`${currentProperty.title} ${index + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Property Details */}
        <div className="lg:col-span-2">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {currentProperty.title}
              </h1>
              <p className="text-gray-600">
                {currentProperty.location.address},{" "}
                {currentProperty.location.city},{" "}
                {currentProperty.location.state}
              </p>
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold text-gray-900">
                ${currentProperty.pricePerNight}
              </p>
              <p className="text-gray-500">per night</p>
            </div>
          </div>

          {/* Property Info */}
          <div className="flex flex-wrap gap-6 py-4 border-y mb-6">
            <div>
              <p className="text-gray-500 text-sm">Type</p>
              <p className="font-medium capitalize">{currentProperty.type}</p>
            </div>
            <div>
              <p className="text-gray-500 text-sm">Bedrooms</p>
              <p className="font-medium">{currentProperty.bedrooms}</p>
            </div>
            <div>
              <p className="text-gray-500 text-sm">Bathrooms</p>
              <p className="font-medium">{currentProperty.bathrooms}</p>
            </div>
            <div>
              <p className="text-gray-500 text-sm">Max Guests</p>
              <p className="font-medium">{currentProperty.capacity}</p>
            </div>
          </div>

          {/* Description */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-3">
              About this property
            </h2>
            <p className="text-gray-600 whitespace-pre-line">
              {currentProperty.description}
            </p>
          </div>

          {/* Amenities */}
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Amenities
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {currentProperty.amenities.map((amenity) => (
                <div
                  key={amenity}
                  className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg"
                >
                  <span className="text-gray-700">
                    {amenitiesMap[amenity] || amenity}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Booking Card */}
        <div className="lg:col-span-1">
          <div className="bg-white border rounded-lg shadow-sm p-6 sticky top-24">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Book this property
            </h3>

            {bookingSuccess && (
              <div className="bg-green-50 text-green-700 p-4 rounded-lg mb-4">
                Booking request submitted! The owner will review your request.
                <button
                  onClick={() => navigate("/my-bookings")}
                  className="block mt-2 text-sm underline"
                >
                  View my bookings
                </button>
              </div>
            )}

            {(dateError || bookingError) && (
              <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-4 text-sm">
                {dateError || bookingError}
              </div>
            )}

            <form onSubmit={handleBookingSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Check-in
                </label>
                <input
                  type="date"
                  name="checkIn"
                  value={bookingData.checkIn}
                  onChange={handleBookingChange}
                  min={new Date().toISOString().split("T")[0]}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Check-out
                </label>
                <input
                  type="date"
                  name="checkOut"
                  value={bookingData.checkOut}
                  onChange={handleBookingChange}
                  min={
                    bookingData.checkIn ||
                    new Date().toISOString().split("T")[0]
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Guests
                </label>
                <input
                  type="number"
                  name="guests"
                  value={bookingData.guests}
                  onChange={handleBookingChange}
                  min="1"
                  max={currentProperty.capacity}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {calculateNights() > 0 && (
                <div className="border-t pt-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>
                      ${currentProperty.pricePerNight} x {calculateNights()}{" "}
                      nights
                    </span>
                    <span>${totalPrice}</span>
                  </div>
                  <div className="flex justify-between font-semibold text-lg">
                    <span>Total</span>
                    <span>${totalPrice}</span>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={bookingLoading || bookingSuccess}
                className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
              >
                {bookingLoading
                  ? "Submitting..."
                  : isAuthenticated
                    ? "Request to Book"
                    : "Login to Book"}
              </button>
            </form>

            {!isAuthenticated && (
              <p className="text-sm text-gray-500 text-center mt-4">
                You need to be logged in to make a booking
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
