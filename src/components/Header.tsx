import React, { useState } from "react";
import {
  Plane,
  Menu,
  X,
  Search,
  User,
  Bell,
  BookOpen,
  Sparkles,
  ChevronRight,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export const Header: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeNav, setActiveNav] = useState("flights");

  const navItems = [
    { id: "flights", label: "Flights", icon: Plane },
    { id: "explore", label: "Explore", icon: Search },
    { id: "deals", label: "Deals", icon: Bell },
  ];

  return (
    <header className="fixed md:absolute top-4 mb-4 z-50 w-full  ">
      <div className=" mx-6 px-4 lg:px-6 border-t border-gray-300/50 backdrop-blur-2xl  bg-white backdrop-blur-2xl shadow rounded-3xl">
        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center justify-between h-20">
          {/* LEFT - Logo */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-3"
          >
            <div className="relative group">
              {/* Animated background */}
              <motion.div
                className="absolute -inset-2 rounded-2xl bg-gradient-to-r from-blue-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 blur-xl"
                animate={{
                  rotate: [0, 360],
                }}
                transition={{
                  rotate: {
                    duration: 20,
                    repeat: Infinity,
                    ease: "linear",
                  },
                }}
              />

              {/* Logo container */}
              <div className="relative hidden">
                {/* Flying trail effect */}
                <motion.div
                  className="absolute -right-1 top-1/2 h-0.5 w-0 bg-gradient-to-r from-blue-500/50 to-transparent"
                  animate={{
                    width: ["0px", "16px", "0px"],
                    opacity: [0, 1, 0],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    repeatDelay: 1,
                  }}
                />
              </div>
            </div>

            <div>
              <h1 className="text-2xl font-bold font-bold head text-blue-700/90">
                Sky Finder
              </h1>
            </div>
          </motion.div>

          {/* CENTER - Navigation */}
          <div className="absolute left-1/2 transform -translate-x-1/2">
            <div className="flex items-center gap-2 text-black rounded-2xl p-2  ">
              {navItems.map((item, index) => (
                <motion.button
                  key={item.id}
                  onClick={() => setActiveNav(item.id)}
                  className={`relative flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <item.icon
                    className={`h-4 w-4 ${
                      activeNav === item.id ? "text-black" : "text-black"
                    }`}
                  />
                  {item.label}

                  {/* Active indicator */}
                  {activeNav === item.id && (
                    <motion.div
                      className="absolute inset-0 rounded-xl border-2 border-white/30"
                      layoutId="activeNav"
                      transition={{
                        type: "spring",
                        stiffness: 300,
                        damping: 30,
                      }}
                    />
                  )}
                </motion.button>
              ))}
            </div>
          </div>

          {/* RIGHT - Actions */}
          <motion.div
            className="flex items-center gap-4"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            {/* Notification Bell */}
            <button className="relative p-2.5 rounded-xl  shadow-sm text-white border-gray-200/50 hover:shadow-md transition-all group">
              <Bell className="h-5 w-5 text-gray-800 group-hover:text-blue-600" />
              <span className="absolute -top-1 -right-1 h-3 w-3 bg-red-500 rounded-full border-2 border-white" />
            </button>

            {/* Sign In Button */}
            <button className="flex items-center gap-2 px-3 py-2.5 rounded-xl  text-black font-medium shadow-lg hover:shadow-xl hover:scale-105 transition-all active:scale-95">
              <User className="h-4 w-4" />
            </button>

            {/* Book Now Button */}
            <motion.button
              className="relative overflow-hidden group px-8 py-3 rounded-xl bg-blue-600 text-white font-semibold shadow-lg"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {/* Shimmer effect */}
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                animate={{
                  x: ["-100%", "100%"],
                }}
                transition={{
                  x: {
                    duration: 1.5,
                    repeat: Infinity,
                    ease: "linear",
                  },
                }}
              />

              <span className="relative flex items-center gap-2">
                <BookOpen className="h-5 w-5" />
              </span>
            </motion.button>
          </motion.div>
        </nav>

        {/* Mobile Navigation */}
        <nav className="lg:hidden flex items-center justify-between h-16">
          {/* Mobile Logo */}
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-gradient-to-br from-white to-gray-50 p-2 border border-gray-200/50">
              <Plane className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                AirWise
              </h1>
            </div>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="p-2 rounded-xl bg-gradient-to-br from-white to-gray-50 shadow-sm border border-gray-200/50"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? (
              <X className="h-6 w-6 text-gray-700" />
            ) : (
              <Menu className="h-6 w-6 text-gray-700" />
            )}
          </button>
        </nav>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            className="lg:hidden fixed inset-0 z-40 pt-16"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {/* Backdrop */}
            <div
              className="absolute inset-0 bg-black/20 backdrop-blur-sm"
              onClick={() => setMobileMenuOpen(false)}
            />

            {/* Menu Panel */}
            <motion.div
              className="absolute right-4 left-4 top-20 bg-white/95 backdrop-blur-xl rounded-2xl border border-gray-200/50 shadow-2xl overflow-hidden"
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
            >
              <div className="p-4">
                {/* Navigation Items */}
                <div className="space-y-2 mb-6">
                  {navItems.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveNav(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium ${
                        activeNav === item.id
                          ? "bg-gradient-to-r from-blue-50 to-purple-50 text-blue-600"
                          : "text-gray-700 hover:bg-gray-100"
                      }`}
                    >
                      <item.icon
                        className={`h-5 w-5 ${
                          activeNav === item.id
                            ? "text-blue-600"
                            : "text-gray-500"
                        }`}
                      />
                      {item.label}
                      {activeNav === item.id && (
                        <ChevronRight className="ml-auto h-4 w-4 text-blue-600" />
                      )}
                    </button>
                  ))}
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-2 gap-3 pt-4 border-t border-gray-200/50">
                  <button className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-br from-white to-gray-50 border border-gray-200/50 font-medium text-gray-700">
                    <Bell className="h-4 w-4" />
                    Notifications
                  </button>
                  <button className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-medium shadow-md">
                    <User className="h-4 w-4" />
                    Sign In
                  </button>
                </div>

                {/* Book Now Button */}
                <button className="w-full mt-4 py-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-semibold shadow-lg flex items-center justify-center gap-2">
                  <BookOpen className="h-5 w-5" />
                  Book Now
                  <Sparkles className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
