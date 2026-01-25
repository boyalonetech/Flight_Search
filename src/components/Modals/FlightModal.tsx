import React, { useEffect, useState } from "react";
import { FlightOffer } from "@/types";
import {
  X,
  Clock,
  Plane,
  Luggage,
  CreditCard,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import { motion, AnimatePresence, PanInfo } from "framer-motion";

interface FlightDetailsModalProps {
  flight: FlightOffer | null;
  isOpen: boolean;
  onClose: () => void;
  onSelect: (flight: FlightOffer) => void;
}

export const FlightDetailsModal: React.FC<FlightDetailsModalProps> = ({
  flight,
  isOpen,
  onClose,
  onSelect,
}) => {
  const [dragStartY, setDragStartY] = useState(0);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isOpen]);

  const handleDragStart = (info: PanInfo) => {
    setDragStartY(info.point.y);
  };

  const handleDragEnd = (info: PanInfo) => {
    const dragDistance = info.point.y - dragStartY;
    const dragVelocity = info.velocity.y;

    // Dismiss if dragged down more than 100px or with enough velocity
    if (dragDistance > 100 || dragVelocity > 500) {
      onClose();
    }
  };

  if (!flight) return null;

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  const formatTime = (isoString: string) => {
    return new Date(isoString).toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  const formatDate = (isoString: string) => {
    return new Date(isoString).toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  };

  const formatCurrency = (amount: number, currency: string = "USD") => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency,
    }).format(amount);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 z-[100] md:flex md:items-center md:justify-center"
          >
            {/* Bottom Sheet for Mobile, Centered Modal for Desktop */}
            <motion.div
              drag="y"
              dragConstraints={{ top: 0, bottom: 0 }}
              onDragStart={(_, info) => handleDragStart(info)}
              onDragEnd={(_, info) => handleDragEnd(info)}
              className={`
                fixed md:relative md:max-w-4xl
                inset-x-0 bottom-0 md:inset-auto
                bg-white rounded-t-3xl md:rounded-2xl
                shadow-2xl md:shadow-2xl
                w-full md:w-full
                max-h-[90vh] md:max-h-[90vh]
                overflow-hidden
                z-[101]
                md:mx-4
              `}
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{
                type: "spring",
                damping: 25,
                stiffness: 300,
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Drag Handle for Mobile */}
              <div className="md:hidden pt-3 pb-1 flex justify-center">
                <div className="h-1.5 w-12 bg-gray-300 rounded-full"></div>
              </div>

              {/* Header */}
              <div className="sticky top-0 z-10 bg-white border-b border-gray-200 px-4 py-3 md:px-6 md:py-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h2 className="text-lg md:text-2xl font-bold text-gray-900">
                      Flight Details
                    </h2>
                    <p className="text-gray-600 text-xs md:text-sm">
                      {flight.segments[0]?.departure.airport.city} →{" "}
                      {
                        flight.segments[flight.segments.length - 1]?.arrival
                          .airport.city
                      }
                    </p>
                  </div>
                  <button
                    onClick={onClose}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors ml-2"
                  >
                    <X className="h-5 w-5 md:h-6 md:w-6 text-gray-600" />
                  </button>
                </div>
              </div>

              {/* Scrollable Content */}
              <div className="overflow-y-auto max-h-[calc(90vh-140px)] md:max-h-[calc(90vh-180px)] p-4 md:p-6">
                {/* Flight Summary - Mobile optimized */}
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="h-12 w-12 bg-blue-100 rounded-xl flex items-center justify-center">
                        <span className="text-lg font-bold text-blue-600">
                          {flight.segments[0]?.airline.code}
                        </span>
                      </div>
                      <div>
                        <h3 className="text-base md:text-xl font-semibold text-gray-900">
                          {flight.segments[0]?.airline.name}
                        </h3>
                        <p className="text-gray-600 text-sm">
                          {flight.stops === 0
                            ? "Direct Flight"
                            : `${flight.stops} stop${
                                flight.stops > 1 ? "s" : ""
                              }`}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xl md:text-3xl font-bold text-gray-900">
                        {formatCurrency(
                          flight.price.amount,
                          flight.price.currency
                        )}
                      </div>
                      <p className="text-xs md:text-sm text-gray-600">
                        per passenger
                      </p>
                    </div>
                  </div>

                  {/* Flight Route - Mobile optimized */}
                  <div className="bg-gray-50 rounded-xl p-4 mb-4">
                    {flight.segments.map((segment, index) => (
                      <div key={segment.id} className="mb-4 last:mb-0">
                        <div className="flex items-center justify-between mb-2">
                          <div className="text-xs text-gray-600">
                            Segment {index + 1}
                          </div>
                          <div className="text-sm font-medium text-blue-600">
                            {formatDuration(segment.duration)}
                          </div>
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="text-center flex-1">
                            <div className="text-xl font-bold text-gray-900">
                              {segment.departure.airport.iataCode}
                            </div>
                            <div className="text-xs text-gray-600">
                              {segment.departure.airport.city}
                            </div>
                            <div className="text-base font-semibold mt-1">
                              {formatTime(segment.departure.time)}
                            </div>
                            <div className="text-xs text-gray-600">
                              {formatDate(segment.departure.time)}
                            </div>
                          </div>

                          <div className="px-4">
                            <div className="relative">
                              <div className="h-px bg-gray-300 w-20 md:w-32"></div>
                              <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2">
                                <div className="bg-white p-1">
                                  <Plane className="h-4 w-4 md:h-6 md:w-6 text-blue-600" />
                                </div>
                              </div>
                            </div>
                            <div className="text-center mt-2">
                              <div className="text-xs font-medium">
                                {segment.flightNumber}
                              </div>
                            </div>
                          </div>

                          <div className="text-center flex-1">
                            <div className="text-xl font-bold text-gray-900">
                              {segment.arrival.airport.iataCode}
                            </div>
                            <div className="text-xs text-gray-600">
                              {segment.arrival.airport.city}
                            </div>
                            <div className="text-base font-semibold mt-1">
                              {formatTime(segment.arrival.time)}
                            </div>
                            <div className="text-xs text-gray-600">
                              {formatDate(segment.arrival.time)}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Total Duration */}
                  <div className="flex items-center justify-center text-gray-600">
                    <Clock className="h-4 w-4 mr-2" />
                    <span className="text-sm font-medium">
                      Total travel time: {formatDuration(flight.duration)}
                    </span>
                  </div>
                </div>

                {/* Price Breakdown - Mobile optimized */}
                <div className="mb-6">
                  <h3 className="text-base font-semibold text-gray-900 mb-3">
                    Price Breakdown
                  </h3>
                  <div className="bg-gray-50 rounded-xl p-4">
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Base Fare</span>
                        <span className="font-medium">
                          {formatCurrency(
                            flight.price.baseFare || flight.price.amount * 0.7,
                            flight.price.currency
                          )}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Taxes & Fees</span>
                        <span className="font-medium">
                          {formatCurrency(
                            flight.price.taxes || flight.price.amount * 0.2,
                            flight.price.currency
                          )}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Service Fee</span>
                        <span className="font-medium">
                          {formatCurrency(
                            flight.price.fees || flight.price.amount * 0.1,
                            flight.price.currency
                          )}
                        </span>
                      </div>
                      <div className="border-t border-gray-300 pt-2">
                        <div className="flex justify-between text-base font-bold">
                          <span className="text-gray-900">Total</span>
                          <span className="text-blue-600">
                            {formatCurrency(
                              flight.price.amount,
                              flight.price.currency
                            )}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Baggage & Amenities - Mobile optimized */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  {/* Baggage Allowance */}
                  <div className="bg-gray-50 rounded-xl p-4">
                    <div className="flex items-center mb-3">
                      <Luggage className="h-5 w-5 text-blue-600 mr-2" />
                      <h4 className="font-semibold text-gray-900">Baggage</h4>
                    </div>
                    <div className="space-y-3">
                      <div>
                        <div className="font-medium text-sm mb-1">Carry-on</div>
                        <div className="text-xs text-gray-600">
                          1 bag • 7kg max
                        </div>
                      </div>
                      <div>
                        <div className="font-medium text-sm mb-1">Checked</div>
                        <div className="text-xs text-gray-600">
                          1 bag • 23kg max
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Amenities */}
                  <div className="bg-gray-50 rounded-xl p-4">
                    <div className="flex items-center mb-3">
                      <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
                      <h4 className="font-semibold text-gray-900">Amenities</h4>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {["Wi-Fi", "Entertainment", "Meals", "Power"].map(
                        (amenity) => (
                          <div
                            key={amenity}
                            className="px-2 py-1 bg-white text-gray-700 rounded-lg text-xs border text-center"
                          >
                            {amenity}
                          </div>
                        )
                      )}
                    </div>
                  </div>
                </div>

                {/* Important Notes - Mobile optimized */}
                <div className="bg-yellow-50 border mb-20 border-yellow-200 rounded-xl p-4">
                  <div className="flex items-start">
                    <AlertCircle className="h-5 w-5 text-yellow-600 mr-2 mt-0.5 flex-shrink-0" />
                    <div>
                      <h4 className="font-medium text-yellow-800 mb-1 text-sm">
                        Important Information
                      </h4>
                      <ul className="text-xs text-yellow-700 space-y-1">
                        <li>• Check-in opens 24 hours before departure</li>
                        <li>• Valid photo ID required</li>
                        <li>• Arrive 2-3 hours before departure</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer with Actions - Mobile optimized */}
              <div className="sticky bottom-0 bg-white border-t border-gray-200 p-4">
                <div className="flex flex-col gap-3">
                  <button
                    onClick={() => {
                      onSelect(flight);
                      onClose();
                    }}
                    className="px-4 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 text-sm md:text-base"
                  >
                    <CreditCard className="h-4 w-4 md:h-5 md:w-5" />
                    Select This Flight
                  </button>
                  <button
                    onClick={onClose}
                    className="px-4 py-2.5 border border-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition-colors text-sm md:text-base"
                  >
                    Back to Results
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
