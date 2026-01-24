import axios from "axios";

const AMADEUS_API_BASE = "https://test.api.amadeus.com";

// Store token in memory with local storage backup
let cachedToken: string | null = null;
let tokenExpiry: number = 0;

// Types for better TypeScript support
export interface HotelOffer {
  type: string;
  hotel: {
    hotelId: string;
    name: string;
    rating: number | string;
    address: {
      lines: string[];
      postalCode: string;
      cityName: string;
      countryCode: string;
    };
    amenities?: string[];
    media?: Array<{
      uri: string;
      category: string;
    }>;
  };
  available: boolean;
  offers: Array<{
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
      };
    };
    policies: {
      paymentType: string;
      cancellation: {
        deadline: string;
      };
    };
  }>;
}

export interface SearchParams {
  cityCode: string;
  checkInDate: string;
  checkOutDate: string;
  adults: number;
  radius?: number;
  radiusUnit?: string;
  roomQuantity?: number;
  priceRange?: string;
  ratings?: string;
  amenities?: string;
  sort?: string;
  view?: string;
}

interface HotelOffersResponse {
  data: HotelOffer[];
  meta?: {
    count: number;
    links?: {
      self: string;
      next?: string;
      last?: string;
    };
  };
}

interface LocationItem {
  iataCode: string;
  name: string;
  address?: {
    cityName: string;
    countryName: string;
  };
  subtype: string;
}

export const hotelApi = {
  // Clear cached token
  clearToken: () => {
    cachedToken = null;
    tokenExpiry = 0;
    localStorage.removeItem("amadeus_token");
    localStorage.removeItem("amadeus_token_expiry");
  },

  // Get access token from Amadeus
  getAccessToken: async (): Promise<string> => {
    // Check localStorage first
    const storedToken = localStorage.getItem("amadeus_token");
    const storedExpiry = localStorage.getItem("amadeus_token_expiry");

    if (storedToken && storedExpiry && Date.now() < parseInt(storedExpiry)) {
      cachedToken = storedToken;
      tokenExpiry = parseInt(storedExpiry);
      return cachedToken;
    }

    // Return cached token if still valid (expires in 30 minutes)
    if (cachedToken && Date.now() < tokenExpiry) {
      return cachedToken;
    }

    try {
      const clientId = import.meta.env.VITE_AMADEUS_API_KEY;
      const clientSecret = import.meta.env.VITE_AMADEUS_API_SECRET;

      if (!clientId || !clientSecret) {
        throw new Error(
          "Amadeus API credentials not found. Please check your VITE_AMADEUS_API_KEY and VITE_AMADEUS_API_SECRET in .env file"
        );
      }

      const params = new URLSearchParams();
      params.append("grant_type", "client_credentials");
      params.append("client_id", clientId);
      params.append("client_secret", clientSecret);

      console.log("🔄 Requesting Amadeus token...");

      const response = await axios.post(
        `${AMADEUS_API_BASE}/v1/security/oauth2/token`,
        params,
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
          timeout: 10000,
        }
      );

      cachedToken = response.data.access_token;
      // Set expiry to 25 minutes from now (tokens expire in 30 minutes)
      tokenExpiry = Date.now() + 25 * 60 * 1000;

      // Store in localStorage only if token is present
      if (cachedToken !== null) {
        localStorage.setItem("amadeus_token", cachedToken);
        localStorage.setItem("amadeus_token_expiry", tokenExpiry.toString());
      }

      console.log("✅ Amadeus access token obtained successfully");
      return cachedToken as string;
    } catch (err) {
      console.error("❌ Failed to get Amadeus access token:", err);

      let errorMessage = "Unknown error occurred";
      if (axios.isAxiosError(err)) {
        const status = err.response?.status;
        const data = err.response?.data;

        if (status === 401) {
          errorMessage = "Invalid Amadeus API credentials";
        } else if (status === 429) {
          errorMessage = "API rate limit exceeded. Please try again later.";
        } else if (data?.message) {
          errorMessage = `Authentication failed: ${data.message}`;
        } else if (err.message) {
          errorMessage = `Authentication failed: ${err.message}`;
        }
      } else if (err instanceof Error) {
        errorMessage = err.message;
      }

      throw new Error(errorMessage);
    }
  },

  // Search hotels with advanced parameters
  searchHotels: async (params: SearchParams): Promise<HotelOffer[]> => {
    try {
      const token = await hotelApi.getAccessToken();

      console.log("🔍 Searching hotels with params:", params);

      const searchParams = {
        cityCode: params.cityCode.toUpperCase(),
        checkInDate: params.checkInDate,
        checkOutDate: params.checkOutDate,
        adults: params.adults,
        roomQuantity: params.roomQuantity || 1,
        radius: params.radius || 50,
        radiusUnit: params.radiusUnit || "KM",
        currency: "USD",
        bestRateOnly: true,
        paymentPolicy: "GUARANTEE",
        includeClosed: false,
        view: params.view || "LIGHT",
        ratings: params.ratings || "1,2,3,4,5",
        sort: params.sort || "DISTANCE",
        "page[limit]": 50,
        "page[offset]": 0,
        ...(params.priceRange && { priceRange: params.priceRange }),
        ...(params.amenities && { amenities: params.amenities }),
      };

      const response = await axios.get(
        `${AMADEUS_API_BASE}/v2/shopping/hotel-offers`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          params: searchParams,
          timeout: parseInt(import.meta.env.VITE_API_TIMEOUT || "3000"),
        }
      );

      console.log(`✅ Found ${response.data?.data?.length || 0} hotels`);

      if (!response.data?.data) {
        return [];
      }

      return response.data.data;
    } catch (err) {
      console.error("❌ Hotel search error:", err);

      if (axios.isAxiosError(err)) {
        const status = err.response?.status;

        if (status === 401) {
          // Token expired, clear cache and retry once
          hotelApi.clearToken();
          console.log("🔄 Token expired, retrying with new token...");
          return hotelApi.searchHotels(params);
        }

        if (status === 429) {
          throw new Error("Too many requests. Please wait a moment.");
        }
      }

      throw new Error("Hotel search failed. Please try again.");
    }
  },

  // Search hotels by city (backward compatibility)
  searchHotelsByCity: async (
    cityCode: string,
    checkInDate: string,
    checkOutDate: string,
    guests: number = 1
  ): Promise<HotelOffer[]> => {
    const params: SearchParams = {
      cityCode,
      checkInDate,
      checkOutDate,
      adults: guests,
    };

    return hotelApi.searchHotels(params);
  },

  // Get hotel offers by hotel ID
  getHotelOffers: async (
    hotelId: string,
    checkInDate: string,
    checkOutDate: string,
    adults: number = 1
  ): Promise<HotelOffersResponse> => {
    try {
      const token = await hotelApi.getAccessToken();

      const response = await axios.get(
        `${AMADEUS_API_BASE}/v2/shopping/hotel-offers/by-hotel`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          params: {
            hotelId,
            checkInDate,
            checkOutDate,
            adults,
            roomQuantity: 1,
            paymentPolicy: "GUARANTEE",
            bestRateOnly: true,
          },
          timeout: 30000,
        }
      );

      return response.data;
    } catch (err) {
      console.error("❌ Get hotel offers error:", err);
      throw new Error("Failed to get hotel offers");
    }
  },

  // Search airport/city locations
  searchLocations: async (
    keyword: string,
    subType?: string
  ): Promise<LocationItem[]> => {
    try {
      const token = await hotelApi.getAccessToken();

      const response = await axios.get(
        `${AMADEUS_API_BASE}/v1/reference-data/locations`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          params: {
            subType: subType || "AIRPORT,CITY",
            keyword,
            "page[limit]": 10,
          },
          timeout: 10000,
        }
      );

      return response.data.data || [];
    } catch (err) {
      console.error("❌ Location search error:", err);
      return [];
    }
  },
};
