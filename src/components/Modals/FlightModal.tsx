// src/components/FlightDetailsModal.tsx
import React from "react";
import { FlightOffer } from "@/types";
import {
  X,
  Clock,
  Plane,
  Luggage,
  Shield,
  CreditCard,
  Utensils,
  User,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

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
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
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
            className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4"
          >
            {/* Modal */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: "spring", damping: 25 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden z-[60] "
            >
              {/* Header */}
              <div className="sticky top-0 z-10 bg-white border-b border-border px-6 py-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold text-text-primary">
                      Flight Details
                    </h2>
                    <p className="text-text-secondary text-sm">
                      {flight.segments[0]?.departure.airport.city} →{" "}
                      {
                        flight.segments[flight.segments.length - 1]?.arrival
                          .airport.city
                      }
                    </p>
                  </div>
                  <button
                    onClick={onClose}
                    className="p-2 hover:bg-surface rounded-lg transition-colors"
                  >
                    <X className="h-6 w-6 text-text-secondary" />
                  </button>
                </div>
              </div>

              {/* Scrollable Content */}
              <div className="overflow-y-auto max-h-[calc(90vh-140px)]">
                <div className="p-6">
                  {/* Flight Summary */}
                  <div className="mb-8">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-4">
                        <div className="h-12 w-12 bg-primary/10 rounded-xl flex items-center justify-center">
                          <span className="text-lg font-bold text-primary">
                            {flight.segments[0]?.airline.code}
                          </span>
                        </div>
                        <div>
                          <h3 className="text-xl font-semibold text-text-primary">
                            {flight.segments[0]?.airline.name}
                          </h3>
                          <p className="text-text-secondary">
                            {flight.stops === 0
                              ? "Direct Flight"
                              : `${flight.stops} stop${
                                  flight.stops > 1 ? "s" : ""
                                }`}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-3xl font-bold text-text-primary">
                          {formatCurrency(
                            flight.price.amount,
                            flight.price.currency
                          )}
                        </div>
                        <p className="text-sm text-text-secondary">
                          Total per passenger
                        </p>
                      </div>
                    </div>

                    {/* Flight Route */}
                    <div className="bg-surface rounded-xl p-6 mb-6">
                      {flight.segments.map((segment, index) => (
                        <div key={segment.id} className="mb-6 last:mb-0">
                          <div className="flex items-center justify-between mb-2">
                            <div className="text-sm text-text-secondary">
                              Segment {index + 1}
                            </div>
                            <div className="text-sm font-medium text-primary">
                              {formatDuration(segment.duration)}
                            </div>
                          </div>

                          <div className="grid grid-cols-3 items-center">
                            <div className="text-center">
                              <div className="text-2xl font-bold text-text-primary">
                                {segment.departure.airport.iataCode}
                              </div>
                              <div className="text-sm text-text-secondary">
                                {segment.departure.airport.city}
                              </div>
                              <div className="text-lg font-semibold mt-2">
                                {formatTime(segment.departure.time)}
                              </div>
                              <div className="text-sm text-text-secondary">
                                {formatDate(segment.departure.time)}
                              </div>
                              {segment.departure.terminal && (
                                <div className="text-xs mt-1">
                                  Terminal {segment.departure.terminal}
                                </div>
                              )}
                            </div>

                            <div className="flex flex-col items-center">
                              <div className="relative w-full">
                                <div className="h-px bg-border w-full"></div>
                                <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2">
                                  <div className="bg-white p-2">
                                    <Plane className="h-6 w-6 text-primary" />
                                  </div>
                                </div>
                              </div>
                              <div className="mt-2 text-center">
                                <div className="text-sm font-medium">
                                  {segment.airline.name}
                                </div>
                                <div className="text-xs text-text-secondary">
                                  {segment.flightNumber} •{" "}
                                  {segment.aircraft || "737"}
                                </div>
                              </div>
                            </div>

                            <div className="text-center">
                              <div className="text-2xl font-bold text-text-primary">
                                {segment.arrival.airport.iataCode}
                              </div>
                              <div className="text-sm text-text-secondary">
                                {segment.arrival.airport.city}
                              </div>
                              <div className="text-lg font-semibold mt-2">
                                {formatTime(segment.arrival.time)}
                              </div>
                              <div className="text-sm text-text-secondary">
                                {formatDate(segment.arrival.time)}
                              </div>
                              {segment.arrival.terminal && (
                                <div className="text-xs mt-1">
                                  Terminal {segment.arrival.terminal}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Total Duration */}
                    <div className="flex items-center justify-center text-text-secondary">
                      <Clock className="h-5 w-5 mr-2" />
                      <span className="font-medium">
                        Total travel time: {formatDuration(flight.duration)}
                      </span>
                    </div>
                  </div>

                  {/* Price Breakdown */}
                  <div className="mb-8">
                    <h3 className="text-lg font-semibold text-text-primary mb-4">
                      Price Breakdown
                    </h3>
                    <div className="bg-surface rounded-xl p-4">
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span className="text-text-secondary">Base Fare</span>
                          <span className="font-medium">
                            {formatCurrency(
                              flight.price.baseFare ||
                                flight.price.amount * 0.7,
                              flight.price.currency
                            )}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-text-secondary">
                            Taxes & Fees
                          </span>
                          <span className="font-medium">
                            {formatCurrency(
                              flight.price.taxes || flight.price.amount * 0.2,
                              flight.price.currency
                            )}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-text-secondary">
                            Service Fee
                          </span>
                          <span className="font-medium">
                            {formatCurrency(
                              flight.price.fees || flight.price.amount * 0.1,
                              flight.price.currency
                            )}
                          </span>
                        </div>
                        <div className="border-t border-border pt-3">
                          <div className="flex justify-between text-lg font-bold">
                            <span>Total</span>
                            <span className="text-primary">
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

                  {/* Baggage & Amenities */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                    {/* Baggage Allowance */}
                    <div>
                      <h3 className="text-lg font-semibold text-text-primary mb-4 flex items-center">
                        <Luggage className="h-5 w-5 mr-2" />
                        Baggage Allowance
                      </h3>
                      <div className="bg-surface rounded-xl p-4">
                        <div className="space-y-4">
                          <div>
                            <div className="font-medium mb-1">Carry-on</div>
                            <div className="text-sm text-text-secondary">
                              {flight.details?.baggageAllowance?.carryOn
                                ?.pieces || 1}{" "}
                              bag •{" "}
                              {flight.details?.baggageAllowance?.carryOn
                                ?.weight || "7kg"}{" "}
                              max
                            </div>
                          </div>
                          <div>
                            <div className="font-medium mb-1">
                              Checked Baggage
                            </div>
                            <div className="text-sm text-text-secondary">
                              {flight.details?.baggageAllowance?.checked
                                ?.pieces || 1}{" "}
                              bag •{" "}
                              {flight.details?.baggageAllowance?.checked
                                ?.weight || "23kg"}{" "}
                              max
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Amenities */}
                    <div>
                      <h3 className="text-lg font-semibold text-text-primary mb-4 flex items-center">
                        <CheckCircle className="h-5 w-5 mr-2" />
                        Included Amenities
                      </h3>
                      <div className="bg-surface rounded-xl p-4">
                        <div className="flex flex-wrap gap-2">
                          {[
                            "Wi-Fi Available",
                            "In-flight Entertainment",
                            "Meal Service",
                            "USB Ports",
                            "Complimentary Drinks",
                            "Blanket & Pillow",
                            "Power Outlets",
                          ].map((amenity) => (
                            <div
                              key={amenity}
                              className="px-3 py-1 bg-primary/5 text-primary rounded-full text-sm"
                            >
                              {amenity}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Policies */}
                  <div className="mb-8">
                    <h3 className="text-lg font-semibold text-text-primary mb-4 flex items-center">
                      <Shield className="h-5 w-5 mr-2" />
                      Travel Policies
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="bg-surface rounded-xl p-4">
                        <div className="flex items-center mb-2">
                          <CreditCard className="h-5 w-5 text-success mr-2" />
                          <span className="font-medium">Flexible Booking</span>
                        </div>
                        <p className="text-sm text-text-secondary">
                          Free changes up to 24 hours before departure
                        </p>
                      </div>
                      <div className="bg-surface rounded-xl p-4">
                        <div className="flex items-center mb-2">
                          <User className="h-5 w-5 text-primary mr-2" />
                          <span className="font-medium">Seat Selection</span>
                        </div>
                        <p className="text-sm text-text-secondary">
                          {flight.details?.seatSelection?.available
                            ? `Available for ${formatCurrency(
                                flight.details.seatSelection.fee || 25
                              )}`
                            : "Available at check-in"}
                        </p>
                      </div>
                      <div className="bg-surface rounded-xl p-4">
                        <div className="flex items-center mb-2">
                          <Utensils className="h-5 w-5 text-warning mr-2" />
                          <span className="font-medium">Meal Options</span>
                        </div>
                        <p className="text-sm text-text-secondary">
                          {flight.details?.mealOptions?.join(", ") ||
                            "Standard meal service included"}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Important Notes */}
                  <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-8">
                    <div className="flex items-start">
                      <AlertCircle className="h-5 w-5 text-yellow-600 mr-2 mt-0.5 flex-shrink-0" />
                      <div>
                        <h4 className="font-medium text-yellow-800 mb-1">
                          Important Information
                        </h4>
                        <ul className="text-sm text-yellow-700 list-disc pl-5 space-y-1">
                          <li>Check-in opens 24 hours before departure</li>
                          <li>Valid photo ID required for all passengers</li>
                          <li>International flights require passport</li>
                          <li>Arrive at airport 2-3 hours before departure</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer with Actions */}
              <div className="sticky bottom-0 bg-white border-t border-border p-6">
                <div className="flex flex-col sm:flex-row gap-4">
                  <button
                    onClick={onClose}
                    className="px-6 py-3 border border-border text-text-primary rounded-lg font-medium hover:bg-surface transition-colors flex-1"
                  >
                    Back to Results
                  </button>
                  <button
                    onClick={() => {
                      onSelect(flight);
                      onClose();
                    }}
                    className="px-6 py-3 bg-primary text-white rounded-lg font-medium hover:bg-primary-dark transition-colors flex-1 flex items-center justify-center gap-2"
                  >
                    <CreditCard className="h-5 w-5" />
                    Select Flight & Continue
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
