import React, { useEffect } from "react";
import { Layout } from "./components/Layout";
import { flightApi } from "./services/flightApi";
import { useFlightStore } from "./store/flightStore";
import "./index.css";

function App() {
  const { setLoading, setError, setFlights } = useFlightStore();

  useEffect(() => {
    // Load initial flights on app start
    const loadInitialFlights = async () => {
      setLoading(true);
      try {
        await flightApi.authenticate();
        // Load some initial flights
        const flights = await flightApi.searchFlights({
          origin: "JFK",
          destination: "LAX",
          departureDate: new Date(Date.now() + 86400000)
            .toISOString()
            .split("T")[0],
          passengers: { adults: 1, children: 0, infants: 0 },
          cabinClass: "economy",
          tripType: "one-way",
        });
        setFlights(flights);
      } catch (err) {
        setError("Failed to initialize flight search service");
      } finally {
        setLoading(false);
      }
    };

    loadInitialFlights();
  }, [setLoading, setError, setFlights]);

  return <Layout />;
}

export default App;
