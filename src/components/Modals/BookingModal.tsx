import React, { useState, useEffect } from "react";
import { FlightOffer } from "@/types";
import { motion, AnimatePresence, PanInfo } from "framer-motion";
import {
  X,
  CreditCard,
  Lock,
  CheckCircle,
  Loader,
  Calendar,
  MapPin,
  Clock,
  ChevronDown,
  User,
  Shield,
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
  const [isDragging, setIsDragging] = useState(false);
  const [dragStartY, setDragStartY] = useState(0);

  const { addBooking } = useBookingStore();

  // Handle drag to dismiss
  const handleDragStart = (info: PanInfo) => {
    setDragStartY(info.point.y);
  };

  const handleDragEnd = (info: PanInfo, event: any) => {
    const dragDistance = info.point.y - dragStartY;
    const dragVelocity = info.velocity.y;

    // Dismiss if dragged down more than 100px or with enough velocity
    if (dragDistance > 100 || dragVelocity > 500) {
      onClose();
    }
  };

  // Prevent body scroll when modal is open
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
              onDragEnd={(_, info) => handleDragEnd(info, event)}
              className={`
                fixed md:relative md:max-w-2xl md:max-h-[90vh]
                inset-x-0 bottom-0 md:inset-auto
                bg-white rounded-t-3xl md:rounded-2xl
                shadow-2xl md:shadow-2xl
                w-full md:w-full
                max-h-[85vh] md:max-h-[90vh]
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

              {bookingComplete ? (
                <div className="p-6 text-center">
                  <div className="mx-auto h-16 w-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                    <CheckCircle className="h-8 w-8 text-green-600" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">
                    Booking Confirmed!
                  </h2>
                  <p className="text-gray-600 mb-6">
                    Your flight has been successfully booked.
                  </p>

                  <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
                    <div className="font-bold text-lg text-blue-600">
                      Booking Reference
                    </div>
                    <div className="text-2xl font-mono text-gray-900 my-2">
                      {bookingReference}
                    </div>
                    <div className="text-sm text-gray-600">
                      Save this reference for future inquiries
                    </div>
                  </div>

                  {/* Flight Summary */}
                  <div className="bg-gray-50 rounded-xl p-4 mb-6">
                    <div className="flex items-center space-x-3 mb-3">
                      <div className="h-10 w-10 bg-white border rounded-lg flex items-center justify-center">
                        <span className="font-bold">
                          {flight.segments[0].airline.code}
                        </span>
                      </div>
                      <div>
                        <div className="font-semibold text-gray-900">
                          {flight.segments[0].airline.name}
                        </div>
                        <div className="text-sm text-gray-600">
                          {flight.segments[0].flightNumber}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2 text-sm">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <MapPin className="h-4 w-4 text-gray-400" />
                          <span className="text-gray-700">Route</span>
                        </div>
                        <span className="font-medium">
                          {flight.segments[0].departure.airport.iataCode} →{" "}
                          {
                            flight.segments[flight.segments.length - 1].arrival
                              .airport.iataCode
                          }
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <Calendar className="h-4 w-4 text-gray-400" />
                          <span className="text-gray-700">Date</span>
                        </div>
                        <span className="font-medium">
                          {formatDate(flight.segments[0].departure.time)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-700">Total Amount</span>
                        <span className="text-xl font-bold text-blue-600">
                          {formatCurrency(flight.price.amount)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={onClose}
                    className="w-full py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <>
                  {/* Header */}
                  <div className="sticky top-0 z-10 bg-white border-b border-gray-200 px-4 py-3 md:px-6 md:py-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h2 className="text-lg md:text-xl font-bold text-gray-900">
                          Book Flight
                        </h2>
                        <p className="text-gray-600 text-xs md:text-sm">
                          {flight.segments[0].departure.airport.city} →{" "}
                          {
                            flight.segments[flight.segments.length - 1].arrival
                              .airport.city
                          }
                        </p>
                      </div>
                      <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors ml-2"
                      >
                        <X className="h-5 w-5 text-gray-600" />
                      </button>
                    </div>

                    {/* Steps - Mobile optimized */}
                    <div className="flex items-center justify-between mt-3">
                      {[1, 2, 3].map((stepNumber) => (
                        <div
                          key={stepNumber}
                          className=" flex flex-col items-center"
                        >
                          <div className="flex items-center w-full">
                            <div
                              className={`h-7 w-7 rounded-full flex items-center justify-center text-sm ${
                                step >= stepNumber
                                  ? "bg-blue-600 text-white"
                                  : "bg-gray-200 text-gray-500"
                              }`}
                            >
                              {stepNumber}
                            </div>
                            {stepNumber < 3 && (
                              <div
                                className={`flex-1 h-1 -mr-[150px] ${
                                  step > stepNumber
                                    ? "bg-blue-600"
                                    : "bg-gray-200"
                                }`}
                              ></div>
                            )}
                          </div>
                          <div className="text-[10px] md:text-xs mt-1 text-center text-gray-600">
                            {stepNumber === 1 && "Passenger"}
                            {stepNumber === 2 && "Payment"}
                            {stepNumber === 3 && "Confirm"}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-4 md:p-6 overflow-y-auto max-h-[calc(85vh-180px)] md:max-h-[calc(90vh-180px)]">
                    {step === 1 && (
                      <div>
                        <div className="flex items-center mb-4">
                          <User className="h-5 w-5 text-blue-600 mr-2" />
                          <h3 className="text-lg font-semibold text-gray-900">
                            Passenger Information
                          </h3>
                        </div>
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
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
                                className="w-full px-3 py-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="John"
                                required
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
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
                                className="w-full px-3 py-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="Doe"
                                required
                              />
                            </div>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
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
                              className="w-full px-3 py-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              placeholder="john@example.com"
                              required
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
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
                              className="w-full px-3 py-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              placeholder="+1 (555) 123-4567"
                              required
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {step === 2 && (
                      <div>
                        <div className="flex items-center mb-4">
                          <CreditCard className="h-5 w-5 text-blue-600 mr-2" />
                          <h3 className="text-lg font-semibold text-gray-900">
                            Payment Details
                          </h3>
                        </div>
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Card Number *
                            </label>
                            <div className="relative">
                              <CreditCard className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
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
                                className="w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="1234 5678 9012 3456"
                                maxLength={16}
                                required
                              />
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                Expiry Date *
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
                                className="w-full px-3 py-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="MM/YY"
                                maxLength={5}
                                required
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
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
                                className="w-full px-3 py-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="123"
                                maxLength={4}
                                required
                              />
                            </div>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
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
                              className="w-full px-3 py-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              placeholder="John Doe"
                              required
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {step === 3 && (
                      <div>
                        <div className="flex items-center mb-4">
                          <Shield className="h-5 w-5 text-blue-600 mr-2" />
                          <h3 className="text-lg font-semibold text-gray-900">
                            Review & Confirm
                          </h3>
                        </div>

                        {/* Flight Summary */}
                        <div className="bg-gray-50 rounded-xl p-4 mb-4">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center space-x-3">
                              <div className="h-10 w-10 bg-white border rounded-lg flex items-center justify-center">
                                <span className="font-bold">
                                  {flight.segments[0].airline.code}
                                </span>
                              </div>
                              <div>
                                <div className="font-semibold text-gray-900">
                                  {flight.segments[0].airline.name}
                                </div>
                                <div className="text-sm text-gray-600">
                                  Flight {flight.segments[0].flightNumber}
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="space-y-2 text-sm">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-2">
                                <Calendar className="h-4 w-4 text-gray-400" />
                                <span className="text-gray-700">Date</span>
                              </div>
                              <span className="font-medium">
                                {formatDate(flight.segments[0].departure.time)}
                              </span>
                            </div>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-2">
                                <Clock className="h-4 w-4 text-gray-400" />
                                <span className="text-gray-700">Duration</span>
                              </div>
                              <span className="font-medium">
                                {Math.floor(flight.duration / 60)}h{" "}
                                {flight.duration % 60}m
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Security Notice - Mobile optimized */}
                        <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-6">
                          <div className="flex items-start">
                            <Lock className="h-5 w-5 text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                            <div>
                              <h4 className="font-medium text-green-800 mb-1 text-sm">
                                Secure Payment
                              </h4>
                              <p className="text-xs text-green-700">
                                Your payment is encrypted and secure. We never
                                store your card details.
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Price Breakdown - Always visible */}
                    <div className="bg-gray-50 rounded-xl p-4 mt-6">
                      <h4 className="font-semibold text-gray-900 mb-3">
                        Price Breakdown
                      </h4>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Base Fare</span>
                          <span>
                            {formatCurrency(flight.price.amount * 0.7)}
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Taxes & Fees</span>
                          <span>
                            {formatCurrency(flight.price.amount * 0.2)}
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Service Charge</span>
                          <span>
                            {formatCurrency(flight.price.amount * 0.1)}
                          </span>
                        </div>
                        <div className="border-t border-gray-200 pt-2">
                          <div className="flex justify-between font-bold text-base">
                            <span className="text-gray-900">Total</span>
                            <span className="text-blue-600">
                              {formatCurrency(flight.price.amount)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Footer with sticky action buttons */}
                  <div className="sticky bottom-0 bg-white border-t border-gray-200 p-4 md:p-6">
                    <div className="flex justify-between items-center">
                      {step > 1 ? (
                        <button
                          onClick={() => setStep(step - 1)}
                          className="px-4 py-2.5 border hidden md:block border-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition-colors text-sm md:text-base md:px-6 md:py-3"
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
                        className="px-4 py-3 sm:py-4  bg-blue-600 text-white rounded-2xl font-medium hover:bg-blue-700 transition-colors flex  justify-center items-center gap-2 disabled:opacity-50 text-sm md:text-base md:px-6 md:py-3 flex-1 md:flex-none md:max-w-none"
                      >
                        {isProcessing ? (
                          <>
                            <Loader className="h-4 w-4 md:h-5 md:w-5 animate-spin" />
                            Processing...
                          </>
                        ) : step < 3 ? (
                          "Continue"
                        ) : (
                          <>
                            <CreditCard className="h-4 w-4 md:h-5 md:w-5" />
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
