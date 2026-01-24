import { Search } from "lucide-react";
import { motion } from "framer-motion";

export const Hero: React.FC = () => {
  return (
    <section className="relative bg-transparent" id="home">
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
              className="inline-flex items-center gap-2 bg-black/20 backdrop-blur-sm px-4 py-2 rounded-full mb-6 border border-black/10"
            >
              <Search className="h-4 w-4 text-white" />
              <span className="text-sm font-medium head-small text-white">
                Discover Amazing Destinations
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="head-text text-[35px]  lg:text-6xl head font-bold text-white mb-6 leading-tight"
            >
              Find Your Perfect
              <br />
              <span className="text-white">Flight Experience</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="head-small text-[16px] md:text-lg text-gray-100 head max-w-2xl mx-auto"
            >
              Search, compare, and book flights with real-time prices, smart
              filters, and personalized recommendations.
            </motion.p>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
