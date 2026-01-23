// src/components/BookingModal.tsx
import React, { useState } from "react";
import { FlightOffer } from "@/types";
import { motion, AnimatePresence } from "framer-motion";
import { X, CreditCard, User, Lock, CheckCircle, Loader } from "lucide-react";

interface BookingModalProps {
  flight: FlightOffer | null;
  isOpen: boolean;
  onClose: () => void;
  onComplete: () => void;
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

  const handleBooking = async () => {
    setIsProcessing(true);

    // Simulate API call
    setTimeout(() => {
      setIsProcessing(false);
      setBookingComplete(true);

      // In real app, this would:
      // 1. Submit booking to backend
      // 2. Process payment
      // 3. Generate booking confirmation

      setTimeout(() => {
        onComplete();
        onClose();
        setStep(1);
        setBookingComplete(false);
      }, 3000);
    }, 2000);
  };

  if (!flight) return null;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: flight.price.currency,
    }).format(amount);
  };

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
                  <div className="bg-surface rounded-xl p-4 mb-6">
                    <div className="font-medium">
                      Booking Reference: SKY-
                      {Math.random().toString(36).substr(2, 8).toUpperCase()}
                    </div>
                    <div className="text-sm text-text-secondary">
                      {flight.segments[0].flightNumber} •{" "}
                      {flight.segments[0].airline.name}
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
                                First Name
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
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-text-secondary mb-1">
                                Last Name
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
                              />
                            </div>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-text-secondary mb-1">
                              Email Address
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
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-text-secondary mb-1">
                              Phone Number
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
                              Card Number
                            </label>
                            <div className="relative">
                              <CreditCard className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-text-secondary" />
                              <input
                                type="text"
                                value={paymentInfo.cardNumber}
                                onChange={(e) =>
                                  setPaymentInfo({
                                    ...paymentInfo,
                                    cardNumber: e.target.value,
                                  })
                                }
                                className="w-full pl-10 pr-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                                placeholder="1234 5678 9012 3456"
                              />
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-text-secondary mb-1">
                                Expiry Date
                              </label>
                              <input
                                type="text"
                                value={paymentInfo.expiry}
                                onChange={(e) =>
                                  setPaymentInfo({
                                    ...paymentInfo,
                                    expiry: e.target.value,
                                  })
                                }
                                className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                                placeholder="MM/YY"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-text-secondary mb-1">
                                CVV
                              </label>
                              <input
                                type="text"
                                value={paymentInfo.cvv}
                                onChange={(e) =>
                                  setPaymentInfo({
                                    ...paymentInfo,
                                    cvv: e.target.value,
                                  })
                                }
                                className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                                placeholder="123"
                              />
                            </div>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-text-secondary mb-1">
                              Name on Card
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
                        <div className="bg-surface rounded-xl p-4 mb-6">
                          <div className="flex justify-between items-center mb-4">
                            <div>
                              <div className="font-semibold">
                                {flight.segments[0].airline.name}
                              </div>
                              <div className="text-sm text-text-secondary">
                                {flight.segments[0].flightNumber}
                              </div>
                            </div>
                            <div className="text-2xl font-bold text-primary">
                              {formatCurrency(flight.price.amount)}
                            </div>
                          </div>

                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                              <span className="text-text-secondary">
                                Passenger:
                              </span>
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
                                Payment:
                              </span>
                              <span>
                                •••• {paymentInfo.cardNumber.slice(-4)}
                              </span>
                            </div>
                          </div>
                        </div>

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

                    {/* Price Summary */}
                    <div className="bg-surface rounded-xl p-4 mt-6">
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-text-secondary">
                            Flight Price
                          </span>
                          <span>
                            {formatCurrency(
                              flight.price.baseFare || flight.price.amount * 0.7
                            )}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-text-secondary">
                            Taxes & Fees
                          </span>
                          <span>
                            {formatCurrency(
                              flight.price.taxes || flight.price.amount * 0.2
                            )}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-text-secondary">
                            Service Fee
                          </span>
                          <span>
                            {formatCurrency(
                              flight.price.fees || flight.price.amount * 0.1
                            )}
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
                        disabled={isProcessing}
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
