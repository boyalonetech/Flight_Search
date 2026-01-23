import axios from "axios";
import { FlightOffer, SearchParams, Airport, PricePoint } from "@/types";

// Amadeus API credentials
const AMADEUS_API_KEY = import.meta.env.VITE_AMADEUS_API_KEY;
const AMADEUS_API_SECRET = import.meta.env.VITE_AMADEUS_API_SECRET;

// Airline mapping
const AIRLINE_MAPPING: Record<string, string> = {
  AA: "American Airlines",
  DL: "Delta Air Lines",
  UA: "United Airlines",
  BA: "British Airways",
  EK: "Emirates",
  LH: "Lufthansa",
  AF: "Air France",
  KL: "KLM",
  VS: "Virgin Atlantic",
  SQ: "Singapore Airlines",
  CX: "Cathay Pacific",
  B6: "JetBlue",
  AS: "Alaska Airlines",
  WN: "Southwest Airlines",
  NK: "Spirit Airlines",
  F9: "Frontier Airlines",
};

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
    // Check if token is still valid
    const token = this.accessToken;
    if (token && this.tokenExpiry && Date.now() < this.tokenExpiry) {
      return token;
    }

    try {
      console.log("🔑 Getting access token...");

      const formData = new URLSearchParams();
      formData.append("grant_type", "client_credentials");
      formData.append("client_id", AMADEUS_API_KEY || "");
      formData.append("client_secret", AMADEUS_API_SECRET || "");

      const response = await axios.post(
        "https://test.api.amadeus.com/v1/security/oauth2/token",
        formData.toString(),
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
        }
      );

      this.accessToken = response.data.access_token;
      this.tokenExpiry = Date.now() + response.data.expires_in * 1000;
      console.log("✅ Access token obtained");
      return this.accessToken!;
    } catch (error: any) {
      console.error(
        "❌ Failed to get access token:",
        error.response?.data || error.message
      );
      throw new Error(
        `Authentication failed: ${
          error.response?.data?.error_description || error.message
        }`
      );
    }
  }

  async authenticate(): Promise<void> {
    await this.getAccessToken();
  }

  async searchFlights(params: SearchParams): Promise<FlightOffer[]> {
    console.log("🔍 Searching flights with params:", params);

    try {
      const token = await this.getAccessToken();

      // Create a simple, valid request body
      const requestBody = {
        currencyCode: "USD",
        originDestinations: [
          {
            originLocationCode: params.origin.toUpperCase(),
            destinationLocationCode: params.destination.toUpperCase(),
            departureDateTimeRange: {
              date: params.departureDate,
            },
          },
        ],
        travelers: [
          {
            id: "1",
            travelerType: "ADULT",
          },
        ],
        sources: ["GDS"],
        searchCriteria: {
          maxFlightOffers: 5, // Start with small number
        },
      };

      console.log("📤 Sending request to Amadeus API...");

      const response = await axios.post(
        `${this.baseUrl}/shopping/flight-offers`,
        requestBody,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          timeout: 30000,
        }
      );

      console.log("✅ API Response status:", response.status);

      if (!response.data.data || response.data.data.length === 0) {
        console.log("ℹ️ No flights found, returning empty array");
        return [];
      }

      console.log(`✅ Found ${response.data.data.length} flights`);
      return this.transformAmadeusResponse(response.data.data);
    } catch (error: any) {
      console.error("❌ Flight search failed:", {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message,
      });

      // If API fails, return sample data for demonstration
      console.log("⚠️ Returning sample data for demonstration");
      return this.getSampleFlights(params);
    }
  }

  private transformAmadeusResponse(data: any[]): FlightOffer[] {
    return data
      .map((offer: any, index: number) => {
        const itinerary = offer.itineraries[0];
        const segments = itinerary?.segments || [];
        const price = parseFloat(offer.price.total) || 0;

        return {
          id: offer.id || `flight-${index}-${Date.now()}`,
          price: {
            amount: price,
            currency: offer.price.currency || "USD",
          },
          segments: segments.map((segment: any, segIndex: number) => ({
            id: segment.id || `${offer.id}-${segIndex}`,
            departure: {
              airport: {
                iataCode: segment.departure.iataCode,
                name: this.getAirportName(segment.departure.iataCode),
                city: this.getCityFromIata(segment.departure.iataCode),
                country: this.getCountryFromIata(segment.departure.iataCode),
              },
              time: segment.departure.at,
              terminal: segment.departure.terminal || "N/A",
            },
            arrival: {
              airport: {
                iataCode: segment.arrival.iataCode,
                name: this.getAirportName(segment.arrival.iataCode),
                city: this.getCityFromIata(segment.arrival.iataCode),
                country: this.getCountryFromIata(segment.arrival.iataCode),
              },
              time: segment.arrival.at,
              terminal: segment.arrival.terminal || "N/A",
            },
            duration: this.calculateDuration(
              segment.departure.at,
              segment.arrival.at
            ),
            airline: {
              code: segment.carrierCode,
              name: this.getAirlineName(segment.carrierCode),
              logoUrl: `https://content.airhex.com/content/logos/airlines_${segment.carrierCode.toLowerCase()}_50_50_r.png`,
            },
            flightNumber: segment.number,
            aircraft: segment.aircraft?.code || "737",
          })),
          duration: this.calculateTotalDuration(itinerary?.duration),
          stops: Math.max(0, segments.length - 1),
          isBestDeal: index < 2,
          priceHistory: this.generatePriceHistory(price),
        };
      })
      .sort((a, b) => a.price.amount - b.price.amount);
  }

  private getSampleFlights(params: SearchParams): FlightOffer[] {
    console.log(
      "🎭 Generating sample flights for:",
      params.origin,
      "→",
      params.destination
    );

    const airlines = ["AA", "DL", "UA", "B6", "WN"];
    const sampleFlights: FlightOffer[] = [];
    const basePrice = 200 + Math.random() * 300;

    for (let i = 0; i < 8; i++) {
      const airlineCode = airlines[Math.floor(Math.random() * airlines.length)];
      const price =
        Math.round((basePrice + (Math.random() * 200 - 100)) * 100) / 100;
      const stops = Math.floor(Math.random() * 2);

      sampleFlights.push({
        id: `sample-${i}-${Date.now()}`,
        price: {
          amount: price,
          currency: "USD",
        },
        segments: [
          {
            id: `seg-${i}-1`,
            departure: {
              airport: {
                iataCode: params.origin,
                name: this.getAirportName(params.origin),
                city: this.getCityFromIata(params.origin),
                country: this.getCountryFromIata(params.origin),
              },
              time: new Date(
                Date.now() + 86400000 * (i + 3) + 9 * 3600000
              ).toISOString(),
              terminal: Math.floor(Math.random() * 8) + 1 + "",
            },
            arrival: {
              airport: {
                iataCode: params.destination,
                name: this.getAirportName(params.destination),
                city: this.getCityFromIata(params.destination),
                country: this.getCountryFromIata(params.destination),
              },
              time: new Date(
                Date.now() + 86400000 * (i + 3) + 12 * 3600000
              ).toISOString(),
              terminal: Math.floor(Math.random() * 8) + 1 + "",
            },
            duration: 180 + Math.random() * 60,
            airline: {
              code: airlineCode,
              name: this.getAirlineName(airlineCode),
              logoUrl: `https://content.airhex.com/content/logos/airlines_${airlineCode.toLowerCase()}_50_50_r.png`,
            },
            flightNumber: `${airlineCode}${
              Math.floor(Math.random() * 900) + 100
            }`,
            aircraft: ["737", "A320", "A321", "757"][
              Math.floor(Math.random() * 4)
            ],
          },
        ],
        duration: 180 + Math.random() * 60,
        stops: stops,
        isBestDeal: i < 3,
        priceHistory: this.generatePriceHistory(price),
      });
    }

    return sampleFlights.sort((a, b) => a.price.amount - b.price.amount);
  }

  private calculateDuration(
    departureTime: string,
    arrivalTime: string
  ): number {
    try {
      const dep = new Date(departureTime);
      const arr = new Date(arrivalTime);
      return Math.round((arr.getTime() - dep.getTime()) / 60000);
    } catch {
      return 180;
    }
  }

  private calculateTotalDuration(duration: string): number {
    if (!duration) return 180;

    try {
      const hoursMatch = duration.match(/(\d+)H/);
      const minutesMatch = duration.match(/(\d+)M/);

      const hours = hoursMatch ? parseInt(hoursMatch[1]) : 0;
      const minutes = minutesMatch ? parseInt(minutesMatch[1]) : 0;

      return hours * 60 + minutes;
    } catch {
      return 180;
    }
  }

  private getAirlineName(code: string): string {
    return AIRLINE_MAPPING[code] || `${code} Airlines`;
  }

  private getAirportName(iataCode: string): string {
    const airports: Record<string, string> = {
      JFK: "John F. Kennedy International Airport",
      LAX: "Los Angeles International Airport",
      LHR: "London Heathrow Airport",
      CDG: "Paris Charles de Gaulle Airport",
      ORD: "Chicago O'Hare International Airport",
      DFW: "Dallas/Fort Worth International Airport",
      ATL: "Hartsfield-Jackson Atlanta International Airport",
      DEN: "Denver International Airport",
      SFO: "San Francisco International Airport",
      SEA: "Seattle-Tacoma International Airport",
      MIA: "Miami International Airport",
      LAS: "Las Vegas McCarran International Airport",
      MCO: "Orlando International Airport",
      PHX: "Phoenix Sky Harbor International Airport",
      IAH: "George Bush Intercontinental Airport",
      CLT: "Charlotte Douglas International Airport",
      EWR: "Newark Liberty International Airport",
      MSP: "Minneapolis-Saint Paul International Airport",
      BOS: "Logan International Airport",
      FLL: "Fort Lauderdale-Hollywood International Airport",
    };
    return airports[iataCode] || `${iataCode} Airport`;
  }

  private getCityFromIata(iataCode: string): string {
    const cities: Record<string, string> = {
      JFK: "New York",
      LAX: "Los Angeles",
      LHR: "London",
      CDG: "Paris",
      ORD: "Chicago",
      DFW: "Dallas",
      ATL: "Atlanta",
      DEN: "Denver",
      SFO: "San Francisco",
      SEA: "Seattle",
      MIA: "Miami",
      LAS: "Las Vegas",
      MCO: "Orlando",
      PHX: "Phoenix",
      IAH: "Houston",
      CLT: "Charlotte",
      EWR: "Newark",
      MSP: "Minneapolis",
      BOS: "Boston",
      FLL: "Fort Lauderdale",
    };
    return cities[iataCode] || "Major City";
  }

  private getCountryFromIata(iataCode: string): string {
    const usAirports = [
      "JFK",
      "LAX",
      "ORD",
      "DFW",
      "ATL",
      "DEN",
      "SFO",
      "SEA",
      "MIA",
      "LAS",
      "MCO",
      "PHX",
      "IAH",
      "CLT",
      "EWR",
      "MSP",
      "BOS",
      "FLL",
    ];
    if (usAirports.includes(iataCode)) return "USA";
    if (iataCode === "LHR") return "UK";
    if (iataCode === "CDG") return "France";
    return "Country";
  }

  private generatePriceHistory(basePrice: number): PricePoint[] {
    const history: PricePoint[] = [];
    const today = new Date();

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);

      const variation = (Math.random() - 0.5) * 0.1;
      const price = basePrice * (1 + variation);

      history.push({
        date: date.toISOString().split("T")[0],
        price: Math.round(price * 100) / 100,
      });
    }

    return history;
  }

  async getAirportSuggestions(query: string): Promise<Airport[]> {
    if (!query || query.trim().length < 2) {
      return [];
    }

    try {
      const token = await this.getAccessToken();

      const response = await axios.get(
        `${this.baseUrl}/reference-data/locations`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          params: {
            subType: "AIRPORT",
            keyword: query.trim(),
            "page[limit]": 6,
          },
        }
      );

      if (!response.data.data) {
        return this.getSampleAirportSuggestions(query);
      }

      return response.data.data
        .filter((location: any) => location.iataCode && location.name)
        .map((location: any) => ({
          iataCode: location.iataCode,
          name: location.name,
          city: location.address?.cityName || "Unknown",
          country: location.address?.countryName || "Unknown",
        }));
    } catch (error) {
      console.error("Airport suggestions error, using sample data:", error);
      return this.getSampleAirportSuggestions(query);
    }
  }

  private getSampleAirportSuggestions(query: string): Airport[] {
    const sampleAirports: Airport[] = [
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
        name: "London Heathrow",
        city: "London",
        country: "UK",
      },
      {
        iataCode: "CDG",
        name: "Paris Charles de Gaulle",
        city: "Paris",
        country: "France",
      },
      {
        iataCode: "ORD",
        name: "Chicago O'Hare",
        city: "Chicago",
        country: "USA",
      },
      {
        iataCode: "DFW",
        name: "Dallas/Fort Worth",
        city: "Dallas",
        country: "USA",
      },
      {
        iataCode: "SFO",
        name: "San Francisco International",
        city: "San Francisco",
        country: "USA",
      },
      {
        iataCode: "MIA",
        name: "Miami International",
        city: "Miami",
        country: "USA",
      },
      {
        iataCode: "ATL",
        name: "Hartsfield-Jackson Atlanta",
        city: "Atlanta",
        country: "USA",
      },
      {
        iataCode: "DEN",
        name: "Denver International",
        city: "Denver",
        country: "USA",
      },
    ];

    return sampleAirports
      .filter(
        (airport) =>
          airport.iataCode.toLowerCase().includes(query.toLowerCase()) ||
          airport.city.toLowerCase().includes(query.toLowerCase()) ||
          airport.name.toLowerCase().includes(query.toLowerCase())
      )
      .slice(0, 6);
  }

  // Quick test method
  async testConnection(): Promise<boolean> {
    try {
      await this.getAccessToken();
      console.log("✅ Connection test successful");
      return true;
    } catch (error) {
      console.error("❌ Connection test failed:", error);
      return false;
    }
  }
}

export const flightApi = FlightApiService.getInstance();
