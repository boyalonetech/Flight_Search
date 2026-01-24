import React from "react";
import { useFlightStore } from "../../store/flightStore";
import { Filter, X } from "lucide-react";

export const FlightFilters: React.FC = () => {
  const { filters, setFilters, flights, resetFilters } = useFlightStore();

  const airlines = Array.from(
    new Set(
      flights.flatMap((flight) =>
        flight.segments.map((segment) => segment.airline.name)
      )
    )
  );

  const maxPrice = Math.max(...flights.map((f) => f.price.amount), 5000);
  const maxDuration = Math.max(...flights.map((f) => f.duration), 1440);

  const stopOptions = [
    { value: 0, label: "Non-stop" },
    { value: 1, label: "1 stop" },
    { value: 2, label: "2+ stops" },
  ];

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-text-primary flex items-center space-x-2">
          <Filter className="h-5 w-5" />
          <span>Filters</span>
        </h2>
        <button
          onClick={resetFilters}
          className="text-sm text-text-secondary hover:text-primary flex items-center space-x-1"
        >
          <X className="h-4 w-4" />
          <span>Clear all</span>
        </button>
      </div>

      <div className="space-y-6">
        {/* Price Range */}
        <div>
          <h3 className="text-sm font-medium text-text-primary mb-3">
            Price Range
          </h3>
          <div className="px-2">
            <input
              type="range"
              min="0"
              max={maxPrice}
              value={filters.maxPrice}
              onChange={(e) =>
                setFilters({ maxPrice: parseInt(e.target.value) })
              }
              className="w-full h-2 bg-surface rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between mt-2 text-sm text-text-secondary">
              <span>${filters.minPrice}</span>
              <span>${filters.maxPrice}</span>
            </div>
          </div>
        </div>

        {/* Stops */}
        <div>
          <h3 className="text-sm font-medium text-text-primary mb-3">Stops</h3>
          <div className="space-y-2">
            {stopOptions.map((stop) => (
              <label
                key={stop.value}
                className="flex items-center space-x-3 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={filters.stops.includes(stop.value)}
                  onChange={(e) => {
                    const newStops = e.target.checked
                      ? [...filters.stops, stop.value]
                      : filters.stops.filter((s) => s !== stop.value);
                    setFilters({ stops: newStops });
                  }}
                  className="h-4 w-4 text-primary border-border rounded focus:ring-primary"
                />
                <span className="text-sm text-text-primary">{stop.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Airlines */}
        {airlines.length > 0 && (
          <div>
            <h3 className="text-sm font-medium text-text-primary mb-3">
              Airlines
            </h3>
            <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
              {airlines.map((airline) => (
                <label
                  key={airline}
                  className="flex items-center space-x-3 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={filters.airlines.includes(airline)}
                    onChange={(e) => {
                      const newAirlines = e.target.checked
                        ? [...filters.airlines, airline]
                        : filters.airlines.filter((a) => a !== airline);
                      setFilters({ airlines: newAirlines });
                    }}
                    className="h-4 w-4 text-primary border-border rounded focus:ring-primary"
                  />
                  <span className="text-sm text-text-primary">{airline}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        {/* Duration */}
        <div>
          <h3 className="text-sm font-medium text-text-primary mb-3">
            Duration (hours)
          </h3>
          <div className="px-2">
            <input
              type="range"
              min="0"
              max={Math.ceil(maxDuration / 60)}
              value={Math.ceil(filters.duration.max / 60)}
              onChange={(e) =>
                setFilters({
                  duration: {
                    ...filters.duration,
                    max: parseInt(e.target.value) * 60,
                  },
                })
              }
              className="w-full h-2 bg-surface rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between mt-2 text-sm text-text-secondary">
              <span>0h</span>
              <span>{Math.ceil(filters.duration.max / 60)}h</span>
            </div>
          </div>
        </div>

        {/* Departure Time */}
        <div>
          <h3 className="text-sm font-medium text-text-primary mb-3">
            Departure Time
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-text-secondary mb-1">
                From
              </label>
              <input
                type="time"
                value={filters.departureTime.start}
                onChange={(e) =>
                  setFilters({
                    departureTime: {
                      ...filters.departureTime,
                      start: e.target.value,
                    },
                  })
                }
                className="w-full px-3 py-2 border border-border rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-text-secondary mb-1">
                To
              </label>
              <input
                type="time"
                value={filters.departureTime.end}
                onChange={(e) =>
                  setFilters({
                    departureTime: {
                      ...filters.departureTime,
                      end: e.target.value,
                    },
                  })
                }
                className="w-full px-3 py-2 border border-border rounded-lg text-sm"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
