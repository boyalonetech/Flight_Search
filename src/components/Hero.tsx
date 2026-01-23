import React, { useState } from "react";
import {
  Plane,
  Search,
  Calendar,
  Users,
  ChevronDown,
  ArrowRightLeft,
  Settings,
  Sparkles,
  MapPin,
} from "lucide-react";
import { motion } from "framer-motion";

export const Hero: React.FC = () => {
  const tabs = [
    { id: "round-trip", label: "Round trip" },
    { id: "one-way", label: "One way" },
    { id: "multi-city", label: "Multi-city" },
  ];

  const cabinClasses = [
    { value: "economy", label: "Economy" },
    { value: "premium", label: "Premium Economy" },
    { value: "business", label: "Business" },
    { value: "first", label: "First Class" },
  ];

  const popularDestinations = [
    { city: "New York", code: "JFK", price: "$299", icon: "✈️" },
    { city: "London", code: "LHR", price: "$499", icon: "🌍" },
    { city: "Tokyo", code: "HND", price: "$699", icon: "🗼" },
    { city: "Paris", code: "CDG", price: "$399", icon: "🗼" },
    { city: "Dubai", code: "DXB", price: "$599", icon: "🌆" },
    { city: "Sydney", code: "SYD", price: "$799", icon: "🇦🇺" },
  ];

  return (
    <section className="relative bg-transparent">
      {/* Subtle Grid Pattern */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute hidden inset-0 bg-[linear-gradient(to_right,#f0f0f0_1px,transparent_1px),linear-gradient(to_bottom,#f0f0f0_1px,transparent_1px)] bg-[size:3rem_3rem] opacity-10" />
      </div>

      <div className="relative z-10 container mx-auto px-4 lg:px-6 py-16 lg:py-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-6xl mx-auto"
        >
          {/* Hero Text */}
          <div className="text-center mt-8">
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="inline-flex items-center gap-2 bg-black/50 backdrop-blur-sm px-4 py-2 rounded-full mb-6 border border-black/10"
            >
              <Search className="h-4 w-4 text-white" />
              <span className="text-sm font-medium text-white">
                Discover Amazing Destinations
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-4xl lg:text-6xl head font-bold text-white mb-6 leading-tight"
            >
              Find Your Perfect
              <br />
              <span className="text-white">Flight Experience</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-lg text-gray-100 head max-w-2xl mx-auto"
            >
              Search, compare, and book flights with real-time prices, smart
              filters, and personalized recommendations.
            </motion.p>
          </div>

          {/* Popular Destinations */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="mt-16 hidden"
          >
            <h3 className="text-2xl font-bold text-black mb-6 text-center">
              Popular Destinations
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {popularDestinations.map((destination) => (
                <button
                  key={destination.city}
                  className="group relative bg-white rounded-xl border border-gray-200 p-4 hover:border-black hover:shadow-lg transition-all duration-300"
                >
                  <div className="text-2xl mb-2">{destination.icon}</div>
                  <div className="text-center">
                    <div className="font-bold text-black group-hover:text-gray-800">
                      {destination.city}
                    </div>
                    <div className="text-sm text-gray-500">
                      {destination.code}
                    </div>
                    <div className="text-lg font-bold text-black mt-2">
                      {destination.price}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </motion.div>

          {/* Stats Section */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="mt-16 pt-8 border-t hidden border-gray-200"
          >
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { label: "Live Prices", value: "Updated every 5 min" },
                { label: "Airline Partners", value: "200+" },
                { label: "Destinations", value: "5,000+" },
                { label: "Happy Travelers", value: "1M+" },
              ].map((stat, i) => (
                <div
                  key={stat.label}
                  className="bg-gray-50 rounded-xl p-4 border border-gray-200"
                >
                  <div className="text-sm text-gray-600">{stat.label}</div>
                  <div className="text-xl font-bold text-black">
                    {stat.value}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Features */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="mt-16 hidden"
          >
            <div className="flex flex-wrap items-center justify-center gap-8 text-gray-600">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5" />
                <span className="text-sm">Best Price Guarantee</span>
              </div>
              <div className="flex items-center gap-2">
                <Plane className="h-5 w-5" />
                <span className="text-sm">Real-time Availability</span>
              </div>
              <div className="flex items-center gap-2">
                <Search className="h-5 w-5" />
                <span className="text-sm">Smart Search</span>
              </div>
              <div className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                <span className="text-sm">Flexible Options</span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};
