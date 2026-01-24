import { Clock, Plane, Shield, TrendingUp } from "lucide-react";

export default function Footer() {
  return (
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
              Your trusted partner for finding the best flight deals worldwide.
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
  );
}
