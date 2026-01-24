// types/hotel.ts
export interface HotelData {
  hotelId: string;
  name: string;
  rating?: string | number;
  media?: HotelMedia[];
  address: HotelAddress;
  amenities?: string[];
  description?: {
    text: string;
  };
}

export interface HotelOffer {
  id: string;
  checkInDate: string;
  checkOutDate: string;
  rateCode: string;
  rateFamilyEstimated: {
    code: string;
    type: string;
  };
  commission: {
    percentage: string;
    amount: string;
  };
  boardType: string;
  room: {
    type: string;
    typeEstimated: {
      category: string;
      beds: number;
      bedType: string;
    };
    description?: {
      text: string;
      lang: string;
    };
  };
  guests: {
    adults: number;
  };
  price: {
    currency: string;
    base: string;
    total: string;
    variations: {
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
    cancellation: {
      description: {
        text: string;
        lang: string;
      };
      type: string;
    };
    paymentType: string;
  };
  self: string;
}

export interface HotelAddress {
  lines: string[];
  postalCode: string;
  cityName: string;
  countryCode: string;
}

export interface HotelResult {
  hotelId: string;
  name: string;
  rating?: string | number;
  media?: HotelMedia[];
  address: HotelAddress;
  amenities?: string[];
  description?: {
    text: string;
  };
}

export interface Hotel {
  type: string;
  hotelId: string;
  chainCode: string;
  brandCode: string;
  dupeId: string;
  name: string;
  rating: string;
  description: {
    lang: string;
    text: string;
  };
  amenities?: string[];
  media?: HotelMedia[];
  address: {
    lines: string[];
    postalCode: string;
    cityName: string;
    countryCode: string;
    stateCode?: string;
  };
  contact?: {
    phone: string;
    fax?: string;
    email?: string;
  };
  geoCode: {
    latitude: number;
    longitude: number;
  };
}

export interface HotelOfferDetail {
  id: string;
  checkInDate: string;
  checkOutDate: string;
  rateCode: string;
  rateFamilyEstimated: {
    code: string;
    type: string;
  };
  commission: {
    percentage: string;
    amount: string;
  };
  boardType: string;
  room: {
    type: string;
    typeEstimated: {
      category: string;
      beds: number;
      bedType: string;
    };
    description: {
      text: string;
      lang: string;
    };
  };
  guests: {
    adults: number;
  };
  price: {
    currency: string;
    base: string;
    total: string;
    variations: {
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
    cancellation: {
      description: {
        text: string;
        lang: string;
      };
      type: string;
    };
    paymentType: string;
  };
  self: string;
}

export interface HotelMedia {
  uri: string;
  category: string;
}

export interface HotelSearchParams {
  cityCode?: string;
  latitude?: number;
  longitude?: number;
  checkInDate: string;
  checkOutDate: string;
  guests: number;
  rooms: number;
  priceRange?: {
    min: number;
    max: number;
  };
  rating?: number;
  amenities?: string[];
}

// Store-specific interface
export interface StoreHotelOffer {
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

// Use a more flexible type for your actual data
export interface HotelCardData {
  hotel: HotelData;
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
    };
    policies: {
      paymentType: string;
      cancellation: {
        type: string;
      };
    };
  }>;
}
