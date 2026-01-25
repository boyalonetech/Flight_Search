import React, { useState } from "react";
import { useBookingStore } from "../store/bookingStore";
import { motion } from "framer-motion";
import {
  Plane,
  Receipt,
  Trash2,
  Download,
  Filter,
  CheckCircle,
  Clock as ClockIcon,
  XCircle,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Header } from "../components/Layout/Header";

export const BookingsPage: React.FC = () => {
  const {
    bookings,
    removeBooking,
    cancelBooking,
    getTotalSpent,
    clearBookings,
  } = useBookingStore();
  const [filter, setFilter] = useState<
    "all" | "confirmed" | "pending" | "cancelled"
  >("all");
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(
    null
  );

  const filteredBookings = bookings.filter((booking) => {
    if (filter === "all") return true;
    return booking.status === filter;
  });

  const formatCurrency = (amount: number, currency: string = "USD") => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "confirmed":
        return <CheckCircle className="h-5 w-5 text-success" />;
      case "pending":
        return <ClockIcon className="h-5 w-5 text-warning" />;
      case "cancelled":
        return <XCircle className="h-5 w-5 text-error" />;
      default:
        return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmed":
        return "bg-success/10 text-success border-success/20";
      case "pending":
        return "bg-warning/10 text-warning border-warning/20";
      case "cancelled":
        return "bg-error/10 text-error border-error/20";
      default:
        return "bg-gray-100 text-gray-600 border-gray-200";
    }
  };

  const handleExportBookings = () => {
    const dataStr = JSON.stringify(bookings, null, 2);
    const dataUri =
      "data:application/json;charset=utf-8," + encodeURIComponent(dataStr);

    const exportFileDefaultName = `flight-bookings-${
      new Date().toISOString().split("T")[0]
    }.json`;

    const linkElement = document.createElement("a");
    linkElement.setAttribute("href", dataUri);
    linkElement.setAttribute("download", exportFileDefaultName);
    linkElement.click();
  };

  if (bookings.length === 0) {
    return (
      <div className="min-h-screen bg-surface py-8">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-2xl shadow-sm border border-border p-8 text-center">
              <div className="mx-auto h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                <Receipt className="h-8 w-8 text-primary" />
              </div>
              <h1 className="text-2xl font-bold text-text-primary mb-2">
                No Bookings Yet
              </h1>
              <p className="text-text-secondary mb-6">
                You haven't made any flight bookings yet. Book a flight to see
                it here!
              </p>
              <Link
                to="/#search"
                className="inline-flex items-center px-6 py-3 bg-primary text-white rounded-lg font-medium hover:bg-primary-dark transition-colors"
              >
                <Plane className="h-5 w-5 mr-2" />
                Search Flights
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <Header />
      <div className="min-h-screen bg-surface py-8 mt-20 ">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            {/* Header */}
            <div className="mb-8">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div>
                  <h1 className="text-3xl font-bold text-text-primary">
                    My Bookings
                  </h1>
                  <p className="text-text-secondary mt-1">
                    Manage and track all your flight reservations
                  </p>
                </div>
                <div className="flex items-center space-x-3">
                  <button
                    onClick={handleExportBookings}
                    className="flex items-center px-4 py-2 border border-border text-text-primary rounded-lg hover:bg-white transition-colors"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Export
                  </button>
                  <button
                    onClick={() => {
                      if (
                        window.confirm(
                          "Are you sure you want to clear all bookings? This cannot be undone."
                        )
                      ) {
                        clearBookings();
                      }
                    }}
                    className="flex items-center px-4 py-2 border border-error text-error rounded-lg hover:bg-error/5 transition-colors"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Clear All
                  </button>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-white rounded-xl border border-border p-4">
                  <div className="text-2xl font-bold text-text-primary">
                    {bookings.length}
                  </div>
                  <div className="text-text-secondary text-sm">
                    Total Bookings
                  </div>
                </div>
                <div className="bg-white rounded-xl border border-border p-4">
                  <div className="text-2xl font-bold text-success">
                    {formatCurrency(getTotalSpent())}
                  </div>
                  <div className="text-text-secondary text-sm">Total Spent</div>
                </div>
                <div className="bg-white rounded-xl border border-border p-4">
                  <div className="text-2xl font-bold text-text-primary">
                    {bookings.filter((b) => b.status === "confirmed").length}
                  </div>
                  <div className="text-text-secondary text-sm">
                    Active Bookings
                  </div>
                </div>
              </div>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-xl border border-border p-4 mb-6">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center">
                  <Filter className="h-5 w-5 text-text-secondary mr-2" />
                  <span className="text-text-primary font-medium">
                    Filter by:
                  </span>
                </div>
                {(["all", "confirmed", "pending", "cancelled"] as const).map(
                  (filterType) => (
                    <button
                      key={filterType}
                      onClick={() => setFilter(filterType)}
                      className={`px-4 py-2 rounded-lg capitalize transition-colors ${
                        filter === filterType
                          ? "bg-primary text-white"
                          : "bg-surface text-text-secondary hover:bg-border"
                      }`}
                    >
                      {filterType}
                    </button>
                  )
                )}
              </div>
            </div>

            {/* Bookings List */}
            <div className="space-y-4">
              {filteredBookings.map((booking) => (
                <motion.div
                  key={booking.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white rounded-2xl border border-border overflow-hidden hover:shadow-md transition-shadow"
                >
                  <div className="p-6">
                    {/* Booking Header */}
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-4">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <div
                            className={`px-3 py-1 rounded-full border text-sm font-medium flex items-center gap-1 ${getStatusColor(
                              booking.status
                            )}`}
                          >
                            {getStatusIcon(booking.status)}
                            <span className="capitalize">{booking.status}</span>
                          </div>
                          <div className="font-mono text-sm text-text-secondary">
                            Ref: {booking.bookingReference}
                          </div>
                        </div>
                        <div className="text-2xl font-bold text-primary">
                          {formatCurrency(booking.totalPrice, booking.currency)}
                        </div>
                      </div>

                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() =>
                            setSelectedBookingId(
                              selectedBookingId === booking.id
                                ? null
                                : booking.id
                            )
                          }
                          className="px-4 py-2 border border-border text-text-primary rounded-lg hover:bg-surface transition-colors"
                        >
                          {selectedBookingId === booking.id
                            ? "Hide Details"
                            : "View Details"}
                        </button>
                        {booking.status !== "cancelled" && (
                          <button
                            onClick={() => {
                              if (
                                window.confirm(
                                  "Are you sure you want to cancel this booking?"
                                )
                              ) {
                                cancelBooking(booking.id);
                              }
                            }}
                            className="px-4 py-2 border border-error text-error rounded-lg hover:bg-error/5 transition-colors"
                          >
                            Cancel
                          </button>
                        )}
                        <button
                          onClick={() => {
                            if (
                              window.confirm(
                                "Are you sure you want to delete this booking record?"
                              )
                            ) {
                              removeBooking(booking.id);
                            }
                          }}
                          className="p-2 text-text-secondary hover:text-error hover:bg-error/5 rounded-lg transition-colors"
                          title="Delete booking"
                        >
                          <Trash2 className="h-5 w-5" />
                        </button>
                      </div>
                    </div>

                    {/* Flight Summary */}
                    <div className="border-t border-border pt-4">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          <div className="h-12 w-12 bg-surface rounded-lg flex items-center justify-center">
                            <span className="font-bold text-lg">
                              {booking.flight.segments[0].airline.code}
                            </span>
                          </div>
                          <div>
                            <div className="font-semibold">
                              {booking.flight.segments[0].airline.name}
                            </div>
                            <div className="text-sm text-text-secondary">
                              Flight {booking.flight.segments[0].flightNumber} •{" "}
                              {booking.flight.stops === 0
                                ? "Non-stop"
                                : `${booking.flight.stops} stop${
                                    booking.flight.stops > 1 ? "s" : ""
                                  }`}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm text-text-secondary">
                            Booked on
                          </div>
                          <div className="font-medium">
                            {formatDate(booking.bookingDate)}
                          </div>
                        </div>
                      </div>

                      {/* Route */}
                      <div className="bg-surface rounded-xl p-4">
                        <div className="flex items-center justify-between">
                          <div className="text-center">
                            <div className="text-xl font-bold">
                              {
                                booking.flight.segments[0].departure.airport
                                  .iataCode
                              }
                            </div>
                            <div className="text-sm text-text-secondary">
                              {new Date(
                                booking.flight.segments[0].departure.time
                              ).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </div>
                            <div className="text-xs text-text-secondary mt-1">
                              {
                                booking.flight.segments[0].departure.airport
                                  .city
                              }
                            </div>
                          </div>

                          <div className="flex-1 px-4">
                            <div className="relative">
                              <div className="h-1 bg-border rounded-full"></div>
                              <div className="absolute left-0 top-1/2 transform -translate-y-1/2 w-full flex justify-between">
                                <div className="h-3 w-3 bg-primary rounded-full"></div>
                                <div className="h-3 w-3 bg-primary rounded-full"></div>
                              </div>
                              <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2">
                                <Plane className="h-5 w-5 text-text-secondary" />
                              </div>
                            </div>
                            <div className="text-center text-sm text-text-secondary mt-2">
                              {Math.floor(booking.flight.duration / 60)}h{" "}
                              {booking.flight.duration % 60}m
                            </div>
                          </div>

                          <div className="text-center">
                            <div className="text-xl font-bold">
                              {
                                booking.flight.segments[
                                  booking.flight.segments.length - 1
                                ].arrival.airport.iataCode
                              }
                            </div>
                            <div className="text-sm text-text-secondary">
                              {new Date(
                                booking.flight.segments[
                                  booking.flight.segments.length - 1
                                ].arrival.time
                              ).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </div>
                            <div className="text-xs text-text-secondary mt-1">
                              {
                                booking.flight.segments[
                                  booking.flight.segments.length - 1
                                ].arrival.airport.city
                              }
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Expanded Details */}
                      {selectedBookingId === booking.id && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="mt-6 border-t border-border pt-6"
                        >
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Passenger Details */}
                            <div>
                              <h3 className="font-semibold text-text-primary mb-3">
                                Passenger Information
                              </h3>
                              <div className="bg-surface rounded-xl p-4">
                                <div className="space-y-2">
                                  <div className="flex justify-between">
                                    <span className="text-text-secondary">
                                      Name:
                                    </span>
                                    <span className="font-medium">
                                      {booking.passengerInfo.firstName}{" "}
                                      {booking.passengerInfo.lastName}
                                    </span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-text-secondary">
                                      Email:
                                    </span>
                                    <span className="font-medium">
                                      {booking.passengerInfo.email}
                                    </span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-text-secondary">
                                      Phone:
                                    </span>
                                    <span className="font-medium">
                                      {booking.passengerInfo.phone}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Payment Details */}
                            <div>
                              <h3 className="font-semibold text-text-primary mb-3">
                                Payment Information
                              </h3>
                              <div className="bg-surface rounded-xl p-4">
                                <div className="space-y-2">
                                  <div className="flex justify-between">
                                    <span className="text-text-secondary">
                                      Card:
                                    </span>
                                    <span className="font-medium">
                                      {booking.paymentInfo.cardType} ••••{" "}
                                      {booking.paymentInfo.lastFour}
                                    </span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-text-secondary">
                                      Status:
                                    </span>
                                    <span
                                      className={`px-2 py-1 rounded text-sm font-medium ${getStatusColor(
                                        booking.status
                                      )}`}
                                    >
                                      {booking.status.charAt(0).toUpperCase() +
                                        booking.status.slice(1)}
                                    </span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-text-secondary">
                                      Booking Date:
                                    </span>
                                    <span className="font-medium">
                                      {new Date(
                                        booking.bookingDate
                                      ).toLocaleDateString()}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Price Breakdown */}
                          <div className="mt-6">
                            <h3 className="font-semibold text-text-primary mb-3">
                              Price Breakdown
                            </h3>
                            <div className="bg-surface rounded-xl p-4">
                              <div className="space-y-2">
                                {booking.flight.price.baseFare && (
                                  <div className="flex justify-between">
                                    <span className="text-text-secondary">
                                      Base Fare:
                                    </span>
                                    <span>
                                      {formatCurrency(
                                        booking.flight.price.baseFare,
                                        booking.currency
                                      )}
                                    </span>
                                  </div>
                                )}
                                {booking.flight.price.taxes && (
                                  <div className="flex justify-between">
                                    <span className="text-text-secondary">
                                      Taxes & Fees:
                                    </span>
                                    <span>
                                      {formatCurrency(
                                        booking.flight.price.taxes,
                                        booking.currency
                                      )}
                                    </span>
                                  </div>
                                )}
                                {booking.flight.price.fees && (
                                  <div className="flex justify-between">
                                    <span className="text-text-secondary">
                                      Service Charge:
                                    </span>
                                    <span>
                                      {formatCurrency(
                                        booking.flight.price.fees,
                                        booking.currency
                                      )}
                                    </span>
                                  </div>
                                )}
                                <div className="border-t border-border pt-2">
                                  <div className="flex justify-between font-bold text-lg">
                                    <span>Total Paid:</span>
                                    <span className="text-primary">
                                      {formatCurrency(
                                        booking.totalPrice,
                                        booking.currency
                                      )}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
