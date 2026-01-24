import React, { useEffect, useState } from "react";
import { Layout } from "./components/Layout/Layout";
import { flightApi } from "./services/flightApi";
import { useFlightStore } from "./store/flightStore";
import "./index.css";
import { Header } from "./components/Layout/Header";

function App() {
  const { setLoading, setError, setFlights } = useFlightStore();
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    const initializeApp = async () => {
      console.log("🚀 Initializing application...");
      setLoading(true);

      try {
        // First, test the connection
        console.log("🔗 Testing API connection...");
        const connected = await flightApi.testConnection();

        if (!connected) {
          throw new Error("Could not connect to flight API");
        }

        console.log("✅ API connection successful");

        // Load sample flights for initial display
        console.log("🔍 Loading sample flights...");
        const sampleFlights = await flightApi.searchFlights({
          origin: "JFK",
          destination: "LAX",
          departureDate: new Date(Date.now() + 86400000 * 7)
            .toISOString()
            .split("T")[0],
          passengers: { adults: 1, children: 0, infants: 0 },
          cabinClass: "economy",
          tripType: "one-way",
        });

        console.log(`✅ Loaded ${sampleFlights.length} sample flights`);
        setFlights(sampleFlights);
        setError(null);
      } catch (err) {
        console.error("❌ Initialization error:", err);

        // Type-safe error handling
        const errorMessage =
          err instanceof Error ? err.message : "An unknown error occurred";

        // Set a user-friendly error
        if (errorMessage.includes("Could not connect")) {
          setError(
            "Unable to connect to flight search service. Please check your internet connection."
          );
        } else {
          setError(
            "Flight search service is temporarily unavailable. Please try again later."
          );
        }

        // Still set empty flights so UI shows properly
        setFlights([]);
      } finally {
        setLoading(false);
        setInitialized(true);
        console.log("🎉 Application initialization complete");
      }
    };

    if (!initialized) {
      initializeApp();
    }
  }, [setLoading, setError, setFlights, initialized]);

  return (
    <>
      <Header />
      <Layout />
    </>
  );
}

export default App;
