import axios from "axios";
import {
  FlightOffer,
  SearchParams,
  Airport,
  PricePoint,
  FlightDetails,
} from "@/types";

// Amadeus API credentials
const AMADEUS_API_KEY = import.meta.env.VITE_AMADEUS_API_KEY;
const AMADEUS_API_SECRET = import.meta.env.VITE_AMADEUS_API_SECRET;

// Global airline mapping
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
  QF: "Qantas",
  B6: "JetBlue",
  AS: "Alaska Airlines",
  WN: "Southwest Airlines",
  NK: "Spirit Airlines",
  F9: "Frontier Airlines",
  JL: "Japan Airlines",
  NH: "ANA",
  OZ: "Asiana Airlines",
  KE: "Korean Air",
  TG: "Thai Airways",
  MH: "Malaysia Airlines",
  GA: "Garuda Indonesia",
  PR: "Philippine Airlines",
  VN: "Vietnam Airlines",
  CI: "China Airlines",
  BR: "EVA Air",
  CA: "Air China",
  MU: "China Eastern",
  CZ: "China Southern",
  HX: "Hong Kong Airlines",
  UO: "Hong Kong Express",
  FD: "Thai AirAsia",
  AK: "AirAsia",
  QZ: "Indonesia AirAsia",
  Z2: "Philippines AirAsia",
  DJ: "AirAsia Japan",
  I5: "AirAsia India",
  D7: "AirAsia X",
  XJ: "Thai AirAsia X",
  XT: "Indonesia AirAsia X",
  TR: "Scoot",
  TZ: "Scoot",
  GK: "Jetstar Japan",
  JQ: "Jetstar Airways",
  QG: "Citilink",
  SL: "Thai Lion Air",
  JT: "Lion Air",
  S7: "S7 Airlines",
  SU: "Aeroflot",
  TK: "Turkish Airlines",
  PC: "Pegasus Airlines",
  W6: "Wizz Air",
  FR: "Ryanair",
  U2: "easyJet",
  DY: "Norwegian",
  FI: "Icelandair",
  AY: "Finnair",
  SK: "SAS",
  LX: "Swiss",
  OS: "Austrian",
  SN: "Brussels Airlines",
  TP: "TAP Portugal",
  IB: "Iberia",
  VY: "Vueling",
  UX: "Air Europa",
  LA: "LATAM",
  JJ: "LATAM Brasil",
  CM: "Copa Airlines",
  AV: "Avianca",
  TA: "Avianca Costa Rica",
  AD: "Azul",
  G3: "Gol",
  AM: "Aeroméxico",
  Y4: "Volaris",
  VB: "Viva Aerobus",
  MX: "Mexicana",
  AR: "Aerolíneas Argentinas",
  WU: "Wingo",
  AC: "Air Canada",
  WS: "WestJet",
  F8: "Flair Airlines",
  PD: "Porter Airlines",
  TS: "Air Transat",
  EY: "Etihad Airways",
  QR: "Qatar Airways",
  SV: "Saudia",
  GF: "Gulf Air",
  RJ: "Royal Jordanian",
  MS: "EgyptAir",
  ET: "Ethiopian Airlines",
  KQ: "Kenya Airways",
  SA: "South African Airways",
  MK: "Air Mauritius",
  WB: "RwandAir",
  UL: "SriLankan Airlines",
  PK: "Pakistan International Airlines",
  AI: "Air India",
  "6E": "IndiGo",
  UK: "Vistara",
  SG: "SpiceJet",
  // African Airlines
  WT: "Wasinc Air",
  WP: "Island Air",
  LQ: "Lanmei Airlines",
  LK: "Lao Skyway",
  LI: "Liat",
  LD: "Lao Airlines",
  // LA: "LATAM",
  JY: "InterCaribbean Airways",
  JV: "Bearskin Airlines",
  JS: "Air Koryo",
  JR: "Joy Air",
  // JQ: "Jetstar",
  JO: "Jalways",
  JN: "Joon",
  JM: "Jetstar Japan",
  // JL: "Japan Airlines",
  JK: "Spanair",
  JH: "Fuji Dream Airlines",
  JG: "Jaguar",
  JF: "Jetairfly",
  JE: "Mango",
  JD: "J-Air",
  JC: "JAL Express",
  JB: "Helijet",
  JA: "JetSmart",
  J9: "Jazeera Airways",
  J8: "Berjaya Air",
  J7: "Afrijet",
  J6: "Jet Ops",
  J5: "Alaska Seaplane",
  J4: "Buffalo Airways",
  J3: "Northwestern Air",
  J2: "Azerbaijan Airlines",
  J1: "One Jet",
  J0: "Jetlink Express",
  IZ: "Arkia",
  IY: "Yemenia",
  IX: "Air India Express",
  IW: "Wings Air",
  IV: "Wind Jet",
  IU: "SW Italia",
  IT: "Tigerair Taiwan",
  IS: "Island Airlines",
  IR: "Iran Air",
  IQ: "Augsburg Airways",
  IP: "Atyrau Airways",
  IO: "Indonesian Airlines",
  IN: "NAM Air",
  IM: "JSC Aircompany ATMA",
  IL: "PT. Trigana Air Service",
  IK: "Ikar",
  IJ: "Spring Airlines Japan",
  II: "IBC Airways",
  IH: "Falcon Air",
  IG: "Meridiana",
  IF: "Islas Airways",
  IE: "Solomon Airlines",
  ID: "Batik Air",
  IC: "Indian Airlines",
  IA: "Iraqi Airways",
  I9: "Air Italy",
  I8: "Izhavia",
  I7: "Insel Air",
  I6: "Air Indus",
  I4: "Interstate Airlines",
  I3: "ATA Airlines",
  I2: "Iberia Express",
  I1: "Starbow",
  I0: "LEVEL",
  HZ: "Aurora Airlines",
  HY: "Uzbekistan Airways",
  HW: "Hello",
  HV: "Transavia Holland",
  HU: "Hainan Airlines",
  HT: "Hellenic Imperial Airways",
  HS: "Svenska Direktflyg",
  HR: "Hahn Air",
  HQ: "Thomas Cook Belgium",
  HP: "America West Airlines",
  HO: "Juneyao Airlines",
  HN: "Hankook Air",
  HM: "Air Seychelles",
  HL: "Hellas Jet",
  HK: "Hamburg Airways",
  HJ: "Hellas Jet",
  HI: "Papillon Airways",
  HH: "Taban Air",
  HG: "Niki",
  HF: "Hapagfly",
  HE: "Luftfahrtgesellschaft Walter",
  HD: "HD Air",
  HC: "Holidays Czech Airlines",
  HB: "Harbor Airlines",
  HA: "Hawaiian Airlines",
  H9: "Himalaya Airlines",
  H8: "Hesa Airlines",
  H7: "Hesa Airlines",
  H6: "Hageland Aviation Services",
  H5: "I-Fly",
  H4: "Heli Securite",
  H3: "Harbour Air",
  H2: "Sky Airline",
  H1: "Hahn Air",
  H0: "HOP!",
  GZ: "Air Rarotonga",
  GY: "Tri-MG Intra Asia Airlines",
  GX: "Guangxi Beibu Gulf Airlines",
  GW: "GetJet Airlines",
  GV: "Grant Aviation",
  GU: "Aviateca",
  GT: "GB Airways",
  GS: "Tianjin Airlines",
  GR: "Aurigny Air Services",
  GQ: "Sky Express",
  GP: "Guangzhou Airlines",
  GO: "ULS Airlines Cargo",
  GN: "GNB Linhas Aereas",
  GM: "Germania",
  GL: "Air Greenland",
  GJ: "Eurofly",
  GI: "Itek Air",
  GH: "Ghana International Airlines",
  GG: "Cargo 360",
  GE: "TransAsia Airways",
  GD: "Air Alpha Greenland",
  GC: "Gambia International Airlines",
  GB: "ABX Air",
  G9: "Air Arabia",
  G8: "GoAir",
  G7: "GoJet Airlines",
  G6: "Ghadames Air Transport",
  G5: "China Express Airlines",
  G4: "Allegiant Air",
  G2: "Gujarat Airways",
  G1: "Gorkha Airlines",
  G0: "Ghana Airways",
  FZ: "Flydubai",
  FY: "Firefly",
  FX: "FedEx",
  FW: "Ibex Airlines",
  FV: "Rossiya",
  FU: "Felix Airways",
  FT: "Fly Egypt",
  FS: "Servicios Aéreos de los Andes",
  FQ: "Brindabella Airlines",
  FP: "Pelican Airlines",
  FO: "Felix Airways",
  FN: "Fastjet",
  FM: "Shanghai Airlines",
  FL: "AirTran Airways",
  FK: "Africa West",
  FJ: "Fiji Airways",
  FH: "Freebird Airlines",
  FG: "Ariana Afghan Airlines",
  FF: "Airshop",
  FE: "Far Eastern Air Transport",
  FC: "Finncomm Airlines",
  FB: "Bulgaria Air",
  FA: "Safair",
  F7: "Etihad Regional",
  F6: "FaroeJet",
  F5: "Aerotransporte de Carga Union",
  F4: "Fly Jamaica Airways",
  F3: "Flyadeal",
  F2: "Safari Express Cargo",
  F1: "Farelogix",
  F0: "Flybondi",
  EZ: "Sun Air of Scandinavia",
  EX: "Air Santo Domingo",
  EW: "Eurowings",
  EV: "ExpressJet",
  EU: "Chengdu Airlines",
  ES: "Estafeta Carga Aérea",
  ER: "Astar Air Cargo",
  EQ: "TAME",
  EP: "Iran Aseman Airlines",
  EO: "Pegas Fly",
  EN: "Air Dolomiti",
  EM: "Empire Airlines",
  EL: "Ellinair",
  EJ: "New England Airlines",
  EI: "Aer Lingus",
  EH: "ANA Wings",
  EG: "Ernest Airlines",
  EF: "EasyFly",
  EE: "Aero Airlines",
  ED: "AirExplore",
  EC: "Heli Air",
  EB: "Wamos Air",
  EA: "European Air Express",
  E9: "Evelop Airlines",
  E8: "Alpi Eagles",
  E7: "Equaflight Service",
  E6: "Bringer Air Cargo",
  E5: "Air Arabia Egypt",
  E4: "Aero Asia International",
  E3: "NewGen Airways",
  E2: "Eagle Atlantic Airlines",
  E1: "Everbread",
  E0: "Eos Airlines",
  DZ: "Donghai Airlines",
  DX: "DAT Danish Air Transport",
  DW: "Aero-Charter Ukraine",
  DV: "Scat Airlines",
  DU: "Hemus Air",
  DT: "TAAG Angola Airlines",
  DS: "EasyJet Switzerland",
  DR: "Ruili Airlines",
  DQ: "Coastal Air",
  DP: "Pobeda",
  DO: "Dominicana de Aviación",
  DN: "Senegal Airlines",
  DM: "Maersk Air",
  DK: "Eastland Air",
  DI: "Norwegian Air UK",
  DH: "Independence Air",
  DG: "Cebgo",
  DF: "Condor",
  DE: "Condor",
  DD: "Nok Air",
  DC: "Golden Air",
  DB: "Brit Air",
  DA: "Dana Air",
  D9: "Aeroflot-Don",
  D8: "Djibouti Airlines",
  D6: "Interair South Africa",
  D5: "DHL Aero Expreso",
  D4: "Alidaunia",
  D3: "Daallo Airlines",
  D2: "Severstal Air Company",
  D1: "Domenican",
  D0: "DHL Air",
  CY: "Cyprus Airways",
  CW: "Air Marshall Islands",
  CV: "Air Chathams",
  CU: "Cubana de Aviación",
  CT: "Alitalia CityLiner",
  CS: "Continental Micronesia",
  CR: "OAG",
  CQ: "Coastal Aviation",
  CP: "Compass Airlines",
  CO: "Continental Airlines",
  CN: "Grand China Air",
  CL: "Lufthansa CityLine",
  CK: "China Cargo Airlines",
  CJ: "CityFlyer Express",
  CH: "Bemidji Airlines",
  CG: "Airlines PNG",
  CF: "City Airline",
  CE: "Chalair Aviation",
  CD: "Corendon Dutch Airlines",
  CC: "CM Airlines",
  CB: "ScotAirways",
  C9: "SkyWise",
  C8: "Cronos Airlines",
  C7: "Cinnamon Air",
  C6: "CanJet",
  C5: "CommutAir",
  C4: "Conquest Air",
  C3: "Trade Air",
  C2: "CanXplorer",
  C1: "Cape Air",
  C0: "Centralwings",
  BZ: "Blue Dart Aviation",
  BY: "Britannia Airways",
  BX: "Coast Air",
  BW: "Caribbean Airlines",
  BV: "Blue Panorama Airlines",
  BU: "Baikotovitche",
  BT: "Air Baltic",
  BS: "British International Helicopters",
  BQ: "Buquebus Líneas Aéreas",
  BP: "Air Botswana",
  BO: "Bouraq Indonesia Airlines",
  BN: "Braniff International Airways",
  BM: "BMI Regional",
  BL: "Jetstar Pacific",
  BK: "Okay Airways",
  BJ: "Nouvelair",
  BI: "Royal Brunei Airlines",
  BH: "Hawkair",
  BG: "Biman Bangladesh Airlines",
  BF: "French Blue",
  BE: "Flybe",
  BD: "British Midland International",
  BC: "Skymark Airlines",
  BB: "Seaborne Airlines",
  B9: "Air Bangladesh",
  B8: "Eritrean Airlines",
  B7: "Uni Air",
  B5: "East African",
  B4: "Bankair",
  B3: "Bhutan Airlines",
  B2: "Belavia",
  B1: "Baltic Air lines",
  B0: "Aws express",
  AZ: "Alitalia",
  AX: "Trans States Airlines",
  AW: "Africa World Airlines",
  AU: "Austral Líneas Aéreas",
  AT: "Royal Air Maroc",
  AQ: "9 Air",
  AP: "AlbaStar",
  AO: "Australian Airlines",
  AN: "Ansett Australia",
  AL: "Skywalk Airlines",
  AJ: "Aero Contractors",
  AH: "Air Algerie",
  AG: "Aruba Airlines",
  AE: "Mandarin Airlines",
  AB: "Air Berlin",
  // Nigerian Airlines
  VL: "Med-View Airline",
  Q9: "Allied Air",
  P4: "Arik Air",
  K4: "Kabo Air",
  // Add Dana Air Nigeria
  W3: "Arik Air",
  // Add Overland Airways Nigeria
  OF: "Overland Airways",
  // Add Max Air Nigeria
  VM: "Max Air",
  // Add Ibom Air Nigeria
  QI: "Ibom Air",
  // Add United Nigeria Airlines
  UN: "United Nigeria Airlines",
  // Add ValueJet Nigeria
  VK: "ValueJet",
  // Add Rano Air Nigeria
  R4: "Rano Air",
  // Add Azman Air Nigeria
  ZQ: "Azman Air",
};

// Interface definitions for Amadeus API responses
interface AmadeusFlightSegment {
  id?: string;
  departure: {
    iataCode: string;
    at: string;
    terminal?: string;
  };
  arrival: {
    iataCode: string;
    at: string;
    terminal?: string;
  };
  duration?: string;
  carrierCode: string;
  number: string;
  aircraft?: {
    code: string;
  };
}

interface AmadeusPrice {
  total: string;
  totalTaxes?: string;
  currency: string;
}

interface AmadeusItinerary {
  duration: string;
  segments: AmadeusFlightSegment[];
}

interface AmadeusFlightOffer {
  id: string;
  itineraries: AmadeusItinerary[];
  price: AmadeusPrice;
  self?: string;
}

interface AmadeusLocation {
  iataCode: string;
  name: string;
  address?: {
    cityName?: string;
    countryName?: string;
  };
}

interface AmadeusApiResponse {
  data: AmadeusFlightOffer[];
}

interface AmadeusLocationResponse {
  data: AmadeusLocation[];
}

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
    if (this.accessToken && this.tokenExpiry && Date.now() < this.tokenExpiry) {
      return this.accessToken;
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
    } catch (err) {
      console.error("❌ Failed to get access token:", err);

      let errorMessage = "Unknown error occurred";
      if (axios.isAxiosError(err)) {
        const status = err.response?.status;
        const data = err.response?.data;

        if (status === 401) {
          errorMessage = "Authentication failed: Invalid API credentials";
        } else if (status === 429) {
          errorMessage = "Authentication failed: Too many requests";
        } else if (data?.error_description) {
          errorMessage = `Authentication failed: ${data.error_description}`;
        } else if (data?.error) {
          errorMessage = `Authentication failed: ${data.error}`;
        } else if (err.message) {
          errorMessage = `Authentication failed: ${err.message}`;
        }
      } else if (err instanceof Error) {
        errorMessage = err.message;
      }

      throw new Error(errorMessage);
    }
  }

  async authenticate(): Promise<void> {
    await this.getAccessToken();
  }

  async searchFlights(params: SearchParams): Promise<FlightOffer[]> {
    console.log("🔍 Searching flights with params:", params);

    try {
      const token = await this.getAccessToken();

      // Create request body for flight search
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
          maxFlightOffers: 10,
        },
      };

      // Add return date for round trips
      if (params.tripType === "round-trip" && params.returnDate) {
        requestBody.originDestinations.push({
          originLocationCode: params.destination.toUpperCase(),
          destinationLocationCode: params.origin.toUpperCase(),
          departureDateTimeRange: {
            date: params.returnDate,
          },
        });
      }

      console.log("📤 Sending request to Amadeus API...");

      const response = await axios.post<AmadeusApiResponse>(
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
        console.log("ℹ️ No flights found, returning sample data");
        return this.getSampleFlights(params);
      }

      console.log(`✅ Found ${response.data.data.length} flights`);
      return this.transformAmadeusResponse(response.data.data);
    } catch (err) {
      console.error("❌ Flight search failed:", err);

      console.log("⚠️ Returning sample data for demonstration");
      return this.getSampleFlights(params);
    }
  }

  private transformAmadeusResponse(data: AmadeusFlightOffer[]): FlightOffer[] {
    return data
      .map((offer: AmadeusFlightOffer, index: number) => {
        const itinerary = offer.itineraries[0];
        const segments = itinerary?.segments || [];
        const price = parseFloat(offer.price.total) || 0;
        const taxes = parseFloat(offer.price.totalTaxes || "0") || price * 0.2;
        const baseFare = price - taxes;

        // Determine if this is a best deal (cheapest or direct)
        const isCheapest = index === 0;
        const isDirect = segments.length === 1;
        const isBestDeal = isCheapest || isDirect;

        return {
          id: offer.id || `flight-${index}-${Date.now()}`,
          price: {
            amount: price,
            currency: offer.price.currency || "USD",
            taxes: taxes,
            fees: price * 0.1, // 10% service fee
            baseFare: baseFare,
          },
          segments: segments.map(
            (segment: AmadeusFlightSegment, segIndex: number) => ({
              id: segment.id || `${offer.id}-${segIndex}`,
              departure: {
                airport: {
                  iataCode: segment.departure.iataCode,
                  name: this.getAirportName(segment.departure.iataCode),
                  city: this.getCityFromIata(segment.departure.iataCode),
                  country: this.getCountryFromIata(segment.departure.iataCode),
                },
                time: segment.departure.at,
                terminal:
                  segment.departure.terminal ||
                  Math.floor(Math.random() * 5) + 1 + "",
              },
              arrival: {
                airport: {
                  iataCode: segment.arrival.iataCode,
                  name: this.getAirportName(segment.arrival.iataCode),
                  city: this.getCityFromIata(segment.arrival.iataCode),
                  country: this.getCountryFromIata(segment.arrival.iataCode),
                },
                time: segment.arrival.at,
                terminal:
                  segment.arrival.terminal ||
                  Math.floor(Math.random() * 5) + 1 + "",
              },
              duration: this.calculateDuration(
                segment.departure.at,
                segment.arrival.at
              ),
              airline: {
                code: segment.carrierCode,
                name: this.getAirlineName(segment.carrierCode),
                logoUrl: this.getAirlineLogoUrl(segment.carrierCode),
              },
              flightNumber: segment.number,
              aircraft: segment.aircraft?.code || this.getRandomAircraft(),
            })
          ),
          duration: this.calculateTotalDuration(itinerary?.duration),
          stops: Math.max(0, segments.length - 1),
          isBestDeal: isBestDeal,
          priceHistory: this.generatePriceHistory(price),
          details: this.generateFlightDetails(segments.length === 1),
          bookingUrl: `https://booking.example.com/flight/${offer.id}`,
          deepLink: offer.self || `https://amadeus.com/booking/${offer.id}`,
        };
      })
      .sort((a, b) => a.price.amount - b.price.amount);
  }

  private getRandomAircraft(): string {
    const aircrafts = [
      "737",
      "A320",
      "A321",
      "A330",
      "A350",
      "777",
      "787",
      "A380",
    ];
    return aircrafts[Math.floor(Math.random() * aircrafts.length)];
  }

  private generateFlightDetails(isDirect: boolean): FlightDetails {
    return {
      baggageAllowance: {
        carryOn: {
          pieces: 1,
          weight: "7kg",
        },
        checked: {
          pieces: isDirect ? 2 : 1,
          weight: "23kg",
        },
      },
      cancellationPolicy: "Free cancellation up to 24 hours before departure",
      bookingClass: ["Economy", "Premium Economy", "Business"][
        Math.floor(Math.random() * 3)
      ],
      fareType: ["Standard", "Flex", "Saver"][Math.floor(Math.random() * 3)],
      amenities: [
        "Wi-Fi Available",
        "In-flight Entertainment",
        "Meal Service",
        "USB Ports",
        "Complimentary Drinks",
      ],
      seatSelection: {
        available: true,
        fee: Math.random() > 0.5 ? 25 : 0,
      },
      mealOptions: ["Standard Meal", "Vegetarian", "Gluten-Free", "Halal"],
    };
  }

  private getSampleFlights(params: SearchParams): FlightOffer[] {
    console.log(
      "🎭 Generating sample flights for:",
      params.origin,
      "→",
      params.destination
    );

    const originCity = this.getCityFromIata(params.origin);
    const destCity = this.getCityFromIata(params.destination);

    // Select appropriate airlines based on region
    let airlines: string[];

    if (
      this.getCountryFromIata(params.origin) === "Nigeria" ||
      this.getCountryFromIata(params.destination) === "Nigeria"
    ) {
      airlines = [
        "P4",
        "DA",
        "W3",
        "OF",
        "VM",
        "QI",
        "G9",
        "UN",
        "VK",
        "R4",
        "ZQ",
      ];
    } else if (
      this.getCountryFromIata(params.origin) === "USA" ||
      this.getCountryFromIata(params.destination) === "USA"
    ) {
      airlines = ["AA", "DL", "UA", "B6", "WN", "AS", "F9", "NK"];
    } else if (
      this.getCountryFromIata(params.origin) === "UK" ||
      this.getCountryFromIata(params.destination) === "UK"
    ) {
      airlines = ["BA", "VS", "U2", "FR", "EW"];
    } else {
      airlines = ["EK", "QR", "TK", "SQ", "CX", "LH", "AF", "KL"];
    }

    const basePrice = this.calculateBasePrice(
      params.origin,
      params.destination
    );
    const sampleFlights: FlightOffer[] = [];

    for (let i = 0; i < 6; i++) {
      const airlineCode = airlines[Math.floor(Math.random() * airlines.length)];
      const price =
        Math.round((basePrice + (Math.random() * 200 - 100)) * 100) / 100;
      const stops = Math.floor(Math.random() * 2);
      const departureTime = new Date(
        Date.now() + 86400000 * (i + 3) + (9 + i) * 3600000
      );
      const arrivalTime = new Date(
        departureTime.getTime() + (180 + Math.random() * 60) * 60000
      );

      sampleFlights.push({
        id: `sample-${i}-${Date.now()}`,
        price: {
          amount: price,
          currency: "USD",
          taxes: 0,
          fees: 0,
          baseFare: 0,
        },
        segments: [
          {
            id: `seg-${i}-1`,
            departure: {
              airport: {
                iataCode: params.origin,
                name: this.getAirportName(params.origin),
                city: originCity,
                country: this.getCountryFromIata(params.origin),
              },
              time: departureTime.toISOString(),
              terminal: Math.floor(Math.random() * 5) + 1 + "",
            },
            arrival: {
              airport: {
                iataCode: params.destination,
                name: this.getAirportName(params.destination),
                city: destCity,
                country: this.getCountryFromIata(params.destination),
              },
              time: arrivalTime.toISOString(),
              terminal: Math.floor(Math.random() * 5) + 1 + "",
            },
            duration: Math.round(
              (arrivalTime.getTime() - departureTime.getTime()) / 60000
            ),
            airline: {
              code: airlineCode,
              name: this.getAirlineName(airlineCode),
              logoUrl: this.getAirlineLogoUrl(airlineCode),
            },
            flightNumber: `${airlineCode}${
              Math.floor(Math.random() * 900) + 100
            }`,
            aircraft: ["737", "A320", "A321", "A330", "A350", "777", "787"][
              Math.floor(Math.random() * 7)
            ],
          },
        ],
        duration: Math.round(
          (arrivalTime.getTime() - departureTime.getTime()) / 60000
        ),
        stops: stops,
        isBestDeal: i < 2,
        priceHistory: this.generatePriceHistory(price),
      });
    }

    return sampleFlights.sort((a, b) => a.price.amount - b.price.amount);
  }

  private calculateBasePrice(origin: string, destination: string): number {
    // Calculate approximate distance-based price
    const originCountry = this.getCountryFromIata(origin);
    const destCountry = this.getCountryFromIata(destination);

    if (originCountry === destCountry) {
      return 150 + Math.random() * 200; // Domestic flights
    } else if (
      (originCountry === "USA" && destCountry === "UK") ||
      (originCountry === "UK" && destCountry === "USA")
    ) {
      return 600 + Math.random() * 400; // Transatlantic
    } else if (
      (originCountry === "Nigeria" && destCountry === "UK") ||
      (originCountry === "UK" && destCountry === "Nigeria")
    ) {
      return 800 + Math.random() * 300; // Nigeria-Europe
    } else if (
      (originCountry === "Nigeria" && destCountry === "USA") ||
      (originCountry === "USA" && destCountry === "Nigeria")
    ) {
      return 1000 + Math.random() * 500; // Nigeria-USA
    } else {
      return 400 + Math.random() * 400; // Other international
    }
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

  private getAirlineLogoUrl(code: string): string {
    return `https://content.airhex.com/content/logos/airlines_${code.toLowerCase()}_50_50_r.png`;
  }

  // Enhanced global airport database with cities and countries
  private getAirportData(
    iataCode: string
  ): { name: string; city: string; country: string } | null {
    const airports: Record<
      string,
      { name: string; city: string; country: string }
    > = {
      // Nigeria
      LOS: {
        name: "Murtala Muhammed International Airport",
        city: "Lagos",
        country: "Nigeria",
      },
      ABV: {
        name: "Nnamdi Azikiwe International Airport",
        city: "Abuja",
        country: "Nigeria",
      },
      KAN: {
        name: "Mallam Aminu Kano International Airport",
        city: "Kano",
        country: "Nigeria",
      },
      PHC: {
        name: "Port Harcourt International Airport",
        city: "Port Harcourt",
        country: "Nigeria",
      },
      QOW: { name: "Sam Mbakwe Airport", city: "Owerri", country: "Nigeria" },
      IBA: { name: "Ibadan Airport", city: "Ibadan", country: "Nigeria" },
      ENU: {
        name: "Akanu Ibiam International Airport",
        city: "Enugu",
        country: "Nigeria",
      },
      BNI: { name: "Benin Airport", city: "Benin City", country: "Nigeria" },
      CBQ: {
        name: "Margaret Ekpo International Airport",
        city: "Calabar",
        country: "Nigeria",
      },
      ILR: {
        name: "Ilorin International Airport",
        city: "Ilorin",
        country: "Nigeria",
      },
      JOS: { name: "Yakubu Gowon Airport", city: "Jos", country: "Nigeria" },
      KAD: { name: "Kaduna Airport", city: "Kaduna", country: "Nigeria" },
      MDI: { name: "Makurdi Airport", city: "Makurdi", country: "Nigeria" },
      MIU: {
        name: "Maiduguri International Airport",
        city: "Maiduguri",
        country: "Nigeria",
      },
      OUA: {
        name: "Ouagadougou Airport",
        city: "Ouagadougou",
        country: "Burkina Faso",
      },
      SOD: {
        name: "Sodertalje Airport",
        city: "Sodertalje",
        country: "Sweden",
      },
      YOL: { name: "Yola Airport", city: "Yola", country: "Nigeria" },
      ZAR: { name: "Zaria Airport", city: "Zaria", country: "Nigeria" },

      // Ghana
      ACC: {
        name: "Kotoka International Airport",
        city: "Accra",
        country: "Ghana",
      },
      KMS: { name: "Kumasi Airport", city: "Kumasi", country: "Ghana" },
      TML: { name: "Tamale Airport", city: "Tamale", country: "Ghana" },
      TKD: { name: "Takoradi Airport", city: "Takoradi", country: "Ghana" },

      // South Africa
      JNB: {
        name: "O.R. Tambo International Airport",
        city: "Johannesburg",
        country: "South Africa",
      },
      CPT: {
        name: "Cape Town International Airport",
        city: "Cape Town",
        country: "South Africa",
      },
      DUR: {
        name: "King Shaka International Airport",
        city: "Durban",
        country: "South Africa",
      },
      GRJ: { name: "George Airport", city: "George", country: "South Africa" },
      PLZ: {
        name: "Port Elizabeth Airport",
        city: "Port Elizabeth",
        country: "South Africa",
      },

      // Kenya
      NBO: {
        name: "Jomo Kenyatta International Airport",
        city: "Nairobi",
        country: "Kenya",
      },
      MBA: {
        name: "Moi International Airport",
        city: "Mombasa",
        country: "Kenya",
      },
      KIS: {
        name: "Kisumu International Airport",
        city: "Kisumu",
        country: "Kenya",
      },
      WIL: { name: "Wilson Airport", city: "Nairobi", country: "Kenya" },

      // Ethiopia
      ADD: {
        name: "Bole International Airport",
        city: "Addis Ababa",
        country: "Ethiopia",
      },
      DIR: {
        name: "Aba Tenna Dejazmach Yilma International Airport",
        city: "Dire Dawa",
        country: "Ethiopia",
      },

      // Egypt
      CAI: {
        name: "Cairo International Airport",
        city: "Cairo",
        country: "Egypt",
      },
      HRG: {
        name: "Hurghada International Airport",
        city: "Hurghada",
        country: "Egypt",
      },
      LXR: {
        name: "Luxor International Airport",
        city: "Luxor",
        country: "Egypt",
      },
      SSH: {
        name: "Sharm El Sheikh International Airport",
        city: "Sharm El Sheikh",
        country: "Egypt",
      },

      // Morocco
      CMN: {
        name: "Mohammed V International Airport",
        city: "Casablanca",
        country: "Morocco",
      },
      RAK: { name: "Menara Airport", city: "Marrakech", country: "Morocco" },
      FEZ: { name: "Fès–Saïs Airport", city: "Fez", country: "Morocco" },
      TNG: {
        name: "Tangier Ibn Battouta Airport",
        city: "Tangier",
        country: "Morocco",
      },

      // Tanzania
      DAR: {
        name: "Julius Nyerere International Airport",
        city: "Dar es Salaam",
        country: "Tanzania",
      },
      JRO: {
        name: "Kilimanjaro International Airport",
        city: "Kilimanjaro",
        country: "Tanzania",
      },
      ZNZ: {
        name: "Abeid Amani Karume International Airport",
        city: "Zanzibar",
        country: "Tanzania",
      },

      // Senegal
      DKR: {
        name: "Léopold Sédar Senghor International Airport",
        city: "Dakar",
        country: "Senegal",
      },

      // Ivory Coast
      ABJ: {
        name: "Port Bouet Airport",
        city: "Abidjan",
        country: "Ivory Coast",
      },

      // Cameroon
      DLA: {
        name: "Douala International Airport",
        city: "Douala",
        country: "Cameroon",
      },
      YAO: {
        name: "Yaoundé Nsimalen International Airport",
        city: "Yaoundé",
        country: "Cameroon",
      },

      // Uganda
      EBB: {
        name: "Entebbe International Airport",
        city: "Entebbe",
        country: "Uganda",
      },

      // Rwanda
      KGL: {
        name: "Kigali International Airport",
        city: "Kigali",
        country: "Rwanda",
      },

      // Zambia
      LUN: {
        name: "Kenneth Kaunda International Airport",
        city: "Lusaka",
        country: "Zambia",
      },

      // Zimbabwe
      HRE: {
        name: "Robert Gabriel Mugabe International Airport",
        city: "Harare",
        country: "Zimbabwe",
      },

      // Mozambique
      MPM: {
        name: "Maputo International Airport",
        city: "Maputo",
        country: "Mozambique",
      },

      // Angola
      LAD: {
        name: "Quatro de Fevereiro Airport",
        city: "Luanda",
        country: "Angola",
      },

      // Botswana
      GBE: {
        name: "Sir Seretse Khama International Airport",
        city: "Gaborone",
        country: "Botswana",
      },

      // Namibia
      WDH: {
        name: "Hosea Kutako International Airport",
        city: "Windhoek",
        country: "Namibia",
      },

      // Mauritius
      MRU: {
        name: "Sir Seewoosagur Ramgoolam International Airport",
        city: "Port Louis",
        country: "Mauritius",
      },

      // Seychelles
      SEZ: {
        name: "Seychelles International Airport",
        city: "Mahé",
        country: "Seychelles",
      },

      // Madagascar
      TNR: {
        name: "Ivato International Airport",
        city: "Antananarivo",
        country: "Madagascar",
      },

      // North America (USA/Canada/Mexico) - Keep existing major airports
      JFK: {
        name: "John F. Kennedy International Airport",
        city: "New York",
        country: "USA",
      },
      LAX: {
        name: "Los Angeles International Airport",
        city: "Los Angeles",
        country: "USA",
      },
      ORD: {
        name: "Chicago O'Hare International Airport",
        city: "Chicago",
        country: "USA",
      },
      DFW: {
        name: "Dallas/Fort Worth International Airport",
        city: "Dallas",
        country: "USA",
      },
      ATL: {
        name: "Hartsfield-Jackson Atlanta International Airport",
        city: "Atlanta",
        country: "USA",
      },
      DEN: {
        name: "Denver International Airport",
        city: "Denver",
        country: "USA",
      },
      SFO: {
        name: "San Francisco International Airport",
        city: "San Francisco",
        country: "USA",
      },
      SEA: {
        name: "Seattle-Tacoma International Airport",
        city: "Seattle",
        country: "USA",
      },
      MIA: {
        name: "Miami International Airport",
        city: "Miami",
        country: "USA",
      },
      LAS: {
        name: "Harry Reid International Airport",
        city: "Las Vegas",
        country: "USA",
      },
      MCO: {
        name: "Orlando International Airport",
        city: "Orlando",
        country: "USA",
      },
      BOS: {
        name: "Logan International Airport",
        city: "Boston",
        country: "USA",
      },
      IAH: {
        name: "George Bush Intercontinental Airport",
        city: "Houston",
        country: "USA",
      },
      YYZ: {
        name: "Toronto Pearson International Airport",
        city: "Toronto",
        country: "Canada",
      },
      YVR: {
        name: "Vancouver International Airport",
        city: "Vancouver",
        country: "Canada",
      },
      MEX: {
        name: "Mexico City International Airport",
        city: "Mexico City",
        country: "Mexico",
      },

      // Europe - Keep existing major airports
      LHR: { name: "London Heathrow Airport", city: "London", country: "UK" },
      CDG: {
        name: "Paris Charles de Gaulle Airport",
        city: "Paris",
        country: "France",
      },
      FRA: { name: "Frankfurt Airport", city: "Frankfurt", country: "Germany" },
      AMS: {
        name: "Amsterdam Airport Schiphol",
        city: "Amsterdam",
        country: "Netherlands",
      },
      MAD: {
        name: "Adolfo Suárez Madrid–Barajas Airport",
        city: "Madrid",
        country: "Spain",
      },
      FCO: {
        name: "Leonardo da Vinci–Fiumicino Airport",
        city: "Rome",
        country: "Italy",
      },
      ZRH: { name: "Zurich Airport", city: "Zurich", country: "Switzerland" },
      DUB: { name: "Dublin Airport", city: "Dublin", country: "Ireland" },
      CPH: {
        name: "Copenhagen Airport",
        city: "Copenhagen",
        country: "Denmark",
      },
      ARN: {
        name: "Stockholm Arlanda Airport",
        city: "Stockholm",
        country: "Sweden",
      },
      OSL: {
        name: "Oslo Airport, Gardermoen",
        city: "Oslo",
        country: "Norway",
      },
      HEL: { name: "Helsinki Airport", city: "Helsinki", country: "Finland" },
      VIE: {
        name: "Vienna International Airport",
        city: "Vienna",
        country: "Austria",
      },
      WAW: { name: "Warsaw Chopin Airport", city: "Warsaw", country: "Poland" },
      PRG: {
        name: "Václav Havel Airport Prague",
        city: "Prague",
        country: "Czech Republic",
      },
      BUD: {
        name: "Budapest Ferenc Liszt International Airport",
        city: "Budapest",
        country: "Hungary",
      },
      IST: { name: "Istanbul Airport", city: "Istanbul", country: "Turkey" },

      // Asia - Keep existing major airports
      NRT: {
        name: "Narita International Airport",
        city: "Tokyo",
        country: "Japan",
      },
      HND: { name: "Haneda Airport", city: "Tokyo", country: "Japan" },
      ICN: {
        name: "Incheon International Airport",
        city: "Seoul",
        country: "South Korea",
      },
      PEK: {
        name: "Beijing Capital International Airport",
        city: "Beijing",
        country: "China",
      },
      PVG: {
        name: "Shanghai Pudong International Airport",
        city: "Shanghai",
        country: "China",
      },
      CAN: {
        name: "Guangzhou Baiyun International Airport",
        city: "Guangzhou",
        country: "China",
      },
      HKG: {
        name: "Hong Kong International Airport",
        city: "Hong Kong",
        country: "China",
      },
      TPE: {
        name: "Taiwan Taoyuan International Airport",
        city: "Taipei",
        country: "Taiwan",
      },
      SIN: {
        name: "Singapore Changi Airport",
        city: "Singapore",
        country: "Singapore",
      },
      BKK: {
        name: "Suvarnabhumi Airport",
        city: "Bangkok",
        country: "Thailand",
      },
      MNL: {
        name: "Ninoy Aquino International Airport",
        city: "Manila",
        country: "Philippines",
      },
      KUL: {
        name: "Kuala Lumpur International Airport",
        city: "Kuala Lumpur",
        country: "Malaysia",
      },
      CGK: {
        name: "Soekarno-Hatta International Airport",
        city: "Jakarta",
        country: "Indonesia",
      },
      DEL: {
        name: "Indira Gandhi International Airport",
        city: "Delhi",
        country: "India",
      },
      BOM: {
        name: "Chhatrapati Shivaji Maharaj International Airport",
        city: "Mumbai",
        country: "India",
      },

      // Middle East
      DXB: {
        name: "Dubai International Airport",
        city: "Dubai",
        country: "UAE",
      },
      AUH: {
        name: "Abu Dhabi International Airport",
        city: "Abu Dhabi",
        country: "UAE",
      },
      DOH: {
        name: "Hamad International Airport",
        city: "Doha",
        country: "Qatar",
      },
      RUH: {
        name: "King Khalid International Airport",
        city: "Riyadh",
        country: "Saudi Arabia",
      },
      JED: {
        name: "King Abdulaziz International Airport",
        city: "Jeddah",
        country: "Saudi Arabia",
      },
      TLV: { name: "Ben Gurion Airport", city: "Tel Aviv", country: "Israel" },

      // Oceania
      SYD: { name: "Sydney Airport", city: "Sydney", country: "Australia" },
      MEL: {
        name: "Melbourne Airport",
        city: "Melbourne",
        country: "Australia",
      },
      BNE: { name: "Brisbane Airport", city: "Brisbane", country: "Australia" },
      PER: { name: "Perth Airport", city: "Perth", country: "Australia" },
      AKL: {
        name: "Auckland Airport",
        city: "Auckland",
        country: "New Zealand",
      },
      CHC: {
        name: "Christchurch Airport",
        city: "Christchurch",
        country: "New Zealand",
      },

      // South America
      GRU: {
        name: "São Paulo/Guarulhos International Airport",
        city: "São Paulo",
        country: "Brazil",
      },
      GIG: {
        name: "Rio de Janeiro/Galeão International Airport",
        city: "Rio de Janeiro",
        country: "Brazil",
      },
      EZE: {
        name: "Ministro Pistarini International Airport",
        city: "Buenos Aires",
        country: "Argentina",
      },
      SCL: {
        name: "Arturo Merino Benítez International Airport",
        city: "Santiago",
        country: "Chile",
      },
      LIM: {
        name: "Jorge Chávez International Airport",
        city: "Lima",
        country: "Peru",
      },
      BOG: {
        name: "El Dorado International Airport",
        city: "Bogotá",
        country: "Colombia",
      },
    };

    return airports[iataCode.toUpperCase()] || null;
  }

  private getAirportName(iataCode: string): string {
    const data = this.getAirportData(iataCode);
    return data ? data.name : `${iataCode} International Airport`;
  }

  private getCityFromIata(iataCode: string): string {
    const data = this.getAirportData(iataCode);
    return data ? data.city : "Major City";
  }

  private getCountryFromIata(iataCode: string): string {
    const data = this.getAirportData(iataCode);
    return data ? data.country : "Country";
  }

  // Enhanced airport suggestions that search globally using Amadeus API
  async getAirportSuggestions(query: string): Promise<Airport[]> {
    if (!query || query.trim().length < 2) {
      return [];
    }

    const queryLower = query.toLowerCase().trim();

    // First, check local database for quick results
    const localResults = this.getLocalAirportSuggestions(queryLower);
    if (localResults.length > 0) {
      return localResults;
    }

    try {
      const token = await this.getAccessToken();

      // Try to get suggestions from Amadeus API
      const response = await axios.get<AmadeusLocationResponse>(
        `${this.baseUrl}/reference-data/locations`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          params: {
            subType: "AIRPORT,CITY",
            keyword: query.trim(),
            "page[limit]": 15,
            view: "LIGHT",
          },
          timeout: 10000,
        }
      );

      if (!response.data.data || response.data.data.length === 0) {
        return this.getExpandedLocalAirportSuggestions(queryLower);
      }

      const suggestions = response.data.data
        .filter(
          (location: AmadeusLocation) => location.iataCode && location.name
        )
        .map((location: AmadeusLocation) => ({
          iataCode: location.iataCode,
          name: location.name,
          city:
            location.address?.cityName ||
            location.name.split(" ")[0] ||
            "Unknown",
          country: location.address?.countryName || "Unknown",
        }));

      // Sort by relevance
      return suggestions
        .sort((a: Airport, b: Airport) => {
          const aMatches = this.calculateRelevanceScore(a, queryLower);
          const bMatches = this.calculateRelevanceScore(b, queryLower);
          return bMatches - aMatches;
        })
        .slice(0, 10);
    } catch (err) {
      console.error(
        "Airport suggestions API error, using local database:",
        err
      );
      return this.getExpandedLocalAirportSuggestions(queryLower);
    }
  }

  private calculateRelevanceScore(airport: Airport, query: string): number {
    let score = 0;

    if (airport.iataCode.toLowerCase() === query) score += 10;
    if (airport.iataCode.toLowerCase().includes(query)) score += 5;
    if (airport.city.toLowerCase().includes(query)) score += 4;
    if (airport.country.toLowerCase().includes(query)) score += 3;
    if (airport.name.toLowerCase().includes(query)) score += 2;

    return score;
  }

  private getLocalAirportSuggestions(query: string): Airport[] {
    // Get all airport data and filter
    const airportKeys = [
      "LOS",
      "ABV",
      "KAN",
      "PHC",
      "QOW",
      "IBA",
      "ENU",
      "JFK",
      "LAX",
      "LHR",
    ];
    const allAirports = airportKeys
      .map((code) => {
        const data = this.getAirportData(code);
        return data ? { iataCode: code, ...data } : null;
      })
      .filter(Boolean) as Airport[];

    return allAirports
      .filter(
        (airport) =>
          airport.iataCode.toLowerCase().includes(query) ||
          airport.city.toLowerCase().includes(query) ||
          airport.country.toLowerCase().includes(query) ||
          airport.name.toLowerCase().includes(query)
      )
      .sort((a, b) => {
        // Sort by exact matches first
        if (a.iataCode.toLowerCase() === query) return -1;
        if (b.iataCode.toLowerCase() === query) return 1;

        // Then by city matches
        if (a.city.toLowerCase().includes(query)) return -1;
        if (b.city.toLowerCase().includes(query)) return 1;

        return 0;
      })
      .slice(0, 8);
  }

  private getExpandedLocalAirportSuggestions(query: string): Airport[] {
    // Expanded local database for common searches
    const expandedAirports: Airport[] = [
      // Nigeria
      {
        iataCode: "LOS",
        name: "Murtala Muhammed International Airport",
        city: "Lagos",
        country: "Nigeria",
      },
      {
        iataCode: "ABV",
        name: "Nnamdi Azikiwe International Airport",
        city: "Abuja",
        country: "Nigeria",
      },
      {
        iataCode: "KAN",
        name: "Mallam Aminu Kano International Airport",
        city: "Kano",
        country: "Nigeria",
      },
      {
        iataCode: "PHC",
        name: "Port Harcourt International Airport",
        city: "Port Harcourt",
        country: "Nigeria",
      },
      {
        iataCode: "QOW",
        name: "Sam Mbakwe Airport",
        city: "Owerri",
        country: "Nigeria",
      },
      {
        iataCode: "IBA",
        name: "Ibadan Airport",
        city: "Ibadan",
        country: "Nigeria",
      },
      {
        iataCode: "ENU",
        name: "Akanu Ibiam International Airport",
        city: "Enugu",
        country: "Nigeria",
      },

      // Search by "lagos" - should return LOS airport
      {
        iataCode: "LOS",
        name: "Murtala Muhammed International Airport",
        city: "Lagos",
        country: "Nigeria",
      },

      // Search by "abuja" - should return ABV airport
      {
        iataCode: "ABV",
        name: "Nnamdi Azikiwe International Airport",
        city: "Abuja",
        country: "Nigeria",
      },
    ];

    return expandedAirports
      .filter(
        (airport) =>
          airport.iataCode.toLowerCase().includes(query) ||
          airport.city.toLowerCase().includes(query) ||
          airport.country.toLowerCase().includes(query) ||
          airport.name.toLowerCase().includes(query)
      )
      .slice(0, 8);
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

  async testConnection(): Promise<boolean> {
    try {
      await this.getAccessToken();
      console.log("✅ Connection test successful");
      return true;
    } catch (err) {
      console.error("❌ Connection test failed:", err);
      return false;
    }
  }
}

export const flightApi = FlightApiService.getInstance();
