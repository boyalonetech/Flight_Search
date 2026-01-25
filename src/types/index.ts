export interface Airport {
  iataCode: string;
  name: string;
  city: string;
  country: string;
}

export interface Airline {
  code: string;
  name: string;
  logoUrl: string;
}

export interface FlightSegment {
  id: string;
  departure: {
    airport: Airport;
    time: string;
    terminal?: string;
  };
  arrival: {
    airport: Airport;
    time: string;
    terminal?: string;
  };
  duration: number; // in minutes
  airline: Airline;
  flightNumber: string;
  aircraft?: string;
}

// export interface FlightOffer {
//   id: string;
//   price: {
//     amount: number;
//     currency: string;
//   };
//   segments: FlightSegment[];
//   duration: number; // total duration in minutes
//   stops: number;
//   bookingUrl?: string;
//   isBestDeal?: boolean;
//   priceHistory?: PricePoint[];
// }

export interface PricePoint {
  date: string;
  price: number;
}

export interface SearchFilters {
  minPrice: number;
  maxPrice: number;
  airlines: string[];
  stops: number[]; // 0, 1, 2
  departureTime: {
    start: string;
    end: string;
  };
  arrivalTime: {
    start: string;
    end: string;
  };
  duration: {
    min: number;
    max: number;
  };
}

export interface SearchParams {
  origin: string;
  destination: string;
  departureDate: string;
  returnDate?: string;
  passengers: {
    adults: number;
    children: number;
    infants: number;
  };
  cabinClass: "economy" | "premium_economy" | "business" | "first" | string;
  tripType: "one-way" | "round-trip" | "multi-city";
}

// Add to your types/index.ts
export interface FlightDetails {
  fareRules?: string[];
  baggageAllowance: {
    carryOn: {
      pieces: number;
      weight: string;
    };
    checked: {
      pieces: number;
      weight: string;
    };
  };
  cancellationPolicy: string;
  bookingClass: string;
  fareType: string;
  amenities: string[];
  seatSelection?: {
    available: boolean;
    fee?: number;
  };
  mealOptions?: string[];
}

export interface FlightFilters {
  minPrice: number;
  maxPrice: number;
  stops: number[];
  airlines: string[];
  duration: {
    min: number; // Add this
    max: number;
  };
  departureTime: {
    start: string;
    end: string;
  };
}
export interface FlightOffer {
  id: string;
  price: {
    amount: number;
    currency: string;
    taxes: number;
    fees: number;
    baseFare: number;
  };
  segments: FlightSegment[];
  duration: number;
  stops: number;
  isBestDeal?: boolean;
  priceHistory?: PricePoint[];
  details?: FlightDetails;
  bookingUrl?: string;
  deepLink?: string;
}

export interface Booking {
  id: string;
  bookingReference: string;
  flight: FlightOffer;
  passengerInfo: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
  };
  paymentInfo: {
    lastFour: string;
    cardType: string;
  };
  bookingDate: string;
  status: "confirmed" | "pending" | "cancelled";
  totalPrice: number;
  currency: string;
}

// Add these interfaces to existing types if needed
export interface FlightPrice {
  amount: number;
  currency: string;
  baseFare?: number;
  taxes?: number;
  fees?: number;
}
