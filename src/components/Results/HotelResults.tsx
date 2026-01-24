import React from "react";
import { useHotelStore } from "../../store/hotelStore";
import { useFlightStore } from "../../store/flightStore";
import {
  Star,
  MapPin,
  Wifi,
  Car,
  Coffee,
  Dumbbell,
  Thermometer,
  Tv,
  Wind,
  ChevronRight,
  Plane,
  Building2,
  Calendar,
} from "lucide-react";
import { HotelData } from "../../types/hotel";

// Define interfaces that match your actual store data structure
interface StoreHotelOffer {
  id: string;
  checkInDate: string;
  checkOutDate: string;
  room: {
    type: string;
    typeEstimated: {
      category: string;
      beds: number;
      bedType: string;
    };
  };
  price: {
    currency: string;
    base: string;
    total: string;
    variations?: {
      average: {
        base: string;
        total: string;
      };
      changes: Array<{
        startDate: string;
        endDate: string;
        base: string;
        total: string;
      }>;
    };
  };
  policies: {
    paymentType: string;
    cancellation: {
      description?: {
        text: string;
      };
      type: string;
    };
  };
}

interface StoreHotelResult {
  hotel: HotelData;
  offers: StoreHotelOffer[];
}

export const HotelResults: React.FC = () => {
  const { filteredHotels, hotels, isLoading, error, filters, setFilters } =
    useHotelStore();

  const { destinationCityCode, searchParams: flightSearchParams } =
    useFlightStore();

  const displayHotels = filteredHotels.length > 0 ? filteredHotels : hotels;

  const amenitiesIcons: Record<string, React.ReactNode> = {
    WIFI: <Wifi className="h-4 w-4" />,
    PARKING: <Car className="h-4 w-4" />,
    BREAKFAST: <Coffee className="h-4 w-4" />,
    GYM: <Dumbbell className="h-4 w-4" />,
    POOL: <Thermometer className="h-4 w-4" />,
    AC: <Wind className="h-4 w-4" />,
    TV: <Tv className="h-4 w-4" />,
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Searching for hotels...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
        <p className="text-red-600 font-medium">{error}</p>
      </div>
    );
  }

  if (displayHotels.length === 0 && hotels.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="max-w-md mx-auto">
          <Building2 className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            No hotels found
          </h3>
          <p className="text-gray-600 mb-6">
            Search for hotels at your destination to see available options.
          </p>

          {/* Flight destination info */}
          {destinationCityCode && (
            <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
              <div className="flex items-center gap-3">
                <Plane className="h-5 w-5 text-blue-600" />
                <div className="text-left">
                  <div className="font-medium text-gray-900">
                    Flying to {destinationCityCode}?
                  </div>
                  <div className="text-sm text-gray-600 mt-1">
                    Search for hotels at your flight destination
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with flight info */}
      {destinationCityCode && (
        <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-2xl border border-blue-200 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-blue-600 rounded-xl flex items-center justify-center">
                <Plane className="h-5 w-5 text-white" />
              </div>
              <div>
                <div className="font-semibold text-gray-900">
                  Hotels near your flight destination
                </div>
                <div className="text-sm text-gray-600 flex items-center gap-2">
                  <span>Destination: {destinationCityCode}</span>
                  {flightSearchParams.departureDate && (
                    <>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(
                          flightSearchParams.departureDate
                        ).toLocaleDateString()}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>
            <div className="text-sm font-medium text-blue-700">
              {displayHotels.length} hotels found
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-900">Filters</h3>
          <div className="text-sm text-gray-500">
            {filteredHotels.length} of {hotels.length} hotels
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {/* Price Range */}
          <div>
            <label className="block text-sm text-gray-600 mb-2">
              Price Range
            </label>
            <div className="flex items-center gap-2">
              <span className="text-sm">${filters.priceRange.min}</span>
              <input
                type="range"
                min="0"
                max="1000"
                step="50"
                value={filters.priceRange.max}
                onChange={(e) =>
                  setFilters({
                    ...filters,
                    priceRange: {
                      ...filters.priceRange,
                      max: parseInt(e.target.value),
                    },
                  })
                }
                className="flex-1"
              />
              <span className="text-sm">${filters.priceRange.max}</span>
            </div>
          </div>

          {/* Rating */}
          <div>
            <label className="block text-sm text-gray-600 mb-2">
              Minimum Rating
            </label>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((rating) => (
                <button
                  key={rating}
                  onClick={() =>
                    setFilters({
                      ...filters,
                      rating: filters.rating === rating ? null : rating,
                    })
                  }
                  className={`p-1 ${
                    filters.rating === rating
                      ? "text-yellow-500"
                      : "text-gray-300"
                  }`}
                >
                  <Star className="h-5 w-5 fill-current" />
                </button>
              ))}
            </div>
          </div>

          {/* Amenities */}
          <div>
            <label className="block text-sm text-gray-600 mb-2">
              Amenities
            </label>
            <div className="flex flex-wrap gap-2">
              {Object.entries(amenitiesIcons).map(([amenity, icon]) => (
                <button
                  key={amenity}
                  onClick={() => {
                    const newAmenities = filters.amenities.includes(amenity)
                      ? filters.amenities.filter((a: string) => a !== amenity)
                      : [...filters.amenities, amenity];
                    setFilters({ ...filters, amenities: newAmenities });
                  }}
                  className={`p-2 rounded-lg ${
                    filters.amenities.includes(amenity)
                      ? "bg-green-100 text-green-700"
                      : "bg-gray-100 text-gray-600"
                  }`}
                  title={amenity}
                >
                  {icon}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Hotel List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {displayHotels.map((hotel) => (
          <HotelCard
            key={hotel.hotel.hotelId}
            hotel={hotel as unknown as StoreHotelResult}
          />
        ))}
      </div>
    </div>
  );
};

const HotelCard: React.FC<{ hotel: StoreHotelResult }> = ({ hotel }) => {
  const mainOffer = hotel.offers?.[0];

  // Convert rating to number if it's a string
  const rating = hotel.hotel.rating
    ? typeof hotel.hotel.rating === "string"
      ? parseFloat(hotel.hotel.rating)
      : hotel.hotel.rating
    : undefined;

  return (
    <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow">
      {/* Hotel Image */}
      <div className="h-48 bg-gray-200 relative">
        {hotel.hotel.media?.[0]?.uri ? (
          <img
            src={hotel.hotel.media[0].uri}
            alt={hotel.hotel.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400">
            <Building2 className="h-12 w-12" />
          </div>
        )}

        {/* Rating Badge */}
        {rating && (
          <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-full flex items-center gap-1">
            <Star className="h-3 w-3 text-yellow-500 fill-current" />
            <span className="text-sm font-semibold">{rating.toFixed(1)}</span>
          </div>
        )}
      </div>

      {/* Hotel Info */}
      <div className="p-4">
        <h3 className="font-bold text-gray-900 text-lg mb-2">
          {hotel.hotel.name}
        </h3>

        <div className="flex items-center text-gray-600 text-sm mb-3">
          <MapPin className="h-4 w-4 mr-1" />
          <span className="truncate">
            {hotel.hotel.address?.lines?.[0] || "Address not available"}
          </span>
        </div>

        {/* Room Type */}
        {mainOffer?.room?.typeEstimated?.category && (
          <div className="mb-2">
            <div className="text-sm font-medium text-gray-900">
              {mainOffer.room.typeEstimated.category}
            </div>
            {(mainOffer.room.typeEstimated.beds ||
              mainOffer.room.typeEstimated.bedType) && (
              <div className="text-sm text-gray-600">
                {mainOffer.room.typeEstimated.beds &&
                  `${mainOffer.room.typeEstimated.beds} bed${
                    mainOffer.room.typeEstimated.beds > 1 ? "s" : ""
                  }`}
                {mainOffer.room.typeEstimated.beds &&
                  mainOffer.room.typeEstimated.bedType &&
                  " • "}
                {mainOffer.room.typeEstimated.bedType}
              </div>
            )}
          </div>
        )}

        {/* Amenities */}
        {hotel.hotel.amenities && hotel.hotel.amenities.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {hotel.hotel.amenities.slice(0, 3).map((amenity: string) => (
              <span
                key={amenity}
                className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded"
              >
                {amenity}
              </span>
            ))}
          </div>
        )}

        {/* Price & Book */}
        {mainOffer && (
          <div className="flex items-center justify-between border-t border-gray-100 pt-4">
            <div>
              <div className="text-2xl font-bold text-gray-900">
                ${parseFloat(mainOffer.price?.total || "0").toFixed(2)}
              </div>
              <div className="text-sm text-gray-500">per night</div>
              {mainOffer.price?.base && (
                <div className="text-xs text-gray-400">
                  Base: ${parseFloat(mainOffer.price.base).toFixed(2)}
                </div>
              )}
            </div>

            <button className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors">
              Book Now
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
