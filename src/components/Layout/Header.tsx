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
import { useBookingStore } from "../../store/bookingStore";
import { Link } from "react-router-dom";

export const Header: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeNav, setActiveNav] = useState("flights");

  const navItems = [
    { id: "flights", label: "Flights", icon: Plane },
    { id: "explore", label: "Explore", icon: Search },
    { id: "deals", label: "Deals", icon: Bell },
  ];

  const { bookings } = useBookingStore();

  return (
    <header className="fixed md:fixed top-4 mb-4 z-50 w-full">
      <div className="mx-6 px-4 lg:px-6 border-t border-gray-300/50 backdrop-blur-2xl bg-white/80 shadow-md rounded-3xl">
        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center justify-between h-20">
          {/* LEFT - Logo */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-3"
          >
            <Link to="/" className="relative group">
              <div className="clip-right  px-6 pr-12 py-3 text-blue-600 font-extrabold text-2xl xl:text-3xl  ">
                <h1 className="text-blue-700/90 head ">SkyFinder</h1>
              </div>
            </Link>
          </motion.div>

          {/* CENTER - Navigation */}
          <div className="absolute left-1/2 transform -translate-x-1/2">
            <div className="overflow-hidden flex justify-center gap-2 py-3 px-6">
              {navItems.map((item, index) => (
                <Link
                  key={item.id}
                  to={item.id === "flights" ? "/" : `#${item.id}`}
                  onClick={() => setActiveNav(item.id)}
                  className="relative px-6 py-2 rounded-2xl border-[0.1px] border-black/30 font-bold clip-down-inner overflow-hidden group"
                >
                  <span className="flex items-center gap-2 text-gray-900 transition-transform duration-300 ease-in-out group-hover:-translate-y-full">
                    <item.icon className="h-4 w-4" />
                    {item.label}
                  </span>
                  <span className="absolute inset-0 flex items-center justify-center gap-2 text-white bg-gradient-to-r from-blue-600 to-blue-800 transition-transform duration-300 ease-in-out border border-blue-600 translate-y-[101%] group-hover:translate-y-0">
                    <item.icon className="h-4 w-4" />
                    {item.label}
                  </span>

                  {/* Active indicator */}
                  {activeNav === item.id && (
                    <motion.div
                      className="absolute inset-0 rounded-2xl "
                      layoutId="activeNav"
                      transition={{
                        type: "spring",
                        stiffness: 300,
                        damping: 30,
                      }}
                    />
                  )}
                </Link>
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

            {/* Book Now Button */}
            <Link to="/bookings">
              <div className="relative group ">
                <div className="clip-left bg-gradient-to-r rounded-2xl from-blue-600 to-blue-800 backdrop-blur-lg border border-blue-500/50 px-4 text-white font-bold cursor-pointer transition-all duration-300  hover:scale-105">
                  <motion.button
                    className="relative overflow-hidden px-2 py-3 font-semibold"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {/* Shimmer effect */}
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r rounded-2xl from-transparent via-white/20 to-transparent"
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
                      {/* My Bookings */}
                      {bookings.length > 0 && (
                        <span className="ml-2 h-5 w-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                          {bookings.length}
                        </span>
                      )}
                    </span>
                  </motion.button>
                </div>
              </div>
            </Link>
          </motion.div>
        </nav>

        {/* Mobile Navigation */}
        <nav className="lg:hidden rounded-2xl bg-white flex items-center justify-between h-16 z-50 fixed inset-0">
          {/* Mobile Logo */}
          <div className="flex items-center gap-3">
            <Link to="/" className="cursor-pointer">
              <div className="px-4 py-2 rounded-xl ">
                <h1 className="text-xl font-bold text-blue-700/90 head">
                  SkyFinder
                </h1>
              </div>
            </Link>
          </div>

          {/* Modern Hamburger Menu Button */}
          <button
            className="relative p-3 rounded-xl text-blue-800  group"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            <div className="relative w-6 h-6 flex flex-col justify-center items-center">
              {/* Top line */}
              <span
                className={`absolute w-4 h-0.5 bg-blue-600 rounded-full transition-all duration-300 ${
                  mobileMenuOpen
                    ? "rotate-45 translate-y-0"
                    : "-translate-y-1.5"
                }`}
              />

              {/* Middle line */}
              <span
                className={`absolute w-4 h-0.5 bg-blue-600 rounded-full transition-all duration-300 ${
                  mobileMenuOpen ? "opacity-0" : "opacity-100"
                }`}
              />

              {/* Bottom line */}
              <span
                className={`absolute w-4 h-0.5 bg-blue-600 rounded-full transition-all duration-300 ${
                  mobileMenuOpen
                    ? "-rotate-45 translate-y-0"
                    : "translate-y-1.5"
                }`}
              />

              {/* Hover effect circle */}
              <motion.div
                className="absolute inset-0 rounded-full bg-white/10 opacity-0 group-hover:opacity-100"
                whileHover={{ scale: 1.2 }}
                transition={{ duration: 0.2 }}
              />
            </div>
          </button>
        </nav>
      </div>

      {/* Modern Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            className="lg:hidden fixed inset-0 -z-10 pt-20"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            {/* Backdrop with blur */}
            <motion.div
              className="absolute inset-0 bg-gradient-to-br from-blue-900/20 to-purple-900/20 backdrop-blur-md"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.2 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
            />

            {/* Modern Menu Panel */}
            <motion.div
              className="absolute right-4 left-4 top-24 bg-gradient-to-br from-white/95 to-blue-50/95 backdrop-blur-xl rounded-2xl border border-blue-200/50 shadow-2xl overflow-hidden"
              initial={{ y: -20, opacity: 0, scale: 0.95 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: -20, opacity: 0, scale: 0.95 }}
              transition={{ type: "spring", damping: 25 }}
            >
              {/* Menu header with gradient */}
              <div className="bg-gradient-to-r hidden from-blue-600 to-blue-800 p-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-white font-bold text-lg">Menu</h3>
                  <button
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-2 rounded-lg bg-white/20 hover:bg-white/30 transition-colors"
                  >
                    <X className="h-5 w-5 text-white" />
                  </button>
                </div>
              </div>

              <div className="p-4">
                {/* Navigation Items with modern hover */}
                <div className="space-y-2 mb-6">
                  {navItems.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveNav(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className="relative w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-gray-700 hover:bg-gradient-to-r hover:from-blue-50 hover:to-blue-100 hover:text-blue-700 transition-all group overflow-hidden"
                    >
                      {/* Hover background effect */}
                      <motion.div
                        className="absolute inset-0 bg-gradient-to-r from-blue-600 to-blue-800 opacity-0 group-hover:opacity-10"
                        whileHover={{ scale: 1.05 }}
                      />

                      <item.icon
                        className={`h-5 w-5 ${
                          activeNav === item.id
                            ? "text-blue-600"
                            : "text-gray-500 group-hover:text-blue-600"
                        }`}
                      />

                      <span className="relative">{item.label}</span>

                      {activeNav === item.id && (
                        <ChevronRight className="ml-auto h-4 w-4 text-blue-600 animate-pulse" />
                      )}

                      {/* Hover underline effect */}
                      <motion.div
                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-600 to-blue-400 opacity-0 group-hover:opacity-100"
                        initial={{ scaleX: 0 }}
                        whileHover={{ scaleX: 1 }}
                        transition={{ duration: 0.3 }}
                      />
                    </button>
                  ))}
                </div>

                {/* Divider */}
                <div className="h-px bg-gradient-to-r from-transparent via-blue-200 to-transparent my-4" />

                {/* Action Buttons with modern design */}
                <div className="grid hidden grid-cols-2 gap-3 pt-2">
                  <button className="relative group flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-br from-white to-blue-50 border border-blue-200/50 font-medium text-gray-700 hover:shadow-lg transition-all overflow-hidden">
                    {/* Hover shine effect */}
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                      initial={{ x: "-100%" }}
                      whileHover={{ x: "100%" }}
                      transition={{ duration: 0.5 }}
                    />
                    <Bell className="h-4 w-4 group-hover:text-blue-600 transition-colors" />
                    <span className="relative">Alerts</span>
                  </button>

                  <button className="relative group flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 text-white font-medium shadow-lg hover:shadow-xl transition-all overflow-hidden">
                    {/* Hover shine effect */}
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                      initial={{ x: "-100%" }}
                      whileHover={{ x: "100%" }}
                      transition={{ duration: 0.5 }}
                    />
                    <User className="h-4 w-4 group-hover:text-white transition-colors" />
                    <span className="relative">Sign In</span>
                  </button>
                </div>

                {/* Book Now Button with modern design */}
                <Link to="/bookings" onClick={() => setMobileMenuOpen(false)}>
                  <button className="relative group w-full mt-4 py-4 rounded-xl bg-gradient-to-r from-blue-600 via-blue-700 to-blue-800 text-white font-semibold shadow-lg flex items-center justify-center gap-2 overflow-hidden">
                    {/* Animated gradient background */}
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-blue-500 via-blue-600 to-blue-700"
                      animate={{
                        backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
                      }}
                      transition={{
                        duration: 3,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                      style={{
                        backgroundSize: "200% 200%",
                      }}
                    />

                    {/* Shimmer effect */}
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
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

                    <BookOpen className="h-5 w-5 relative z-10" />
                    <span className="relative z-10">My Bookings</span>
                    {bookings.length > 0 && (
                      <span className="relative z-10 ml-2 h-5 w-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                        {bookings.length}
                      </span>
                    )}
                    <Sparkles className="h-4 w-4 relative z-10 group-hover:rotate-12 transition-transform" />
                  </button>
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CSS for clip-path effects */}
    </header>
  );
};
