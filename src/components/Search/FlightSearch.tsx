import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
} from "react";
import { useFlightStore } from "../../store/flightStore";
import { flightApi } from "../../services/flightApi";
import {
  Search,
  Users,
  Calendar,
  ChevronDown,
  Plane,
  Loader,
  X,
  MapPin,
  Globe,
  Building,
  Navigation,
  ArrowUp,
  ArrowDown,
  ChevronRight,
  Filter as FilterIcon,
  
  DollarSign,
  Clock as ClockIcon,
  Hash,
  Sunrise,
  StopCircle,
  Pause,
  PauseCircle,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import type { FlightOffer, SearchFilters, SearchParams } from "@/types";

interface Location {
  iataCode: string;
  name: string;
  city: string;
  country: string;
  type: "AIRPORT" | "CITY" | "REGION";
}

interface PassengerCounts {
  adults: number;
  children: number;
  infants: number;
}

// Update TripSearchParams to match SearchParams from store
type TripSearchParams = SearchParams;

// ====================== FIXED BOTTOM SHEET CONTAINER ======================
const BottomSheetContainer = React.memo(
  ({
    children,
    onClose,
    maxHeight = "85vh",
  }: {
    children: React.ReactNode;
    onClose: () => void;
    maxHeight?: string;
  }) => {
    const sheetRef = useRef<HTMLDivElement>(null);
    const isDraggingRef = useRef(false);

    // Handle click/touch outside - FIXED
    useEffect(() => {
      const handleEventOutside = (event: MouseEvent | TouchEvent) => {
        // Prevent closing if we're dragging or if event is from inside sheet
        if (isDraggingRef.current) return;

        if (
          sheetRef.current &&
          !sheetRef.current.contains(event.target as Node)
        ) {
          event.preventDefault();
          event.stopPropagation();
          onClose();
        }
      };

      const handleEscape = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          onClose();
        }
      };

      // Use capture phase to intercept events early
      document.addEventListener("mousedown", handleEventOutside, {
        capture: true,
      });
      document.addEventListener("touchstart", handleEventOutside, {
        capture: true,
      });
      document.addEventListener("keydown", handleEscape, { capture: true });

      // Prevent body scroll
      const originalOverflow = document.body.style.overflow;
      const originalTouchAction = document.body.style.touchAction;
      document.body.style.overflow = "hidden";
      document.body.style.touchAction = "none";

      return () => {
        document.removeEventListener("mousedown", handleEventOutside, {
          capture: true,
        });
        document.removeEventListener("touchstart", handleEventOutside, {
          capture: true,
        });
        document.removeEventListener("keydown", handleEscape, {
          capture: true,
        });
        document.body.style.overflow = originalOverflow;
        document.body.style.touchAction = originalTouchAction;
      };
    }, [onClose]);

    return (
      <>
        {/* Backdrop - FIXED: Only responds to direct clicks */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-40 bg-black/50"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onClose();
          }}
        />

        {/* Sheet - FIXED: Stop ALL event propagation */}
        <motion.div
          ref={sheetRef}
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          transition={{ type: "spring", damping: 25, stiffness: 200 }}
          className="fixed bottom-0 left-0 right-0 z-50 bg-white rounded-t-3xl shadow-2xl overflow-hidden"
          style={{ maxHeight }}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
          onMouseDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
          onTouchStart={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
        >
          {/* Handle - FIXED: Prevent dragging from closing */}
          <div
            className="pt-4 pb-2 flex justify-center"
            onMouseDown={() => (isDraggingRef.current = true)}
            onMouseUp={() =>
              setTimeout(() => (isDraggingRef.current = false), 100)
            }
            onTouchStart={() => (isDraggingRef.current = true)}
            onTouchEnd={() =>
              setTimeout(() => (isDraggingRef.current = false), 100)
            }
          >
            <div className="h-1.5 w-16 bg-gray-300 rounded-full" />
          </div>
          {children}
        </motion.div>
      </>
    );
  }
);

// ====================== FILTERS-SPECIFIC BOTTOM SHEET CONTAINER ======================
const FiltersBottomSheetContainer = React.memo(
  ({
    children,
    onClose,
    maxHeight = "85vh",
  }: {
    children: React.ReactNode;
    onClose: () => void;
    maxHeight?: string;
  }) => {
    const sheetRef = useRef<HTMLDivElement>(null);
    const isDraggingRef = useRef(false);

    // Handle click/touch outside - FIXED
    useEffect(() => {
      const handleEventOutside = (event: MouseEvent | TouchEvent) => {
        // Prevent closing if we're dragging or if event is from inside sheet
        if (isDraggingRef.current) return;

        if (
          sheetRef.current &&
          !sheetRef.current.contains(event.target as Node)
        ) {
          event.preventDefault();
          event.stopPropagation();
          onClose();
        }
      };

      const handleEscape = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          onClose();
        }
      };

      // Use capture phase to intercept events early
      document.addEventListener("mousedown", handleEventOutside, {
        capture: true,
      });
      document.addEventListener("touchstart", handleEventOutside, {
        capture: true,
      });
      document.addEventListener("keydown", handleEscape, { capture: true });

      // Prevent body scroll
      const originalOverflow = document.body.style.overflow;
      const originalTouchAction = document.body.style.touchAction;
      document.body.style.overflow = "hidden";
      document.body.style.touchAction = "none";

      return () => {
        document.removeEventListener("mousedown", handleEventOutside, {
          capture: true,
        });
        document.removeEventListener("touchstart", handleEventOutside, {
          capture: true,
        });
        document.removeEventListener("keydown", handleEscape, {
          capture: true,
        });
        document.body.style.overflow = originalOverflow;
        document.body.style.touchAction = originalTouchAction;
      };
    }, [onClose]);

    return (
      <>
        {/* Backdrop - FIXED: Only responds to direct clicks */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-40 bg-black/50"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onClose();
          }}
        />

        {/* Sheet - MODIFIED FOR FILTERS: Allow form element interactions */}
        <motion.div
          ref={sheetRef}
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          transition={{ type: "spring", damping: 25, stiffness: 200 }}
          className="fixed bottom-0 left-0 right-0 z-50 bg-white rounded-t-3xl shadow-2xl overflow-hidden"
          style={{ maxHeight }}
        >
          {/* Handle - FIXED: Prevent dragging from closing */}
          <div
            className="pt-4 pb-2 flex justify-center"
            onMouseDown={() => (isDraggingRef.current = true)}
            onMouseUp={() =>
              setTimeout(() => (isDraggingRef.current = false), 100)
            }
            onTouchStart={() => (isDraggingRef.current = true)}
            onTouchEnd={() =>
              setTimeout(() => (isDraggingRef.current = false), 100)
            }
          >
            <div className="h-1.5 w-16 bg-gray-300 rounded-full" />
          </div>
          {children}
        </motion.div>
      </>
    );
  }
);

// ====================== MEMOIZED MODAL COMPONENTS ======================
const LocationBottomSheet = React.memo(
  ({
    type,
    onClose,
    searchParams,
    originSuggestions,
    destinationSuggestions,
    fetchingOrigin,
    fetchingDestination,
    handleOriginChange,
    handleDestinationChange,
    selectLocation,
    getLocationColor,
    getLocationIcon,
  }: {
    type: "origin" | "destination";
    onClose: () => void;
    searchParams: TripSearchParams;
    originSuggestions: Location[];
    destinationSuggestions: Location[];
    fetchingOrigin: boolean;
    fetchingDestination: boolean;
    handleOriginChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    handleDestinationChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    selectLocation: (
      location: Location,
      type: "origin" | "destination"
    ) => void;
    getLocationColor: (type: "AIRPORT" | "CITY" | "REGION") => string;
    getLocationIcon: (type: "AIRPORT" | "CITY" | "REGION") => React.ReactNode;
  }) => {
    const suggestions =
      type === "origin" ? originSuggestions : destinationSuggestions;
    const value =
      type === "origin" ? searchParams.origin : searchParams.destination;
    const fetching = type === "origin" ? fetchingOrigin : fetchingDestination;

    const handleSelect = useCallback(
      (location: Location) => {
        selectLocation(location, type);
        onClose();
      },
      [selectLocation, type, onClose]
    );

    return (
      <BottomSheetContainer onClose={onClose}>
        {/* Header */}
        <div className="px-6 pb-4 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                {type === "origin" ? "From" : "To"}
              </h2>
              <p className="text-sm text-gray-500">
                Enter airport, city, or region
              </p>
            </div>
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onClose();
              }}
              className="p-2 rounded-full hover:bg-gray-100 transition-colors"
              aria-label="Close location selector"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Search Input - FIXED: Prevent form submission */}
          <div className="mt-4 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              value={value}
              onChange={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (type === "origin") {
                  handleOriginChange(e);
                } else {
                  handleDestinationChange(e);
                }
              }}
              placeholder="e.g., JFK, London, Tokyo..."
              className="w-full pl-10 pr-10 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-lg"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  e.stopPropagation();
                }
              }}
            />
            {fetching && (
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                <Loader className="h-5 w-5 text-gray-400 animate-spin" />
              </div>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="px-6 py-4 overflow-y-auto max-h-[60vh]">
          {suggestions.length > 0 ? (
            <div className="space-y-2">
              {suggestions.map((location) => (
                <button
                  key={`${location.iataCode}-${location.type}`}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleSelect(location);
                  }}
                  className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors text-left"
                >
                  <div
                    className={`h-10 w-10 rounded-lg flex items-center justify-center ${getLocationColor(
                      location.type
                    )}`}
                  >
                    {getLocationIcon(location.type)}
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-gray-900">
                      {location.iataCode}
                    </div>
                    <div className="text-sm text-gray-600">{location.name}</div>
                    <div className="text-xs text-gray-500">
                      {location.city}, {location.country}
                    </div>
                  </div>
                  <ChevronRight className="h-5 w-5 text-gray-400" />
                </button>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <MapPin className="h-12 w-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">
                {value ? "No results found" : "Start typing to search"}
              </p>
            </div>
          )}
        </div>
      </BottomSheetContainer>
    );
  }
);

const PassengerBottomSheet = React.memo(
  ({
    onClose,
    searchParams,
    setSearchParams,
  }: {
    onClose: () => void;
    searchParams: TripSearchParams;
    setSearchParams: (params: Partial<SearchParams>) => void;
  }) => {
    const passengerTypes = useMemo(
      () => [
        {
          key: "adults" as const,
          label: "Adults",
          description: "12+ years",
          icon: "👤",
          value: searchParams.passengers.adults,
          min: 1,
        },
        {
          key: "children" as const,
          label: "Children",
          description: "2-11 years",
          icon: "👧",
          value: searchParams.passengers.children,
          min: 0,
        },
        {
          key: "infants" as const,
          label: "Infants",
          description: "Under 2 years",
          icon: "👶",
          value: searchParams.passengers.infants,
          min: 0,
          max: searchParams.passengers.adults,
        },
      ],
      [searchParams.passengers]
    );

    const handleChange = useCallback(
      (key: keyof PassengerCounts, delta: number) => {
        const currentValue = searchParams.passengers[key];
        const min = key === "adults" ? 1 : 0;
        const max =
          key === "infants" ? searchParams.passengers.adults : undefined;

        let newValue = currentValue + delta;
        if (newValue < min) newValue = min;
        if (max !== undefined && newValue > max) newValue = max;

        setSearchParams({
          passengers: {
            ...searchParams.passengers,
            [key]: newValue,
          },
        });
      },
      [searchParams.passengers, setSearchParams]
    );

    return (
      <BottomSheetContainer onClose={onClose}>
        {/* Header */}
        <div className="px-6 pb-4 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Passengers</h2>
              <p className="text-sm text-gray-500">
                Select number of travelers
              </p>
            </div>
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onClose();
              }}
              className="p-2 rounded-full hover:bg-gray-100 transition-colors"
              aria-label="Close passenger selector"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="px-6 py-4 space-y-6">
          {passengerTypes.map(
            ({ key, label, description, icon, value, min }) => (
              <div key={key} className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 bg-gray-100 rounded-xl flex items-center justify-center text-2xl">
                    {icon}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{label}</p>
                    <p className="text-sm text-gray-500">{description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleChange(key, -1);
                    }}
                    className="h-10 w-10 flex items-center justify-center border-2 border-gray-200 rounded-xl hover:bg-gray-50 disabled:opacity-30 text-xl transition-colors"
                    disabled={value <= min}
                    aria-label={`Decrease ${label}`}
                  >
                    -
                  </button>
                  <span className="w-10 text-center font-bold text-2xl text-gray-900">
                    {value}
                  </span>
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleChange(key, 1);
                    }}
                    className="h-10 w-10 flex items-center justify-center border-2 border-gray-200 rounded-xl hover:bg-gray-50 text-xl disabled:opacity-30 transition-colors"
                    disabled={
                      key === "infants" &&
                      value >= searchParams.passengers.adults
                    }
                    aria-label={`Increase ${label}`}
                  >
                    +
                  </button>
                </div>
              </div>
            )
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-100">
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onClose();
            }}
            className="w-full py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors"
          >
            Done
          </button>
        </div>
      </BottomSheetContainer>
    );
  }
);

const CabinClassBottomSheet = React.memo(
  ({
    onClose,
    searchParams,
    setSearchParams,
    cabinClasses,
  }: {
    onClose: () => void;
    searchParams: TripSearchParams;
    setSearchParams: (params: Partial<SearchParams>) => void;
    cabinClasses: Array<{ value: string; label: string; icon: string }>;
  }) => {
    const handleSelect = useCallback(
      (value: string) => {
        setSearchParams({ cabinClass: value });
        onClose();
      },
      [setSearchParams, onClose]
    );

    return (
      <BottomSheetContainer onClose={onClose}>
        {/* Header */}
        <div className="px-6 pb-4 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Cabin Class</h2>
              <p className="text-sm text-gray-500">
                Select your preferred class
              </p>
            </div>
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onClose();
              }}
              className="p-2 rounded-full hover:bg-gray-100 transition-colors"
              aria-label="Close cabin class selector"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="px-6 py-4 space-y-2">
          {cabinClasses.map((cabin) => (
            <button
              key={cabin.value}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleSelect(cabin.value);
              }}
              className={`w-full flex items-center gap-4 p-4 rounded-xl transition-colors ${
                searchParams.cabinClass === cabin.value
                  ? "bg-blue-50 border border-blue-200"
                  : "hover:bg-gray-50"
              }`}
            >
              <div className="text-2xl">{cabin.icon}</div>
              <div className="flex-1 text-left">
                <div className="font-semibold text-gray-900">{cabin.label}</div>
                <div className="text-sm text-gray-500">
                  {cabin.value === "economy" && "Most affordable option"}
                  {cabin.value === "premium_economy" && "Extra comfort & space"}
                  {cabin.value === "business" && "Premium service & amenities"}
                  {cabin.value === "first" && "Ultimate luxury experience"}
                </div>
              </div>
              {searchParams.cabinClass === cabin.value && (
                <div className="h-5 w-5 rounded-full bg-blue-600 flex items-center justify-center">
                  <div className="h-2 w-2 rounded-full bg-white" />
                </div>
              )}
            </button>
          ))}
        </div>
      </BottomSheetContainer>
    );
  }
);

const PopularRoutesBottomSheet = React.memo(
  ({
    onClose,
    handleQuickSearch,
  }: {
    onClose: () => void;
    handleQuickSearch: (origin: string, destination: string) => void;
  }) => {
    const popularRoutes = useMemo(
      () => [
        { origin: "JFK", destination: "LAX", label: "NYC → Los Angeles" },
        { origin: "LHR", destination: "CDG", label: "London → Paris" },
        { origin: "NYC", destination: "MIA", label: "New York → Miami" },
        { origin: "LAX", destination: "SFO", label: "LA → San Francisco" },
        { origin: "LON", destination: "NYC", label: "London → NYC" },
        { origin: "SYD", destination: "MEL", label: "Sydney → Melbourne" },
        { origin: "PAR", destination: "ROM", label: "Paris → Rome" },
        { origin: "DXB", destination: "LHR", label: "Dubai → London" },
      ],
      []
    );

    const handleRouteSelect = useCallback(
      (origin: string, destination: string) => {
        handleQuickSearch(origin, destination);
        onClose();
      },
      [handleQuickSearch, onClose]
    );

    return (
      <BottomSheetContainer onClose={onClose}>
        {/* Header */}
        <div className="px-6 pb-4 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                Popular Routes
              </h2>
              <p className="text-sm text-gray-500">
                Quick search for popular destinations
              </p>
            </div>
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onClose();
              }}
              className="p-2 rounded-full hover:bg-gray-100 transition-colors"
              aria-label="Close popular routes"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="px-6 py-4 grid grid-cols-2 gap-3">
          {popularRoutes.map((route) => (
            <button
              key={`${route.origin}-${route.destination}`}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleRouteSelect(route.origin, route.destination);
              }}
              className="flex flex-col items-center p-4 bg-gray-50 rounded-xl hover:bg-blue-50 hover:border hover:border-blue-200 transition-colors border border-transparent"
            >
              <div className="flex items-center justify-between w-full mb-2">
                <div className="font-bold text-lg text-gray-900">
                  {route.origin}
                </div>
                <Plane className="h-4 w-4 text-gray-400" />
                <div className="font-bold text-lg text-gray-900">
                  {route.destination}
                </div>
              </div>
              <div className="text-sm text-gray-600">{route.label}</div>
            </button>
          ))}
        </div>
      </BottomSheetContainer>
    );
  }
);

const FiltersBottomSheet = React.memo(
  ({
    onClose,
    filters,
    setFilters,
    flights,
    resetFilters,
  }: {
    onClose: () => void;
    filters: SearchFilters;
    setFilters: (filters: SearchFilters) => void;
    flights: FlightOffer[];
    resetFilters: () => SearchFilters;
  }) => {
    // Use local state for filters to prevent parent re-render
    const [localFilters, setLocalFilters] = useState<SearchFilters>(filters);

    const airlines = useMemo(
      () =>
        Array.from(
          new Set(
            flights.flatMap((flight) =>
              flight.segments.map((segment) => segment.airline.name)
            )
          )
        ),
      [flights]
    );

    const maxPrice = useMemo(
      () => Math.max(...flights.map((f) => f.price.amount), 5000),
      [flights]
    );
    const maxDuration = useMemo(
      () => Math.max(...flights.map((f) => f.duration), 1440),
      [flights]
    );

    const stopOptions = useMemo(
      () => [
        {
          value: 0,
          label: "Non-stop",
          icon: <StopCircle className="text-blue-500" />,
        },
        {
          value: 1,
          label: "1 stop",
          icon: <Pause className="text-green-500" />,
        },
        {
          value: 2,
          label: "2+ stops",
          icon: <PauseCircle className="text-red-500" />,
        },
      ],
      []
    );

    const timeSlots = useMemo(
      () => [
        { label: "Early Morning", start: "00:00", end: "06:00", icon: "🌙" },
        { label: "Morning", start: "06:00", end: "12:00", icon: "☀️" },
        { label: "Afternoon", start: "12:00", end: "18:00", icon: "🌤️" },
        { label: "Evening", start: "18:00", end: "00:00", icon: "🌆" },
      ],
      []
    );

    const handleStopToggle = useCallback((stopValue: number) => {
      setLocalFilters((prev) => ({
        ...prev,
        stops: prev.stops.includes(stopValue)
          ? prev.stops.filter((s) => s !== stopValue)
          : [...prev.stops, stopValue],
      }));
    }, []);

    const handleAirlineToggle = useCallback((airline: string) => {
      setLocalFilters((prev) => {
        const isCurrentlySelected = prev.airlines.includes(airline);
        const updatedAirlines = isCurrentlySelected
          ? prev.airlines.filter((a) => a !== airline)
          : [...prev.airlines, airline];

        return {
          ...prev,
          airlines: updatedAirlines,
        };
      });
    }, []);

    const handleApply = useCallback(() => {
      setFilters(localFilters);
      onClose();
    }, [localFilters, setFilters, onClose]);

    const handleReset = useCallback(() => {
      const defaultFilters = resetFilters();
      setLocalFilters(defaultFilters);
    }, [resetFilters]);

    // Add a cleanup effect to handle sheet close
    useEffect(() => {
      // Update local filters when the filters prop changes (when sheet opens)
      setLocalFilters(filters);
    }, [filters]);

    return (
      <FiltersBottomSheetContainer onClose={onClose} maxHeight="90vh">
        {/* Header */}
        <div className="px-6 pb-4 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-blue-100 rounded-xl flex items-center justify-center">
                <FilterIcon className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Filters</h2>
                <p className="text-sm text-gray-500">
                  Refine your search results
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  handleReset();
                }}
                className="px-3 py-1.5 text-sm text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
              >
                Clear All
              </button>
              <button
                onClick={() => {
                  onClose();
                }}
                className="p-2 rounded-full hover:bg-gray-100 transition-colors"
                aria-label="Close filters"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Content - Scrollable */}
        <div className="px-6 py-4 overflow-y-auto max-h-[65vh] space-y-6">
          {/* Price Range */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <DollarSign className="h-4 w-4 text-green-600" />
                <h3 className="font-semibold text-gray-900">Price Range</h3>
              </div>
              <div className="text-lg font-bold text-blue-600">
                ${localFilters.maxPrice}
              </div>
            </div>
            <div className="px-2">
              <input
                type="range"
                min="0"
                max={maxPrice}
                value={localFilters.maxPrice}
                onChange={(e) => {
                  setLocalFilters((prev) => ({
                    ...prev,
                    maxPrice: parseInt(e.target.value),
                  }));
                }}
                className="w-full h-2 bg-gradient-to-r from-green-200 to-green-500 rounded-full appearance-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-green-500 [&::-webkit-slider-thumb]:shadow-lg"
              />
              <div className="flex justify-between mt-2 text-sm text-gray-600">
                <span>${localFilters.minPrice}</span>
                <span>${localFilters.maxPrice}</span>
              </div>
            </div>
          </div>

          {/* Stops */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Hash className="h-4 w-4 text-blue-600" />
              <h3 className="font-semibold text-gray-900">Stops</h3>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {stopOptions.map((stop) => (
                <button
                  key={stop.value}
                  onClick={() => {
                    handleStopToggle(stop.value);
                  }}
                  className={`flex flex-col items-center p-3 rounded-xl transition-colors ${
                    localFilters.stops.includes(stop.value)
                      ? "bg-blue-50 border-2 border-blue-200"
                      : "bg-gray-50 hover:bg-gray-100 border border-gray-200"
                  }`}
                >
                  <span className="text-xl mb-1">{stop.icon}</span>
                  <span className="text-sm font-medium">{stop.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Airlines - FIXED: Now working properly */}
          {airlines.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Plane className="h-4 w-4 text-blue-600" />
                <h3 className="font-semibold text-gray-900">Airlines</h3>
              </div>
              <div className="space-y-2 max-h-32 overflow-y-auto pr-2">
                {airlines.map((airline) => (
                  <div
                    key={airline}
                    className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 cursor-pointer"
                    onClick={() => {
                      handleAirlineToggle(airline);
                    }}
                  >
                    <span className="text-sm text-gray-900">{airline}</span>
                    <input
                      type="checkbox"
                      checked={localFilters.airlines.includes(airline)}
                      onChange={() => {
                        handleAirlineToggle(airline);
                      }}
                      onClick={(e) => {
                        // Prevent the parent onClick from firing when clicking the checkbox
                        e.stopPropagation();
                      }}
                      className="h-5 w-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Duration */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <ClockIcon className="h-4 w-4 text-blue-600" />
                <h3 className="font-semibold text-gray-900">Max Duration</h3>
              </div>
              <div className="text-lg font-bold text-blue-600">
                {Math.ceil(localFilters.duration.max / 60)}h
              </div>
            </div>
            <div className="px-2">
              <input
                type="range"
                min="0"
                max={Math.ceil(maxDuration / 60)}
                value={Math.ceil(localFilters.duration.max / 60)}
                onChange={(e) => {
                  setLocalFilters((prev) => ({
                    ...prev,
                    duration: {
                      ...prev.duration,
                      max: parseInt(e.target.value) * 60,
                    },
                  }));
                }}
                className="w-full h-2 bg-gradient-to-r from-blue-200 to-blue-500 rounded-full appearance-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-blue-500 [&::-webkit-slider-thumb]:shadow-lg"
              />
              <div className="flex justify-between mt-2 text-sm text-gray-600">
                <span>0h</span>
                <span>{Math.ceil(localFilters.duration.max / 60)}h</span>
              </div>
            </div>
          </div>

          {/* Departure Time */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Sunrise className="h-4 w-4 text-blue-600" />
              <h3 className="font-semibold text-gray-900">Departure Time</h3>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-gray-600 mb-1">From</label>
                <input
                  type="time"
                  value={localFilters.departureTime.start}
                  onChange={(e) => {
                    setLocalFilters((prev) => ({
                      ...prev,
                      departureTime: {
                        ...prev.departureTime,
                        start: e.target.value,
                      },
                    }));
                  }}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-600 mb-1">To</label>
                <input
                  type="time"
                  value={localFilters.departureTime.end}
                  onChange={(e) => {
                    setLocalFilters((prev) => ({
                      ...prev,
                      departureTime: {
                        ...prev.departureTime,
                        end: e.target.value,
                      },
                    }));
                  }}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            {/* Quick Time Slots */}
            <div className="grid grid-cols-2 gap-2 mt-3">
              {timeSlots.map((slot) => (
                <button
                  key={slot.label}
                  onClick={() => {
                    setLocalFilters((prev) => ({
                      ...prev,
                      departureTime: {
                        start: slot.start,
                        end: slot.end,
                      },
                    }));
                  }}
                  className={`flex items-center gap-2 p-2 rounded-lg text-sm transition-colors ${
                    localFilters.departureTime.start === slot.start &&
                    localFilters.departureTime.end === slot.end
                      ? "bg-blue-100 text-blue-700"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  <span className="text-lg">{slot.icon}</span>
                  <span>{slot.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-100">
          <div className="flex gap-3">
            <button
              onClick={() => {
                handleReset();
              }}
              className="flex-1 py-3 border-2 border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-colors"
            >
              Reset
            </button>
            <button
              onClick={() => {
                handleApply();
              }}
              className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors"
            >
              Apply Filters
            </button>
          </div>
        </div>
      </FiltersBottomSheetContainer>
    );
  }
);
// Helper function to create default filters
const createDefaultFilters = (): SearchFilters => ({
  maxPrice: 5000,
  minPrice: 0,
  stops: [0, 1, 2],
  arrivalTime: {
    start: "00:00",
    end: "23:59",
  },
  airlines: [],
  duration: {
    min: 0,
    max: 1440, // 24 hours in minutes
  },
  departureTime: {
    start: "00:00",
    end: "23:59",
  },
});

// ====================== MAIN COMPONENT ======================
export const FlightSearch: React.FC = React.memo(() => {
  const {
    searchParams,
    setSearchParams,
    setLoading,
    setError,
    setFlights,
    isLoading,
    filters,
    setFilters,
    flights,
  } = useFlightStore();

  const [originSuggestions, setOriginSuggestions] = useState<Location[]>([]);
  const [destinationSuggestions, setDestinationSuggestions] = useState<
    Location[]
  >([]);
  const [isSearching, setIsSearching] = useState(false);
  const [fetchingOrigin, setFetchingOrigin] = useState(false);
  const [fetchingDestination, setFetchingDestination] = useState(false);

  // Bottom sheet states
  const [showPassengerSheet, setShowPassengerSheet] = useState(false);
  const [showCabinClassSheet, setShowCabinClassSheet] = useState(false);
  const [showLocationSheet, setShowLocationSheet] = useState<
    "origin" | "destination" | null
  >(null);
  const [showPopularRoutes, setShowPopularRoutes] = useState(false);
  const [showFiltersSheet, setShowFiltersSheet] = useState(false);

  const cabinClasses = useMemo(
    () => [
      { value: "economy", label: "Economy", icon: "✈️" },
      { value: "premium_economy", label: "Premium Economy", icon: "✨" },
      { value: "business", label: "Business", icon: "🛋️" },
      { value: "first", label: "First Class", icon: "👑" },
    ],
    []
  );

  // Memoize handlers to prevent re-renders
  const closeAllSheets = useCallback(() => {
    setShowPassengerSheet(false);
    setShowCabinClassSheet(false);
    setShowLocationSheet(null);
    setShowPopularRoutes(false);
    setShowFiltersSheet(false);
    setOriginSuggestions([]);
    setDestinationSuggestions([]);
  }, []);

  // Close on Escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeAllSheets();
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [closeAllSheets]);

  const handleSearch = useCallback(async () => {
    // Move to the search screen
    window.location.href = "#results";

    if (!searchParams.origin || !searchParams.destination) {
      setError("Please enter origin and destination");
      return;
    }

    if (searchParams.origin === searchParams.destination) {
      setError("Origin and destination cannot be the same");
      return;
    }

    const departureDate = new Date(searchParams.departureDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (departureDate < today) {
      setError("Departure date cannot be in the past");
      return;
    }

    setLoading(true);
    setError(null);
    setIsSearching(true);

    try {
      console.log("🔍 Starting flight search...");
      const flightResults = await flightApi.searchFlights(searchParams);
      console.log(`✅ Found ${flightResults.length} flights`);
      setFlights(flightResults);

      if (flightResults.length === 0) {
        setError(
          "No flights found for your search criteria. Try different dates or locations."
        );
      }
    } catch (err: unknown) {
      console.error("❌ Search error:", err);
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Failed to search flights. Please try again.";
      setError(errorMessage);
      setFlights([]);
    } finally {
      setLoading(false);
      setIsSearching(false);
    }
  }, [searchParams, setLoading, setError, setFlights]);

  // Get location suggestions
  const fetchLocationSuggestions = useCallback(
    async (query: string, type: "origin" | "destination") => {
      if (query.length < 2) {
        if (type === "origin") setOriginSuggestions([]);
        else setDestinationSuggestions([]);
        return;
      }

      if (type === "origin") setFetchingOrigin(true);
      else setFetchingDestination(true);

      try {
        const airportSuggestions = await flightApi.getAirportSuggestions(query);

        const citySuggestions: Location[] = [
          {
            iataCode: "NYC",
            name: "New York City",
            city: "New York",
            country: "USA",
            type: "CITY",
          },
          {
            iataCode: "LON",
            name: "London",
            city: "London",
            country: "UK",
            type: "CITY",
          },
          {
            iataCode: "PAR",
            name: "Paris",
            city: "Paris",
            country: "France",
            type: "CITY",
          },
          {
            iataCode: "TYO",
            name: "Tokyo",
            city: "Tokyo",
            country: "Japan",
            type: "CITY",
          },
          {
            iataCode: "SYD",
            name: "Sydney",
            city: "Sydney",
            country: "Australia",
            type: "CITY",
          },
        ];

        const allSuggestions: Location[] = [
          ...airportSuggestions.map((airport) => ({
            ...airport,
            type: "AIRPORT" as const,
          })),
          ...citySuggestions.filter(
            (city) =>
              city.name.toLowerCase().includes(query.toLowerCase()) ||
              city.city.toLowerCase().includes(query.toLowerCase())
          ),
        ];

        const uniqueSuggestions = Array.from(
          new Map(allSuggestions.map((item) => [item.iataCode, item])).values()
        ).slice(0, 6);

        if (type === "origin") setOriginSuggestions(uniqueSuggestions);
        else setDestinationSuggestions(uniqueSuggestions);
      } catch (error) {
        console.error(`Failed to fetch ${type} suggestions:`, error);
        if (type === "origin") setOriginSuggestions([]);
        else setDestinationSuggestions([]);
      } finally {
        if (type === "origin") setFetchingOrigin(false);
        else setFetchingDestination(false);
      }
    },
    []
  );

  const debounce = useCallback(
    <T extends unknown[]>(func: (...args: T) => void, delay: number) => {
      let timeoutId: NodeJS.Timeout;
      return (...args: T) => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => func(...args), delay);
      };
    },
    []
  );

  // Define the debounced functions separately
  const debouncedOriginFetch = useMemo(() => {
    return debounce(
      (query: string) => fetchLocationSuggestions(query, "origin"),
      300
    );
  }, [debounce, fetchLocationSuggestions]);

  const debouncedDestinationFetch = useMemo(() => {
    return debounce(
      (query: string) => fetchLocationSuggestions(query, "destination"),
      300
    );
  }, [debounce, fetchLocationSuggestions]);

  const handleOriginChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      setSearchParams({ origin: value });
      debouncedOriginFetch(value);
    },
    [setSearchParams, debouncedOriginFetch]
  );

  const handleDestinationChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      setSearchParams({ destination: value });
      debouncedDestinationFetch(value);
    },
    [setSearchParams, debouncedDestinationFetch]
  );

  const selectLocation = useCallback(
    (location: Location, type: "origin" | "destination") => {
      setSearchParams({ [type]: location.iataCode });
      setShowLocationSheet(null);
      setOriginSuggestions([]);
      setDestinationSuggestions([]);
    },
    [setSearchParams]
  );

  const handleQuickSearch = useCallback(
    (origin: string, destination: string) => {
      setSearchParams({
        origin,
        destination,
        departureDate: new Date(Date.now() + 86400000 * 7)
          .toISOString()
          .split("T")[0],
      });
      setShowPopularRoutes(false);
    },
    [setSearchParams]
  );

  const getLocationIcon = useCallback((type: "AIRPORT" | "CITY" | "REGION") => {
    switch (type) {
      case "AIRPORT":
        return <Plane className="h-4 w-4" />;
      case "CITY":
        return <Building className="h-4 w-4" />;
      case "REGION":
        return <Globe className="h-4 w-4" />;
      default:
        return <MapPin className="h-4 w-4" />;
    }
  }, []);

  const getLocationColor = useCallback(
    (type: "AIRPORT" | "CITY" | "REGION") => {
      switch (type) {
        case "AIRPORT":
          return "bg-blue-500/10 text-blue-600";
        case "CITY":
          return "bg-green-500/10 text-green-600";
        case "REGION":
          return "bg-blue-500/10 text-blue-600";
        default:
          return "bg-gray-500/10 text-gray-600";
      }
    },
    []
  );

  // Auto-populate return date for round trips
  useEffect(() => {
    if (searchParams.tripType === "round-trip" && !searchParams.returnDate) {
      const departureDate = new Date(searchParams.departureDate);
      const returnDate = new Date(departureDate);
      returnDate.setDate(departureDate.getDate() + 7);
      setSearchParams({
        returnDate: returnDate.toISOString().split("T")[0],
      });
    }
  }, [
    searchParams.tripType,
    searchParams.departureDate,
    searchParams.returnDate,
    setSearchParams,
  ]);

  // Memoize click handlers for mobile interface
  const handleOriginClick = useCallback(() => {
    setShowLocationSheet("origin");
  }, []);

  const handleDestinationClick = useCallback(() => {
    setShowLocationSheet("destination");
  }, []);

  const handlePassengerClick = useCallback(() => {
    setShowPassengerSheet(true);
  }, []);

  const handleCabinClassClick = useCallback(() => {
    setShowCabinClassSheet(true);
  }, []);

  const handlePopularRoutesClick = useCallback(() => {
    setShowPopularRoutes(true);
  }, []);

  const handleFiltersClick = useCallback(() => {
    setShowFiltersSheet(true);
  }, []);

  const handleSwapLocations = useCallback(() => {
    setSearchParams({
      origin: searchParams.destination,
      destination: searchParams.origin,
    });
  }, [searchParams.origin, searchParams.destination, setSearchParams]);

  return (
    <>
      {/* Mobile App Interface */}
      <div className="lg:hidden">
        {/* Header with Filter Button */}
        <div className="sticky top-0 z-10 bg-white border-b border-gray-100 px-4 py-3">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-gray-900">Book Flights</h1>
              <p className="text-xs text-gray-500">Find your perfect journey</p>
            </div>
            <div className="flex items-center gap-2">
              {/* Filter Button */}
              <button
                onClick={handleFiltersClick}
                className="relative p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors"
                aria-label="Open filters"
              >
                <FilterIcon className="h-5 w-5 text-gray-600" />
              </button>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="p-4 space-y-4">
          {/* Trip Type Switcher */}
          <div className="flex bg-gray-100 rounded-xl p-1">
            {(["one-way", "round-trip"] as const).map((type) => (
              <button
                key={type}
                onClick={() => setSearchParams({ tripType: type })}
                className={`flex-1 py-3 rounded-lg text-sm font-semibold transition-colors ${
                  searchParams.tripType === type
                    ? "bg-white text-blue-600 shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                {type.replace("-", " ").toUpperCase()}
              </button>
            ))}
          </div>

          {/* Location Cards */}
          <div className="space-y-3 relative">
            {/* Origin Card */}
            <div
              className="bg-white rounded-2xl p-4 border border-gray-200 active:scale-[0.98] transition-transform cursor-pointer"
              onClick={handleOriginClick}
            >
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-blue-100 rounded-xl flex items-center justify-center">
                  <ArrowUp className="h-5 w-5 text-blue-600" />
                </div>
                <div className="flex-1">
                  <div className="text-sm text-gray-500">From</div>
                  <div className="font-semibold text-gray-900">
                    {searchParams.origin || "Select origin"}
                  </div>
                </div>
                <ChevronDown className="h-5 w-5 text-gray-400" />
              </div>
            </div>

            {/* Destination Card */}
            <div
              className="bg-white rounded-2xl p-4 border border-gray-200 active:scale-[0.98] transition-transform cursor-pointer"
              onClick={handleDestinationClick}
            >
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-green-100 rounded-xl flex items-center justify-center">
                  <ArrowDown className="h-5 w-5 text-green-600" />
                </div>
                <div className="flex-1">
                  <div className="text-sm text-gray-500">To</div>
                  <div className="font-semibold text-gray-900">
                    {searchParams.destination || "Select destination"}
                  </div>
                </div>
                <ChevronDown className="h-5 w-5 text-gray-400" />
              </div>
            </div>

            {/* Swap Locations Button */}
            <button
              onClick={handleSwapLocations}
              className="absolute left-1/2 transform -translate-x-1/2 -translate-y-4 bg-white border border-gray-300 h-10 w-10 rounded-full flex items-center justify-center shadow-lg hover:bg-gray-50 transition-colors z-10"
              aria-label="Swap origin and destination"
            >
              <Navigation className="h-5 w-5 text-gray-600" />
            </button>
          </div>

          {/* Dates Row */}
          <div className="grid grid-cols-2 gap-3">
            {/* Departure Date */}
            <div className="bg-white rounded-2xl p-4 border border-gray-200">
              <div className="flex items-center gap-3 mb-2">
                <Calendar className="h-5 w-5 text-blue-600" />
                <div className="text-sm text-gray-500">Departure</div>
              </div>
              <input
                type="date"
                value={searchParams.departureDate}
                onChange={(e) => {
                  e.preventDefault();
                  setSearchParams({ departureDate: e.target.value });
                }}
                min={new Date().toISOString().split("T")[0]}
                className="w-full text-lg font-semibold text-gray-900 focus:outline-none cursor-pointer"
                onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
              />
            </div>

            {/* Return Date */}
            {searchParams.tripType === "round-trip" && (
              <div className="bg-white rounded-2xl p-4 border border-gray-200">
                <div className="flex items-center gap-3 mb-2">
                  <Calendar className="h-5 w-5 text-blue-600" />
                  <div className="text-sm text-gray-500">Return</div>
                </div>
                <input
                  type="date"
                  value={searchParams.returnDate || ""}
                  onChange={(e) => {
                    e.preventDefault();
                    setSearchParams({ returnDate: e.target.value });
                  }}
                  min={searchParams.departureDate}
                  className="w-full text-lg font-semibold text-gray-900 focus:outline-none cursor-pointer"
                  onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
                />
              </div>
            )}
          </div>

          {/* Passengers & Class Row */}
          <div className="grid grid-cols-2 gap-3">
            {/* Passengers Card */}
            <div
              className="bg-white rounded-2xl p-4 border border-gray-200 active:scale-[0.98] transition-transform cursor-pointer"
              onClick={handlePassengerClick}
            >
              <div className="flex items-center gap-3 mb-2">
                <Users className="h-5 w-5 text-blue-600" />
                <div className="text-sm text-gray-500">Passengers</div>
              </div>
              <div className="text-lg font-semibold text-gray-900">
                {searchParams.passengers.adults +
                  searchParams.passengers.children +
                  searchParams.passengers.infants}{" "}
                Traveler(s)
              </div>
            </div>

            {/* Class Card */}
            <div
              className="bg-white rounded-2xl p-4 border border-gray-200 active:scale-[0.98] transition-transform cursor-pointer"
              onClick={handleCabinClassClick}
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="h-5 w-5 bg-indigo-100 rounded flex items-center justify-center">
                  <span className="text-indigo-600 text-sm font-bold">C</span>
                </div>
                <div className="text-sm text-gray-500">Class</div>
              </div>
              <div className="text-lg font-semibold text-gray-900 capitalize">
                {searchParams.cabinClass.replace("_", " ")}
              </div>
            </div>
          </div>

          {/* Popular Routes Button */}
          <button
            onClick={handlePopularRoutesClick}
            className="w-full flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl border border-blue-100 hover:border-blue-200 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <Globe className="h-5 w-5 text-blue-600" />
              <div className="text-left">
                <div className="font-semibold text-gray-900">
                  Popular Routes
                </div>
                <div className="text-sm text-gray-500">Quick search</div>
              </div>
            </div>
            <ChevronRight className="h-5 w-5 text-gray-400" />
          </button>

          {/* Search Button */}
          <button
            onClick={handleSearch}
            disabled={
              !searchParams.origin ||
              !searchParams.destination ||
              isLoading ||
              isSearching
            }
            className="relative bottom-6 top-10 w-full z-10 flex items-center justify-center gap-3 py-4 bg-gradient-to-r from-blue-600 to-blue-600 text-white rounded-2xl font-bold text-lg shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed hover:from-blue-700 hover:to-blue-700 transition-all"
          >
            {isLoading || isSearching ? (
              <>
                <Loader className="h-6 w-6 animate-spin" />
                <span>Searching...</span>
              </>
            ) : (
              <>
                <Search className="h-6 w-6" />
                <span>Search Flights</span>
              </>
            )}
          </button>

          {/* Bottom Padding for Search Button */}
          <div className="h-20" />
        </div>
      </div>

      {/* Desktop Interface */}
      <div className="hidden lg:block p-6">
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Search Flights
          </h2>
          <div className="space-y-4">
            <div className="flex space-x-2">
              {(["one-way", "round-trip"] as const).map((type) => (
                <button
                  key={type}
                  onClick={() => setSearchParams({ tripType: type })}
                  className={`px-4 py-2 rounded-lg font-medium ${
                    searchParams.tripType === type
                      ? "bg-blue-600 text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  {type.replace("-", " ")}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  From
                </label>
                <input
                  type="text"
                  value={searchParams.origin}
                  onChange={handleOriginChange}
                  placeholder="City or airport"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  To
                </label>
                <input
                  type="text"
                  value={searchParams.destination}
                  onChange={handleDestinationChange}
                  placeholder="City or airport"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Departure
                </label>
                <input
                  type="date"
                  value={searchParams.departureDate}
                  onChange={(e) =>
                    setSearchParams({ departureDate: e.target.value })
                  }
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              {searchParams.tripType === "round-trip" && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Return
                  </label>
                  <input
                    type="date"
                    value={searchParams.returnDate || ""}
                    onChange={(e) =>
                      setSearchParams({ returnDate: e.target.value })
                    }
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Passengers
                </label>
                <button
                  onClick={handlePassengerClick}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg text-left hover:bg-gray-50"
                >
                  {searchParams.passengers.adults +
                    searchParams.passengers.children +
                    searchParams.passengers.infants}{" "}
                  Traveler(s)
                </button>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Class
                </label>
                <button
                  onClick={handleCabinClassClick}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg text-left hover:bg-gray-50 capitalize"
                >
                  {searchParams.cabinClass.replace("_", " ")}
                </button>
              </div>
            </div>

            <button
              onClick={handleSearch}
              disabled={
                !searchParams.origin || !searchParams.destination || isLoading
              }
              className="w-full py-4 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? "Searching..." : "Search Flights"}
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Sheets with AnimatePresence */}
      <AnimatePresence>
        {showLocationSheet && (
          <LocationBottomSheet
            key="location-sheet"
            type={showLocationSheet}
            onClose={() => setShowLocationSheet(null)}
            searchParams={searchParams}
            originSuggestions={originSuggestions}
            destinationSuggestions={destinationSuggestions}
            fetchingOrigin={fetchingOrigin}
            fetchingDestination={fetchingDestination}
            handleOriginChange={handleOriginChange}
            handleDestinationChange={handleDestinationChange}
            selectLocation={selectLocation}
            getLocationColor={getLocationColor}
            getLocationIcon={getLocationIcon}
          />
        )}
        {showPassengerSheet && (
          <PassengerBottomSheet
            key="passenger-sheet"
            onClose={() => setShowPassengerSheet(false)}
            searchParams={searchParams}
            setSearchParams={setSearchParams}
          />
        )}
        {showCabinClassSheet && (
          <CabinClassBottomSheet
            key="cabin-class-sheet"
            onClose={() => setShowCabinClassSheet(false)}
            searchParams={searchParams}
            setSearchParams={setSearchParams}
            cabinClasses={cabinClasses}
          />
        )}
        {showPopularRoutes && (
          <PopularRoutesBottomSheet
            key="popular-routes-sheet"
            onClose={() => setShowPopularRoutes(false)}
            handleQuickSearch={handleQuickSearch}
          />
        )}
        {showFiltersSheet && (
          <FiltersBottomSheet
            key="filters-sheet"
            onClose={() => setShowFiltersSheet(false)}
            filters={filters}
            setFilters={setFilters}
            flights={flights}
            resetFilters={createDefaultFilters}
          />
        )}
      </AnimatePresence>
    </>
  );
});
