import React, { useEffect, useState } from "react";
import { FlightSearch } from "./FlightSearch";
import { FlightResults } from "./FlightResults";
import { PriceGraph } from "./PriceGraph";
import { FlightFilters } from "./FlightFilters";
import { useFlightStore } from "../store/flightStore";
import { Plane, Shield, Clock, TrendingUp } from "lucide-react";
import { FlightSearchLg } from "./FlightSearchLg";
import { BookingModal } from "./BookingModal";
import { FlightOffer } from "@/types";
import { Hero } from "./Hero";
import { Header } from "./Header";
import { useLocation } from "react-router-dom";

export const Layout: React.FC = () => {
  const { isLoading, error } = useFlightStore();
  const [selectedFlight, setSelectedFlight] = useState<FlightOffer | null>(
    null
  );
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  const { hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const el = document.querySelector(hash);
      el?.scrollIntoView({ behavior: "smooth" });
    }
  }, [hash]);

  const handleSelectFlight = (flight: FlightOffer) => {
    setSelectedFlight(flight);
    setShowBookingModal(true);
  };

  const handleViewDetails = (flight: FlightOffer) => {
    setSelectedFlight(flight);
    setShowDetailsModal(true);
  };

  const handleBookingComplete = () => {
    console.log("Booking completed!");
    alert("Booking completed successfully!");
  };

  return (
    <div className="min-h-screen bg-surface">
      {/* Header */}
      <Header />

      {/* Hero Section with Search */}
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-purple-600/20 z-0" />
        <div className="bg-[url('/flight.webp')] bg-cover bg-center bg-no-repeat relative">
          <div className="absolute  inset-0 bg-[linear-gradient(to_right,#f0f0f0_1px,transparent_1px),linear-gradient(to_bottom,#f0f0f0_1px,transparent_1px)] bg-[size:3rem_3rem] opacity-[0.11] z-10" />
          <div className="absolute inset-0 backdrop-blur-[2px] bg-black/20 z-0" />
          <div className=" px-4 py-8 md:py-12 relative z-10">
            <Hero />
            {/* Large Screen Search - Only show on lg screens and above */}
            <div className="hidden lg:block -mt-20" id="search">
              <div className="bg-transparent  rounded-2xl  border-0 border-white/20 p-6 ">
                <FlightSearchLg />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main
        className=" md:px-4 py-6 md:py-8 md:mt-14 md:mt-18 relative z-30"
        id="results"
      >
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Mobile Search & Filters (shown only on small screens) */}
          <div className="lg:hidden space-y-4">
            <div className=" rounded-xl border border-border shadow-sm xl:p-4">
              <FlightSearch />
            </div>
          </div>

          {/* Centered "Book Your Flight" Section */}
          <div className="absolute left-1/2 hidden  transform -translate-y-6 md:-translate-y-none  -translate-x-1/2 -mt-8 lg:flex flex-col items-center justify-center w-full max-w-4xl">
            <h1 className="text-4xl text-center font-bold head text-blue-700/90">
              Book Your Flight
            </h1>

            <p className="mt-2 text-center text-sm hidden md:block text-slate-600 max-w-md">
              Search, compare, and book flights at the best prices — fast and
              hassle-free.
            </p>
          </div>

          {/* Desktop Layout */}
          <div className="lg:col-span-4 space-y-6 mt-50">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mt-20">
              {/* Desktop Filters Sidebar (hidden on mobile) */}
              <div className="hidden lg:block lg:col-span-1">
                <div className="sticky top-6 space-y-6">
                  <div className="bg-white rounded-xl border border-border shadow-sm p-5">
                    <h3 className="text-lg font-semibold text-text-primary mb-4">
                      Filters
                    </h3>
                    <FlightFilters />
                  </div>
                </div>
              </div>

              {/* Main Content Area */}
              <div className="lg:col-span-3 space-y-6">
                {/* Price Graph */}
                <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden">
                  <PriceGraph />
                </div>

                {/* Flight Results */}
                <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden">
                  {error && (
                    <div className="p-4 bg-error/10 border border-error/20 rounded-lg m-4">
                      <p className="text-error text-sm">{error}</p>
                    </div>
                  )}

                  {isLoading ? (
                    <div className="p-8">
                      <div className="animate-pulse space-y-4">
                        {[...Array(3)].map((_, i) => (
                          <div
                            key={i}
                            className="h-32 bg-surface rounded-lg"
                          ></div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <FlightResults
                      onSelectFlight={handleSelectFlight}
                      onViewDetails={handleViewDetails}
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Booking Modal */}
      <BookingModal
        flight={selectedFlight}
        isOpen={showBookingModal}
        onClose={() => {
          setShowBookingModal(false);
          setSelectedFlight(null);
        }}
        onComplete={handleBookingComplete}
      />

      {/* Footer */}
      <footer className="bg-white border-t border-border mt-12">
        <div className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Brand Section */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <Plane className="h-6 w-6 text-primary" />
                <h3 className="text-xl font-bold text-text-primary">
                  SkyFinder Pro
                </h3>
              </div>
              <p className="text-sm text-text-secondary">
                Your trusted partner for finding the best flight deals
                worldwide.
              </p>
              <div className="flex items-center space-x-4 pt-4">
                <div className="flex items-center space-x-2 text-sm text-text-secondary">
                  <Shield className="h-4 w-4" />
                  <span>Secure</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-text-secondary">
                  <Clock className="h-4 w-4" />
                  <span>24/7</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-text-secondary">
                  <TrendingUp className="h-4 w-4" />
                  <span>Best Price</span>
                </div>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="font-semibold text-text-primary mb-4">
                Quick Links
              </h4>
              <ul className="space-y-2">
                <li>
                  <a
                    href="#"
                    className="text-sm text-text-secondary hover:text-primary transition-colors"
                  >
                    Search Flights
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-sm text-text-secondary hover:text-primary transition-colors"
                  >
                    Popular Routes
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-sm text-text-secondary hover:text-primary transition-colors"
                  >
                    Flight Deals
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-sm text-text-secondary hover:text-primary transition-colors"
                  >
                    Travel Guides
                  </a>
                </li>
              </ul>
            </div>

            {/* Company Info */}
            <div>
              <h4 className="font-semibold text-text-primary mb-4">Company</h4>
              <ul className="space-y-2">
                <li>
                  <a
                    href="#"
                    className="text-sm text-text-secondary hover:text-primary transition-colors"
                  >
                    About Us
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-sm text-text-secondary hover:text-primary transition-colors"
                  >
                    Contact Us
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-sm text-text-secondary hover:text-primary transition-colors"
                  >
                    Privacy Policy
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-sm text-text-secondary hover:text-primary transition-colors"
                  >
                    Terms of Service
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Copyright */}
          <div className="border-t border-border mt-8 pt-6 text-center">
            <p className="text-sm text-text-secondary">
              © 2024 SkyFinder Pro. All rights reserved.
            </p>
            <p className="text-xs text-text-secondary mt-1">
              Powered by real-time flight data • Made with ❤️ for travelers
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};
