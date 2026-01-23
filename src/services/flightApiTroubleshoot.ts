// import axios from "axios";
// import { FlightOffer, SearchParams, Airport, PricePoint } from "@/types";

// export class FlightApiService {
//   private static instance: FlightApiService;
//   private baseUrl = "https://test.api.amadeus.com/v2";
//   private accessToken: string | null = null;
//   private tokenExpiry: number | null = null;

//   private constructor() {}

//   static getInstance(): FlightApiService {
//     if (!FlightApiService.instance) {
//       FlightApiService.instance = new FlightApiService();
//     }
//     return FlightApiService.instance;
//   }

//   private async getAccessToken(): Promise<string> {
//     console.log("🔑 Attempting to get Amadeus access token...");

//     // Check if token is still valid (expires in 30 minutes)
//     if (this.accessToken && this.tokenExpiry && Date.now() < this.tokenExpiry) {
//       console.log("🔑 Using cached access token");
//       return this.accessToken;
//     }

//     try {
//       const AMADEUS_API_KEY = import.meta.env.VITE_AMADEUS_API_KEY;
//       const AMADEUS_API_SECRET = import.meta.env.VITE_AMADEUS_API_SECRET;

//       console.log("🔑 API Key exists:", !!AMADEUS_API_KEY);
//       console.log("🔑 API Secret exists:", !!AMADEUS_API_SECRET);

//       if (!AMADEUS_API_KEY || !AMADEUS_API_SECRET) {
//         throw new Error(
//           "Amadeus API credentials not found in environment variables"
//         );
//       }

//       console.log("🔑 Making token request to Amadeus...");

//       const response = await axios.post(
//         "https://test.api.amadeus.com/v1/security/oauth2/token",
//         `grant_type=client_credentials&client_id=${AMADEUS_API_KEY}&client_secret=${AMADEUS_API_SECRET}`,
//         {
//           headers: {
//             "Content-Type": "application/x-www-form-urlencoded",
//           },
//           timeout: 10000,
//         }
//       );

//       console.log("🔑 Token response status:", response.status);

//       if (!response.data.access_token) {
//         throw new Error("No access token received from Amadeus API");
//       }

//       this.accessToken = response.data.access_token;
//       this.tokenExpiry = Date.now() + (response.data.expires_in || 1799) * 1000;

//       console.log("🔑 Successfully obtained access token");
//       return this.accessToken;
//     } catch (error: any) {
//       console.error("❌ Failed to get Amadeus access token:", {
//         message: error.message,
//         response: error.response?.data,
//         status: error.response?.status,
//         code: error.code,
//       });

//       if (error.response?.status === 401) {
//         throw new Error(
//           "Invalid Amadeus API credentials. Please check your API key and secret."
//         );
//       } else if (
//         error.code === "ECONNREFUSED" ||
//         error.code === "ENETUNREACH"
//       ) {
//         throw new Error(
//           "Cannot connect to Amadeus API. Please check your internet connection."
//         );
//       } else if (error.code === "ECONNABORTED") {
//         throw new Error("Connection to Amadeus API timed out.");
//       }

//       throw new Error(`Failed to authenticate: ${error.message}`);
//     }
//   }

//   async authenticate(): Promise<void> {
//     console.log("🔐 Starting authentication...");
//     await this.getAccessToken();
//     console.log("✅ Authentication successful");
//   }

//   // Simple mock search for testing while we fix API
//   async searchFlights(params: SearchParams): Promise<FlightOffer[]> {
//     console.log("🔍 Mock flight search called with params:", params);

//     // Return empty array for now while we debug authentication
//     return [];
//   }

//   async getAirportSuggestions(query: string): Promise<Airport[]> {
//     console.log("📍 Airport suggestions for:", query);

//     // Return mock suggestions for testing
//     const mockAirports = [
//       {
//         iataCode: "JFK",
//         name: "John F. Kennedy International",
//         city: "New York",
//         country: "USA",
//       },
//       {
//         iataCode: "LAX",
//         name: "Los Angeles International",
//         city: "Los Angeles",
//         country: "USA",
//       },
//       {
//         iataCode: "LHR",
//         name: "Heathrow Airport",
//         city: "London",
//         country: "UK",
//       },
//       {
//         iataCode: "CDG",
//         name: "Charles de Gaulle Airport",
//         city: "Paris",
//         country: "France",
//       },
//     ];

//     return mockAirports
//       .filter(
//         (airport) =>
//           airport.iataCode.toLowerCase().includes(query.toLowerCase()) ||
//           airport.city.toLowerCase().includes(query.toLowerCase()) ||
//           airport.name.toLowerCase().includes(query.toLowerCase())
//       )
//       .slice(0, 5);
//   }
// }

// export const flightApi = FlightApiService.getInstance();
