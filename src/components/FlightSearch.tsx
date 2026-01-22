import React, { useState, useEffect } from "react";
import { useFlightStore } from "../store/flightStore";
import { flightApi } from "../services/flightApi";
import { Search, Users, Calendar, ChevronDown, Plane } from "lucide-react";
import { Airport } from "@/types";

export const FlightSearch: React.FC = () => {
  const { searchParams, setSearchParams, setLoading, setError, setFlights } =
    useFlightStore();
  const [originSuggestions, setOriginSuggestions] = useState<Airport[]>([]);
  const [destinationSuggestions, setDestinationSuggestions] = useState<
    Airport[]
  >([]);
  const [showPassengers, setShowPassengers] = useState(false);
  const [showCabinClass, setShowCabinClass] = useState(false);

  const cabinClasses = [
    { value: "economy", label: "Economy" },
    { value: "premium_economy", label: "Premium Economy" },
    { value: "business", label: "Business" },
    { value: "first", label: "First Class" },
  ];

  const handleSearch = async () => {
    if (!searchParams.origin || !searchParams.destination) {
      setError("Please enter origin and destination");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await flightApi.authenticate();
      const flights = await flightApi.searchFlights(searchParams);
      setFlights(flights);
    } catch (err) {
      setError("Failed to search flights. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleOriginChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchParams({ origin: value });

    if (value.length >= 2) {
      const suggestions = await flightApi.getAirportSuggestions(value);
      setOriginSuggestions(suggestions);
    } else {
      setOriginSuggestions([]);
    }
  };

  const handleDestinationChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const value = e.target.value;
    setSearchParams({ destination: value });

    if (value.length >= 2) {
      const suggestions = await flightApi.getAirportSuggestions(value);
      setDestinationSuggestions(suggestions);
    } else {
      setDestinationSuggestions([]);
    }
  };

  const selectAirport = (airport: Airport, type: "origin" | "destination") => {
    setSearchParams({ [type]: airport.iataCode });
    if (type === "origin") {
      setOriginSuggestions([]);
    } else {
      setDestinationSuggestions([]);
    }
  };

  return (
    <div className="p-6">
      <h2 className="text-lg font-semibold text-text-primary mb-4">
        Search Flights
      </h2>

      <div className="space-y-4">
        {/* Trip Type */}
        <div className="flex space-x-2">
          {(["one-way", "round-trip"] as const).map((type) => (
            <button
              key={type}
              onClick={() => setSearchParams({ tripType: type })}
              className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
                searchParams.tripType === type
                  ? "bg-primary text-white"
                  : "bg-surface text-text-secondary hover:bg-border"
              }`}
            >
              {type.replace("-", " ").toUpperCase()}
            </button>
          ))}
        </div>

        {/* Origin & Destination */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <label className="block text-sm font-medium text-text-secondary mb-1">
              From
            </label>
            <div className="relative">
              <Plane className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-text-secondary" />
              <input
                type="text"
                value={searchParams.origin}
                onChange={handleOriginChange}
                placeholder="City or airport"
                className="w-full pl-10 pr-4 py-3 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>
            {originSuggestions.length > 0 && (
              <div className="absolute z-10 w-full mt-1 bg-white border border-border rounded-lg shadow-lg">
                {originSuggestions.map((airport) => (
                  <button
                    key={airport.iataCode}
                    onClick={() => selectAirport(airport, "origin")}
                    className="w-full text-left px-4 py-2 hover:bg-surface transition-colors"
                  >
                    <div className="font-medium">{airport.iataCode}</div>
                    <div className="text-sm text-text-secondary">
                      {airport.city}, {airport.country}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="relative">
            <label className="block text-sm font-medium text-text-secondary mb-1">
              To
            </label>
            <div className="relative">
              <Plane className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-text-secondary rotate-45" />
              <input
                type="text"
                value={searchParams.destination}
                onChange={handleDestinationChange}
                placeholder="City or airport"
                className="w-full pl-10 pr-4 py-3 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>
            {destinationSuggestions.length > 0 && (
              <div className="absolute z-10 w-full mt-1 bg-white border border-border rounded-lg shadow-lg">
                {destinationSuggestions.map((airport) => (
                  <button
                    key={airport.iataCode}
                    onClick={() => selectAirport(airport, "destination")}
                    className="w-full text-left px-4 py-2 hover:bg-surface transition-colors"
                  >
                    <div className="font-medium">{airport.iataCode}</div>
                    <div className="text-sm text-text-secondary">
                      {airport.city}, {airport.country}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Dates */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1">
              Departure Date
            </label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-text-secondary" />
              <input
                type="date"
                value={searchParams.departureDate}
                onChange={(e) =>
                  setSearchParams({ departureDate: e.target.value })
                }
                min={new Date().toISOString().split("T")[0]}
                className="w-full pl-10 pr-4 py-3 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>
          </div>

          {searchParams.tripType === "round-trip" && (
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1">
                Return Date
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-text-secondary" />
                <input
                  type="date"
                  value={searchParams.returnDate || ""}
                  onChange={(e) =>
                    setSearchParams({ returnDate: e.target.value })
                  }
                  min={searchParams.departureDate}
                  className="w-full pl-10 pr-4 py-3 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
            </div>
          )}
        </div>

        {/* Passengers & Cabin Class */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <label className="block text-sm font-medium text-text-secondary mb-1">
              Passengers
            </label>
            <button
              onClick={() => setShowPassengers(!showPassengers)}
              className="w-full flex items-center justify-between px-4 py-3 border border-border rounded-lg hover:bg-surface transition-colors"
            >
              <div className="flex items-center space-x-2">
                <Users className="h-5 w-5 text-text-secondary" />
                <span>
                  {searchParams.passengers.adults} Adult
                  {searchParams.passengers.children > 0 &&
                    `, ${searchParams.passengers.children} Child`}
                  {searchParams.passengers.infants > 0 &&
                    `, ${searchParams.passengers.infants} Infant`}
                </span>
              </div>
              <ChevronDown className="h-5 w-5 text-text-secondary" />
            </button>

            {showPassengers && (
              <div className="absolute z-10 w-full mt-1 bg-white border border-border rounded-lg shadow-lg p-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-text-primary">
                      Adults (12+)
                    </span>
                    <div className="flex items-center space-x-3">
                      <button
                        onClick={() => {
                          const newAdults = Math.max(
                            1,
                            searchParams.passengers.adults - 1
                          );
                          setSearchParams({
                            passengers: {
                              ...searchParams.passengers,
                              adults: newAdults,
                            },
                          });
                        }}
                        className="h-8 w-8 flex items-center justify-center border border-border rounded-lg hover:bg-surface"
                      >
                        -
                      </button>
                      <span className="w-8 text-center">
                        {searchParams.passengers.adults}
                      </span>
                      <button
                        onClick={() => {
                          setSearchParams({
                            passengers: {
                              ...searchParams.passengers,
                              adults: searchParams.passengers.adults + 1,
                            },
                          });
                        }}
                        className="h-8 w-8 flex items-center justify-center border border-border rounded-lg hover:bg-surface"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-text-primary">
                      Children (2-11)
                    </span>
                    <div className="flex items-center space-x-3">
                      <button
                        onClick={() => {
                          const newChildren = Math.max(
                            0,
                            searchParams.passengers.children - 1
                          );
                          setSearchParams({
                            passengers: {
                              ...searchParams.passengers,
                              children: newChildren,
                            },
                          });
                        }}
                        className="h-8 w-8 flex items-center justify-center border border-border rounded-lg hover:bg-surface"
                      >
                        -
                      </button>
                      <span className="w-8 text-center">
                        {searchParams.passengers.children}
                      </span>
                      <button
                        onClick={() => {
                          setSearchParams({
                            passengers: {
                              ...searchParams.passengers,
                              children: searchParams.passengers.children + 1,
                            },
                          });
                        }}
                        className="h-8 w-8 flex items-center justify-center border border-border rounded-lg hover:bg-surface"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-text-primary">
                      Infants (0-2)
                    </span>
                    <div className="flex items-center space-x-3">
                      <button
                        onClick={() => {
                          const newInfants = Math.max(
                            0,
                            searchParams.passengers.infants - 1
                          );
                          setSearchParams({
                            passengers: {
                              ...searchParams.passengers,
                              infants: newInfants,
                            },
                          });
                        }}
                        className="h-8 w-8 flex items-center justify-center border border-border rounded-lg hover:bg-surface"
                      >
                        -
                      </button>
                      <span className="w-8 text-center">
                        {searchParams.passengers.infants}
                      </span>
                      <button
                        onClick={() => {
                          setSearchParams({
                            passengers: {
                              ...searchParams.passengers,
                              infants: searchParams.passengers.infants + 1,
                            },
                          });
                        }}
                        className="h-8 w-8 flex items-center justify-center border border-border rounded-lg hover:bg-surface"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="relative">
            <label className="block text-sm font-medium text-text-secondary mb-1">
              Cabin Class
            </label>
            <button
              onClick={() => setShowCabinClass(!showCabinClass)}
              className="w-full flex items-center justify-between px-4 py-3 border border-border rounded-lg hover:bg-surface transition-colors"
            >
              <span className="capitalize">
                {searchParams.cabinClass.replace("_", " ")}
              </span>
              <ChevronDown className="h-5 w-5 text-text-secondary" />
            </button>

            {showCabinClass && (
              <div className="absolute z-10 w-full mt-1 bg-white border border-border rounded-lg shadow-lg">
                {cabinClasses.map((cabin) => (
                  <button
                    key={cabin.value}
                    onClick={() => {
                      setSearchParams({ cabinClass: cabin.value as any });
                      setShowCabinClass(false);
                    }}
                    className={`w-full text-left px-4 py-2 hover:bg-surface transition-colors ${
                      searchParams.cabinClass === cabin.value
                        ? "bg-primary/10 text-primary"
                        : ""
                    }`}
                  >
                    {cabin.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Search Button */}
        <button
          onClick={handleSearch}
          disabled={!searchParams.origin || !searchParams.destination}
          className="w-full flex items-center justify-center space-x-2 py-3 bg-primary text-white rounded-lg font-medium hover:bg-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Search className="h-5 w-5" />
          <span>Search Flights</span>
        </button>
      </div>
    </div>
  );
};
