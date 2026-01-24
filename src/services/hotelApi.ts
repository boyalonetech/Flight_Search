// services/hotelApi.ts
import axios from "axios";

const AMADEUS_HOTEL_API_URL = "https://test.api.amadeus.com/v2";

export const hotelApi = {
  // Get access token (same as flight API)
  getAccessToken: async () => {
    const params = new URLSearchParams();
    params.append("grant_type", "client_credentials");
    params.append("client_id", process.env.VITE_AMADEUS_API_KEY!);
    params.append("client_secret", process.env.VITE_AMADEUS_API_SECRET!);

    const response = await axios.post(
      "https://test.api.amadeus.com/v1/security/oauth2/token",
      params,
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      }
    );
    return response.data.access_token;
  },

  // Search hotels by city
  searchHotelsByCity: async (
    cityCode: string,
    checkInDate: string,
    checkOutDate: string,
    guests: number = 1
  ) => {
    try {
      const token = await hotelApi.getAccessToken();

      const response = await axios.get(
        `${AMADEUS_HOTEL_API_URL}/shopping/hotel-offers`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          params: {
            cityCode,
            checkInDate,
            checkOutDate,
            adults: guests,
            roomQuantity: 1,
            radius: 5, // 5km radius
            radiusUnit: "KM",
            currency: "USD",
            bestRateOnly: true,
            paymentPolicy: "NONE",
            includeClosed: false,
            view: "FULL",
          },
        }
      );

      return response.data.data || [];
    } catch (error: any) {
      console.error(
        "Hotel search error:",
        error.response?.data || error.message
      );
      throw new Error(
        error.response?.data?.errors?.[0]?.detail || "Failed to search hotels"
      );
    }
  },

  // Search hotels by geolocation
  searchHotelsByGeolocation: async (
    latitude: number,
    longitude: number,
    radius: number = 5
  ) => {
    try {
      const token = await hotelApi.getAccessToken();

      const response = await axios.get(
        `${AMADEUS_HOTEL_API_URL}/shopping/hotel-offers`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          params: {
            latitude,
            longitude,
            radius,
            radiusUnit: "KM",
            currency: "USD",
            bestRateOnly: true,
          },
        }
      );

      return response.data.data || [];
    } catch (error: any) {
      console.error("Hotel search error:", error);
      throw error;
    }
  },

  // Get hotel details
  getHotelDetails: async (hotelId: string) => {
    try {
      const token = await hotelApi.getAccessToken();

      const response = await axios.get(
        `${AMADEUS_HOTEL_API_URL}/shopping/hotel-offers/by-hotel`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          params: {
            hotelId,
            adults: 1,
            roomQuantity: 1,
            paymentPolicy: "NONE",
            view: "FULL",
          },
        }
      );

      return response.data.data || null;
    } catch (error: any) {
      console.error("Hotel details error:", error);
      throw error;
    }
  },

  // Get hotel photos
  getHotelPhotos: async (hotelId: string) => {
    try {
      const token = await hotelApi.getAccessToken();

      const response = await axios.get(
        `https://test.api.amadeus.com/v2/media/files`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          params: {
            hotelIds: hotelId,
            mediaType: "PHOTO",
          },
        }
      );

      return response.data.data || [];
    } catch (error: any) {
      console.error("Hotel photos error:", error);
      return []; // Return empty array if no photos
    }
  },
};
