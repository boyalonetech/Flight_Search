import React, { useState } from "react";
import { FlightOffer } from "@/types";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  CreditCard,
  User,
  Lock,
  CheckCircle,
  Loader,
  Calendar,
  MapPin,
  Clock,
} from "lucide-react";
import { useBookingStore } from "../../store/bookingStore";

interface BookingModalProps {
  flight: FlightOffer | null;
  isOpen: boolean;
  onClose: () => void;
  onComplete: (bookingReference: string) => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  flight,
  isOpen,
  onClose,
  onComplete,
}) => {
  const [step, setStep] = useState<number>(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [bookingComplete, setBookingComplete] = useState(false);
  const [bookingReference, setBookingReference] = useState<string>("");
  const [passengerInfo, setPassengerInfo] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
  });
  const [paymentInfo, setPaymentInfo] = useState({
    cardNumber: "",
    expiry: "",
    cvv: "",
    name: "",
  });

  const { addBooking } = useBookingStore();

  const handleBooking = async () => {
    setIsProcessing(true);

    // Simulate API call and payment processing
    setTimeout(() => {
      try {
        if (!flight) throw new Error("No flight selected");

        // Create booking
        const booking = addBooking({
          flight: {
            ...flight,
            price: {
              ...flight.price,
              baseFare: flight.price.amount * 0.7,
              taxes: flight.price.amount * 0.2,
              fees: flight.price.amount * 0.1,
            },
          },
          passengerInfo,
          paymentInfo: {
            lastFour: paymentInfo.cardNumber.slice(-4),
            cardType: getCardType(paymentInfo.cardNumber),
          },
          status: "confirmed",
          totalPrice: flight.price.amount,
          currency: flight.price.currency,
        });

        setBookingReference(booking.bookingReference);
        setIsProcessing(false);
        setBookingComplete(true);

        // Call completion callback with booking reference
        setTimeout(() => {
          onComplete(booking.bookingReference);
        }, 2000);
      } catch (error) {
        console.error("Booking failed:", error);
        setIsProcessing(false);
        // You would show an error message here in a real app
      }
    }, 2000);
  };

  const getCardType = (cardNumber: string): string => {
    if (cardNumber.startsWith("4")) return "Visa";
    if (cardNumber.startsWith("5")) return "MasterCard";
    if (cardNumber.startsWith("3")) return "American Express";
    if (cardNumber.startsWith("6")) return "Discover";
    return "Credit Card";
  };

  const formatCurrency = (amount: number) => {
    if (!flight) return "$0.00";
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: flight.price.currency,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  if (!flight) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden"
            >
              {bookingComplete ? (
                <div className="p-8 text-center">
                  <div className="mx-auto h-16 w-16 bg-success/10 rounded-full flex items-center justify-center mb-4">
                    <CheckCircle className="h-8 w-8 text-success" />
                  </div>
                  <h2 className="text-2xl font-bold text-text-primary mb-2">
                    Booking Confirmed!
                  </h2>
                  <p className="text-text-secondary mb-6">
                    Your flight has been successfully booked. A confirmation
                    email has been sent to {passengerInfo.email}.
                  </p>

                  <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 mb-6">
                    <div className="font-bold text-lg text-primary">
                      Booking Reference: {bookingReference}
                    </div>
                    <div className="text-sm text-text-secondary mt-1">
                      Save this reference for future inquiries
                    </div>
                  </div>

                  {/* Quick flight summary */}
                  <div className="bg-surface rounded-xl p-4 mb-6">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-2">
                        <div className="h-10 w-10 bg-white border rounded-lg flex items-center justify-center">
                          <span className="font-bold">
                            {flight.segments[0].airline.code}
                          </span>
                        </div>
                        <div>
                          <div className="font-semibold">
                            {flight.segments[0].airline.name}
                          </div>
                          <div className="text-sm text-text-secondary">
                            {flight.segments[0].flightNumber}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-primary">
                          {formatCurrency(flight.price.amount)}
                        </div>
                        <div className="text-sm text-text-secondary">Total</div>
                      </div>
                    </div>

                    <div className="border-t border-border pt-3">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="flex items-center space-x-2">
                          <MapPin className="h-4 w-4 text-text-secondary" />
                          <div>
                            <div className="text-sm font-medium">
                              {flight.segments[0].departure.airport.iataCode}
                            </div>
                            <div className="text-xs text-text-secondary">
                              {flight.segments[0].departure.airport.city}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Calendar className="h-4 w-4 text-text-secondary" />
                          <div>
                            <div className="text-sm font-medium">
                              {formatDate(flight.segments[0].departure.time)}
                            </div>
                            <div className="text-xs text-text-secondary">
                              {formatTime(flight.segments[0].departure.time)}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={onClose}
                    className="px-6 py-3 bg-primary text-white rounded-lg font-medium hover:bg-primary-dark transition-colors"
                  >
                    Close
                  </button>
                </div>
              ) : (
                <>
                  {/* Header */}
                  <div className="sticky top-0 z-10 bg-white border-b border-border px-6 py-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-xl font-bold text-text-primary">
                          Book Flight
                        </h2>
                        <p className="text-text-secondary text-sm">
                          {flight.segments[0].departure.airport.city} →{" "}
                          {
                            flight.segments[flight.segments.length - 1].arrival
                              .airport.city
                          }
                        </p>
                      </div>
                      <button
                        onClick={onClose}
                        className="p-2 hover:bg-surface rounded-lg transition-colors"
                      >
                        <X className="h-5 w-5 text-text-secondary" />
                      </button>
                    </div>

                    {/* Steps */}
                    <div className="flex items-center justify-between mt-4">
                      {[1, 2, 3].map((stepNumber) => (
                        <div key={stepNumber} className="flex-1">
                          <div className="flex items-center">
                            <div
                              className={`h-8 w-8 rounded-full flex items-center justify-center ${
                                step >= stepNumber
                                  ? "bg-primary text-white"
                                  : "bg-surface text-text-secondary"
                              }`}
                            >
                              {stepNumber}
                            </div>
                            <div
                              className={`flex-1 h-1 mx-2 ${
                                step > stepNumber ? "bg-primary" : "bg-border"
                              }`}
                            ></div>
                          </div>
                          <div className="text-xs mt-1 text-center">
                            {stepNumber === 1 && "Passenger"}
                            {stepNumber === 2 && "Payment"}
                            {stepNumber === 3 && "Confirmation"}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-6">
                    {step === 1 && (
                      <div>
                        <h3 className="text-lg font-semibold text-text-primary mb-4">
                          Passenger Information
                        </h3>
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-text-secondary mb-1">
                                First Name *
                              </label>
                              <input
                                type="text"
                                value={passengerInfo.firstName}
                                onChange={(e) =>
                                  setPassengerInfo({
                                    ...passengerInfo,
                                    firstName: e.target.value,
                                  })
                                }
                                className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                                placeholder="John"
                                required
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-text-secondary mb-1">
                                Last Name *
                              </label>
                              <input
                                type="text"
                                value={passengerInfo.lastName}
                                onChange={(e) =>
                                  setPassengerInfo({
                                    ...passengerInfo,
                                    lastName: e.target.value,
                                  })
                                }
                                className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                                placeholder="Doe"
                                required
                              />
                            </div>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-text-secondary mb-1">
                              Email Address *
                            </label>
                            <input
                              type="email"
                              value={passengerInfo.email}
                              onChange={(e) =>
                                setPassengerInfo({
                                  ...passengerInfo,
                                  email: e.target.value,
                                })
                              }
                              className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                              placeholder="john@example.com"
                              required
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-text-secondary mb-1">
                              Phone Number *
                            </label>
                            <input
                              type="tel"
                              value={passengerInfo.phone}
                              onChange={(e) =>
                                setPassengerInfo({
                                  ...passengerInfo,
                                  phone: e.target.value,
                                })
                              }
                              className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                              placeholder="+1 (555) 123-4567"
                              required
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {step === 2 && (
                      <div>
                        <h3 className="text-lg font-semibold text-text-primary mb-4">
                          Payment Details
                        </h3>
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-text-secondary mb-1">
                              Card Number *
                            </label>
                            <div className="relative">
                              <CreditCard className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-text-secondary" />
                              <input
                                type="text"
                                value={paymentInfo.cardNumber}
                                onChange={(e) =>
                                  setPaymentInfo({
                                    ...paymentInfo,
                                    cardNumber: e.target.value
                                      .replace(/\D/g, "")
                                      .slice(0, 16),
                                  })
                                }
                                className="w-full pl-10 pr-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                                placeholder="1234 5678 9012 3456"
                                maxLength={16}
                                required
                              />
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-text-secondary mb-1">
                                Expiry Date (MM/YY) *
                              </label>
                              <input
                                type="text"
                                value={paymentInfo.expiry}
                                onChange={(e) =>
                                  setPaymentInfo({
                                    ...paymentInfo,
                                    expiry: e.target.value
                                      .replace(/\D/g, "")
                                      .slice(0, 4)
                                      .replace(/(\d{2})(\d{0,2})/, "$1/$2"),
                                  })
                                }
                                className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                                placeholder="MM/YY"
                                maxLength={5}
                                required
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-text-secondary mb-1">
                                CVV *
                              </label>
                              <input
                                type="text"
                                value={paymentInfo.cvv}
                                onChange={(e) =>
                                  setPaymentInfo({
                                    ...paymentInfo,
                                    cvv: e.target.value
                                      .replace(/\D/g, "")
                                      .slice(0, 4),
                                  })
                                }
                                className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                                placeholder="123"
                                maxLength={4}
                                required
                              />
                            </div>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-text-secondary mb-1">
                              Name on Card *
                            </label>
                            <input
                              type="text"
                              value={paymentInfo.name}
                              onChange={(e) =>
                                setPaymentInfo({
                                  ...paymentInfo,
                                  name: e.target.value,
                                })
                              }
                              className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                              placeholder="John Doe"
                              required
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {step === 3 && (
                      <div>
                        <h3 className="text-lg font-semibold text-text-primary mb-4">
                          Review & Confirm
                        </h3>

                        {/* Flight Details Summary */}
                        <div className="bg-surface rounded-xl p-4 mb-4">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center space-x-3">
                              <div className="h-12 w-12 bg-white border rounded-lg flex items-center justify-center">
                                <span className="font-bold text-lg">
                                  {flight.segments[0].airline.code}
                                </span>
                              </div>
                              <div>
                                <div className="font-semibold">
                                  {flight.segments[0].airline.name}
                                </div>
                                <div className="text-sm text-text-secondary">
                                  Flight {flight.segments[0].flightNumber} •{" "}
                                  {flight.stops === 0
                                    ? "Non-stop"
                                    : `${flight.stops} stop${
                                        flight.stops > 1 ? "s" : ""
                                      }`}
                                </div>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-2xl font-bold text-primary">
                                {formatCurrency(flight.price.amount)}
                              </div>
                            </div>
                          </div>

                          <div className="border-t border-border pt-3">
                            <div className="space-y-2">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-2">
                                  <Calendar className="h-4 w-4 text-text-secondary" />
                                  <span className="text-sm font-medium">
                                    Date
                                  </span>
                                </div>
                                <span className="text-sm">
                                  {formatDate(
                                    flight.segments[0].departure.time
                                  )}
                                </span>
                              </div>
                              <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-2">
                                  <Clock className="h-4 w-4 text-text-secondary" />
                                  <span className="text-sm font-medium">
                                    Duration
                                  </span>
                                </div>
                                <span className="text-sm">
                                  {Math.floor(flight.duration / 60)}h{" "}
                                  {flight.duration % 60}m
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Passenger Details */}
                        <div className="bg-surface rounded-xl p-4 mb-4">
                          <h4 className="font-semibold mb-2">
                            Passenger Details
                          </h4>
                          <div className="space-y-1 text-sm">
                            <div className="flex justify-between">
                              <span className="text-text-secondary">Name:</span>
                              <span>
                                {passengerInfo.firstName}{" "}
                                {passengerInfo.lastName}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-text-secondary">
                                Email:
                              </span>
                              <span>{passengerInfo.email}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-text-secondary">
                                Phone:
                              </span>
                              <span>{passengerInfo.phone}</span>
                            </div>
                          </div>
                        </div>

                        {/* Payment Details */}
                        <div className="bg-surface rounded-xl p-4 mb-6">
                          <h4 className="font-semibold mb-2">Payment Method</h4>
                          <div className="space-y-1 text-sm">
                            <div className="flex justify-between">
                              <span className="text-text-secondary">Card:</span>
                              <span>
                                {getCardType(paymentInfo.cardNumber)} ••••{" "}
                                {paymentInfo.cardNumber.slice(-4)}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-text-secondary">
                                Expires:
                              </span>
                              <span>{paymentInfo.expiry}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-text-secondary">
                                Name on Card:
                              </span>
                              <span>{paymentInfo.name}</span>
                            </div>
                          </div>
                        </div>

                        {/* Security Notice */}
                        <div className="bg-success/10 border border-success/20 rounded-xl p-4 mb-6">
                          <div className="flex items-start">
                            <Lock className="h-5 w-5 text-success mr-2 mt-0.5" />
                            <div>
                              <h4 className="font-medium text-success mb-1">
                                Secure Payment
                              </h4>
                              <p className="text-sm text-success">
                                Your payment is encrypted and secure. We never
                                store your card details.
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Price Breakdown */}
                    <div className="bg-surface rounded-xl p-4 mt-6">
                      <h4 className="font-semibold mb-3">Price Breakdown</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-text-secondary">Base Fare</span>
                          <span>
                            {formatCurrency(flight.price.amount * 0.7)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-text-secondary">
                            Taxes & Fees
                          </span>
                          <span>
                            {formatCurrency(flight.price.amount * 0.2)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-text-secondary">
                            Service Charge
                          </span>
                          <span>
                            {formatCurrency(flight.price.amount * 0.1)}
                          </span>
                        </div>
                        <div className="border-t border-border pt-2">
                          <div className="flex justify-between font-bold text-lg">
                            <span>Total</span>
                            <span className="text-primary">
                              {formatCurrency(flight.price.amount)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="sticky bottom-0 bg-white border-t border-border p-6">
                    <div className="flex justify-between">
                      {step > 1 ? (
                        <button
                          onClick={() => setStep(step - 1)}
                          className="px-6 py-3 border border-border text-text-primary rounded-lg font-medium hover:bg-surface transition-colors"
                        >
                          Back
                        </button>
                      ) : (
                        <div></div>
                      )}

                      <button
                        onClick={() => {
                          if (step < 3) {
                            setStep(step + 1);
                          } else {
                            handleBooking();
                          }
                        }}
                        disabled={
                          isProcessing ||
                          (step === 1 &&
                            (!passengerInfo.firstName ||
                              !passengerInfo.lastName ||
                              !passengerInfo.email ||
                              !passengerInfo.phone)) ||
                          (step === 2 &&
                            (!paymentInfo.cardNumber ||
                              !paymentInfo.expiry ||
                              !paymentInfo.cvv ||
                              !paymentInfo.name))
                        }
                        className="px-6 py-3 bg-primary text-white rounded-lg font-medium hover:bg-primary-dark transition-colors flex items-center gap-2 disabled:opacity-50"
                      >
                        {isProcessing ? (
                          <>
                            <Loader className="h-5 w-5 animate-spin" />
                            Processing...
                          </>
                        ) : step < 3 ? (
                          "Continue"
                        ) : (
                          <>
                            <CreditCard className="h-5 w-5" />
                            Confirm & Pay
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
