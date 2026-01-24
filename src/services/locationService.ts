// services/locationService.ts
import axios from "axios";

export const locationService = {
  // Get access token
  getAccessToken: async () => {
    const params = new URLSearchParams();
    params.append("grant_type", "client_credentials");
    params.append("client_id", process.env.NEXT_PUBLIC_AMADEUS_API_KEY!);
    params.append("client_secret", process.env.NEXT_PUBLIC_AMADEUS_API_SECRET!);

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

  // Search cities/airports by keyword
  searchLocations: async (keyword: string) => {
    try {
      const token = await locationService.getAccessToken();

      const response = await axios.get(
        "https://test.api.amadeus.com/v1/reference-data/locations",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          params: {
            subType: "CITY,AIRPORT",
            keyword,
            "page[limit]": 10,
            sort: "analytics.travelers.score",
            view: "FULL",
          },
        }
      );

      return response.data.data || [];
    } catch (error: any) {
      console.error(
        "Location search error:",
        error.response?.data || error.message
      );
      return [];
    }
  },

  // Get city code from city name (with fallback to major cities)
  getCityCode: async (cityName: string): Promise<string> => {
    try {
      // First try Amadeus API
      const locations = await locationService.searchLocations(cityName);

      if (locations.length > 0) {
        // Find a city location (not airport)
        const city = locations.find(
          (loc: any) =>
            loc.subType === "CITY" ||
            (loc.iataCode &&
              loc.address.cityName?.toLowerCase() === cityName.toLowerCase())
        );

        if (city) {
          return city.iataCode || city.address.cityCode;
        }

        // Fallback to first location's IATA code
        return locations[0].iataCode;
      }

      // Fallback to hardcoded mapping for common cities
      return getCityCodeFallback(cityName);
    } catch (error) {
      console.error("Failed to get city code:", error);
      return getCityCodeFallback(cityName);
    }
  },
};

// Fallback mapping for common cities
const getCityCodeFallback = (cityName: string): string => {
  const cityMap: Record<string, string> = {
    // United States
    "new york": "NYC",
    nyc: "NYC",
    "new york city": "NYC",
    "los angeles": "LAX",
    la: "LAX",
    chicago: "CHI",
    miami: "MIA",
    "las vegas": "LAS",
    "san francisco": "SFO",
    "san francisco bay area": "SFO",
    orlando: "MCO",
    seattle: "SEA",
    boston: "BOS",
    "washington dc": "WAS",
    washington: "WAS",
    atlanta: "ATL",
    dallas: "DFW",
    houston: "IAH",
    phoenix: "PHX",
    denver: "DEN",

    // Europe
    london: "LON",
    paris: "PAR",
    rome: "ROM",
    barcelona: "BCN",
    madrid: "MAD",
    amsterdam: "AMS",
    berlin: "BER",
    frankfurt: "FRA",
    munich: "MUC",
    zurich: "ZRH",
    vienna: "VIE",
    prague: "PRG",
    dublin: "DUB",
    brussels: "BRU",
    lisbon: "LIS",
    athens: "ATH",

    // Asia
    tokyo: "TYO",
    beijing: "BJS",
    shanghai: "SHA",
    "hong kong": "HKG",
    singapore: "SIN",
    bangkok: "BKK",
    seoul: "SEL",
    taipei: "TPE",
    mumbai: "BOM",
    delhi: "DEL",
    dubai: "DXB",
    "abu dhabi": "AUH",
    istanbul: "IST",

    // Australia
    sydney: "SYD",
    melbourne: "MEL",
    brisbane: "BNE",
    perth: "PER",

    // Canada
    toronto: "YYZ",
    vancouver: "YVR",
    montreal: "YUL",
    calgary: "YYC",
  };

  const normalizedCity = cityName.toLowerCase().trim();
  return cityMap[normalizedCity] || "";
};
