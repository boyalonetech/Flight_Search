import React from "react";
import { FlightSearch } from "./FlightSearch";
import { FlightResults } from "./FlightResults";
import { PriceGraph } from "./PriceGraph";
import { FlightFilters } from "./FlightFilters";
import { useFlightStore } from "../store/flightStore";
import { Plane, Shield, Clock, TrendingUp } from "lucide-react";
import { FlightSearchLg } from "./FlightSearchLg";

export const Layout: React.FC = () => {
  const { isLoading, error } = useFlightStore();

  return (
    <div className="min-h-screen bg-surface">
      {/* Header */}
      <header className="bg-white border-b border-border shadow-sm">
        <div className="container xl:mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Plane className="h-8 w-8 text-primary" />
              <h1 className="text-2xl font-bold text-text-primary">
                SkyFinder
              </h1>
            </div>

            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-2 text-sm text-text-secondary">
                <Shield className="h-4 w-4" />
                <span>Secure Booking</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-text-secondary">
                <Clock className="h-4 w-4" />
                <span>24/7 Support</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-text-secondary">
                <TrendingUp className="h-4 w-4" />
                <span>Best Price Guarantee</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="lg:block xl:hidden">
        <FlightSearchLg />
      </div>

      {/* Main Content */}
      <main className="xl:container xl:mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Left Sidebar - Search & Filters */}
          <div className="lg:col-span-1 xl:block lg:hidden space-y-6">
            <div className="bg-white rounded-lg border border-border shadow-sm">
              <FlightSearch />
            </div>
            <div className="bg-white rounded-lg border border-border shadow-sm">
              <FlightFilters />
            </div>
          </div>

          {/* Main Content - Results & Graph */}
          <div className="lg:col-span-3 space-y-6 xl:w-auto lg:w-[97vw]">
            <div className="bg-white rounded-lg border border-border shadow-sm">
              <PriceGraph />
            </div>

            <div className="bg-white rounded-lg border border-border shadow-sm">
              {error && (
                <div className="p-4 bg-error/10 border border-error/20 rounded-lg m-4">
                  <p className="text-error text-sm">{error}</p>
                </div>
              )}

              {isLoading ? (
                <div className="p-8">
                  <div className="animate-pulse space-y-4">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="h-32 bg-surface rounded-lg"></div>
                    ))}
                  </div>
                </div>
              ) : (
                <FlightResults />
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-border mt-8">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="mb-4 md:mb-0">
              <p className="text-sm text-text-secondary">
                © 2024 SkyFinder. All rights reserved.
              </p>
            </div>
            <div className="flex space-x-6">
              <a
                href="#"
                className="text-sm text-text-secondary hover:text-primary transition-colors"
              >
                Privacy Policy
              </a>
              <a
                href="#"
                className="text-sm text-text-secondary hover:text-primary transition-colors"
              >
                Terms of Service
              </a>
              <a
                href="#"
                className="text-sm text-text-secondary hover:text-primary transition-colors"
              >
                Contact Us
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
