import axios from "axios";
import { FlightOffer, SearchParams, Airport } from "@/types";

// Amadeus API credentials (you should use environment variables in production)
// Update these lines in flightApi.ts
const AMADEUS_API_KEY = import.meta.env.VITE_AMADEUS_API_KEY;
const AMADEUS_API_SECRET = import.meta.env.VITE_AMADEUS_API_SECRET;
const mockAirlines = [
  {
    code: "AA",
    name: "American Airlines",
    logoUrl: "https://logo.clearbit.com/aa.com",
  },
  {
    code: "DL",
    name: "Delta Air Lines",
    logoUrl: "https://logo.clearbit.com/delta.com",
  },
  {
    code: "UA",
    name: "United Airlines",
    logoUrl: "https://logo.clearbit.com/united.com",
  },
  {
    code: "BA",
    name: "British Airways",
    logoUrl: "https://logo.clearbit.com/britishairways.com",
  },
  {
    code: "EK",
    name: "Emirates",
    logoUrl: "https://logo.clearbit.com/emirates.com",
  },
];

export class FlightApiService {
  private static instance: FlightApiService;
  private baseUrl = "https://test.api.amadeus.com/v2";
  private accessToken: string | null = null;
  private tokenExpiry: number | null = null;

  private constructor() {}

  static getInstance(): FlightApiService {
    if (!FlightApiService.instance) {
      FlightApiService.instance = new FlightApiService();
    }
    return FlightApiService.instance;
  }

  private async getAccessToken(): Promise<string> {
    // Check if token is still valid (expires in 30 minutes)
    if (this.accessToken && this.tokenExpiry && Date.now() < this.tokenExpiry) {
      return this.accessToken;
    }

    try {
      const response = await axios.post(
        "https://test.api.amadeus.com/v1/security/oauth2/token",
        `grant_type=client_credentials&client_id=${AMADEUS_API_KEY}&client_secret=${AMADEUS_API_SECRET}`,
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
        }
      );

      this.accessToken = response.data.access_token;
      this.tokenExpiry = Date.now() + response.data.expires_in * 1000;
      return this.accessToken;
    } catch (error) {
      console.error("Failed to get Amadeus access token:", error);
      throw new Error("Failed to authenticate with flight API");
    }
  }

  async authenticate(): Promise<void> {
    await this.getAccessToken();
  }

  async searchFlights(params: SearchParams): Promise<FlightOffer[]> {
    try {
      const token = await this.getAccessToken();

      // Prepare request parameters
      const requestBody: any = {
        currencyCode: "USD",
        originDestinations: [
          {
            id: "1",
            originLocationCode: params.origin,
            destinationLocationCode: params.destination,
            departureDateTimeRange: {
              date: params.departureDate,
              time: "10:00:00",
            },
          },
        ],
        travelers: [
          {
            id: "1",
            travelerType: "ADULT",
            fareOptions: ["STANDARD"],
          },
          ...(params.passengers.children > 0
            ? [
                {
                  id: "2",
                  travelerType: "CHILD",
                  fareOptions: ["STANDARD"],
                },
              ]
            : []),
        ],
        sources: ["GDS"],
        searchCriteria: {
          maxFlightOffers: 20,
          flightFilters: {
            cabinRestrictions: [
              {
                cabin: params.cabinClass.toUpperCase(),
                coverage: "MOST_SEGMENTS",
                originDestinationIds: ["1"],
              },
            ],
          },
        },
      };

      // Add return date for round trips
      if (params.tripType === "round-trip" && params.returnDate) {
        requestBody.originDestinations.push({
          id: "2",
          originLocationCode: params.destination,
          destinationLocationCode: params.origin,
          departureDateTimeRange: {
            date: params.returnDate,
            time: "10:00:00",
          },
        });
      }

      console.log("Searching flights with params:", params);

      const response = await axios.post(
        `${this.baseUrl}/shopping/flight-offers`,
        requestBody,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      console.log("API Response:", response.data);

      // Transform Amadeus response to our format
      return this.transformAmadeusResponse(response.data.data || []);
    } catch (error: any) {
      console.error(
        "Flight search error:",
        error.response?.data || error.message
      );

      // Fallback to mock data if API fails
      console.log("Falling back to mock data");
      return this.generateMockFlights(params);
    }
  }

  private transformAmadeusResponse(data: any[]): FlightOffer[] {
    if (!data || data.length === 0) return [];

    return data.map((offer: any, index: number) => {
      const segments = offer.itineraries[0]?.segments || [];

      return {
        id: offer.id || `FL${index + 1}`,
        price: {
          amount: parseFloat(offer.price.total) || 0,
          currency: offer.price.currency || "USD",
        },
        segments: segments.map((segment: any, segIndex: number) => ({
          id: segment.id || `${offer.id}-${segIndex}`,
          departure: {
            airport: {
              iataCode: segment.departure.iataCode,
              name: segment.departure.iataCode, // Would need additional API call for full name
              city: segment.departure.iataCode.substring(0, 3),
              country: "Unknown",
            },
            time: segment.departure.at,
            terminal: segment.departure.terminal,
          },
          arrival: {
            airport: {
              iataCode: segment.arrival.iataCode,
              name: segment.arrival.iataCode,
              city: segment.arrival.iataCode.substring(0, 3),
              country: "Unknown",
            },
            time: segment.arrival.at,
            terminal: segment.arrival.terminal,
          },
          duration: this.calculateDuration(
            segment.departure.at,
            segment.arrival.at
          ),
          airline: {
            code: segment.carrierCode,
            name: this.getAirlineName(segment.carrierCode),
            logoUrl: `https://logo.clearbit.com/${segment.carrierCode.toLowerCase()}.com`,
          },
          flightNumber: segment.number,
          aircraft: segment.aircraft?.code,
        })),
        duration: this.calculateTotalDuration(offer.itineraries[0]?.duration),
        stops: segments.length - 1,
        isBestDeal: index < 3, // First 3 offers as best deals for demo
        priceHistory: this.generatePriceHistory(
          parseFloat(offer.price.total) || 300
        ),
      };
    });
  }

  private calculateDuration(
    departureTime: string,
    arrivalTime: string
  ): number {
    const dep = new Date(departureTime);
    const arr = new Date(arrivalTime);
    return Math.round((arr.getTime() - dep.getTime()) / 60000);
  }

  private calculateTotalDuration(duration: string): number {
    // Convert PT2H30M format to minutes
    if (!duration) return 0;

    const hoursMatch = duration.match(/(\d+)H/);
    const minutesMatch = duration.match(/(\d+)M/);

    const hours = hoursMatch ? parseInt(hoursMatch[1]) : 0;
    const minutes = minutesMatch ? parseInt(minutesMatch[1]) : 0;

    return hours * 60 + minutes;
  }

  private getAirlineName(code: string): string {
    const airline = mockAirlines.find((a) => a.code === code);
    return airline?.name || code;
  }

  private generatePriceHistory(basePrice: number): PricePoint[] {
    return Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      return {
        date: date.toISOString().split("T")[0],
        price: Math.round(basePrice + (Math.random() * 100 - 50)),
      };
    });
  }

  private generateMockFlights(params: SearchParams): FlightOffer[] {
    const flights: FlightOffer[] = [];
    const basePrice = 300 + Math.random() * 700;

    for (let i = 1; i <= 10; i++) {
      flights.push(this.generateMockFlight(`FL${i}`, basePrice, params));
    }

    return flights.sort((a, b) => a.price.amount - b.price.amount);
  }

  private generateMockFlight(
    id: string,
    basePrice: number,
    params: SearchParams
  ): FlightOffer {
    const airline =
      mockAirlines[Math.floor(Math.random() * mockAirlines.length)];
    const stops = Math.floor(Math.random() * 3);
    const segments = [];
    let totalDuration = 0;

    for (let i = 0; i <= stops; i++) {
      const segmentDuration = 60 + Math.floor(Math.random() * 240);
      totalDuration += segmentDuration;
      segments.push({
        id: `${id}-${i}`,
        departure: {
          airport: {
            iataCode:
              i === 0
                ? params.origin
                : ["JFK", "LAX", "ORD", "DFW"][Math.floor(Math.random() * 4)],
            name: i === 0 ? params.origin : "Connecting Airport",
            city: i === 0 ? "Origin" : "Connecting City",
            country: "USA",
          },
          time: new Date(Date.now() + i * 3600000).toISOString(),
        },
        arrival: {
          airport: {
            iataCode:
              i === stops
                ? params.destination
                : ["JFK", "LAX", "ORD", "DFW"][Math.floor(Math.random() * 4)],
            name: i === stops ? params.destination : "Connecting Airport",
            city: i === stops ? "Destination" : "Connecting City",
            country: "USA",
          },
          time: new Date(
            Date.now() + i * 3600000 + segmentDuration * 60000
          ).toISOString(),
        },
        duration: segmentDuration,
        airline,
        flightNumber: `${airline.code}${
          Math.floor(Math.random() * 9000) + 1000
        }`,
      });
    }

    const priceVariation = Math.random() * 200 - 100;
    const finalPrice = Math.max(100, basePrice + priceVariation);

    return {
      id,
      price: {
        amount: finalPrice,
        currency: "USD",
      },
      segments,
      duration: totalDuration,
      stops,
      isBestDeal: Math.random() > 0.7,
      priceHistory: this.generatePriceHistory(finalPrice),
    };
  }

  async getAirportSuggestions(query: string): Promise<Airport[]> {
    if (query.length < 2) return [];

    try {
      const token = await this.getAccessToken();

      const response = await axios.get(
        `${this.baseUrl}/reference-data/locations`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          params: {
            subType: "AIRPORT,CITY",
            keyword: query,
            "page[limit]": 10,
          },
        }
      );

      return (response.data.data || []).map((location: any) => ({
        iataCode: location.iataCode,
        name: location.name,
        city: location.address.cityName || "Unknown",
        country: location.address.countryName || "Unknown",
      }));
    } catch (error) {
      console.error("Airport suggestions error:", error);

      // Fallback to mock airports
      const mockAirports = [
        {
          iataCode: "JFK",
          name: "John F. Kennedy International",
          city: "New York",
          country: "USA",
        },
        {
          iataCode: "LAX",
          name: "Los Angeles International",
          city: "Los Angeles",
          country: "USA",
        },
        {
          iataCode: "LHR",
          name: "Heathrow Airport",
          city: "London",
          country: "UK",
        },
        {
          iataCode: "CDG",
          name: "Charles de Gaulle Airport",
          city: "Paris",
          country: "France",
        },
        {
          iataCode: "DXB",
          name: "Dubai International Airport",
          city: "Dubai",
          country: "UAE",
        },
        {
          iataCode: "ORD",
          name: "Chicago O'Hare International",
          city: "Chicago",
          country: "USA",
        },
        {
          iataCode: "DFW",
          name: "Dallas/Fort Worth International",
          city: "Dallas",
          country: "USA",
        },
        {
          iataCode: "HND",
          name: "Tokyo Haneda Airport",
          city: "Tokyo",
          country: "Japan",
        },
      ];

      return mockAirports.filter(
        (airport) =>
          airport.iataCode.toLowerCase().includes(query.toLowerCase()) ||
          airport.city.toLowerCase().includes(query.toLowerCase()) ||
          airport.name.toLowerCase().includes(query.toLowerCase())
      );
    }
  }

  async subscribeToPriceUpdates(
    flightId: string,
    callback: (price: number) => void
  ) {
    // Simulate real-time price updates
    const interval = setInterval(() => {
      const change = Math.random() > 0.5 ? 10 : -10;
      callback(change);
    }, 10000); // Update every 10 seconds

    return () => clearInterval(interval);
  }
}

export const flightApi = FlightApiService.getInstance();

// Add missing interface
interface PricePoint {
  date: string;
  price: number;
}
