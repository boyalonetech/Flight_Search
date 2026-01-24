// services/freeAviationService.ts
export const freeAviationService = {
  // Get aircraft photos from Wikimedia Commons (Free, no API key needed)
  getAircraftPhoto: async (
    aircraftType: string,
    airline?: string
  ): Promise<string> => {
    const aircraftImages: Record<string, string[]> = {
      "737-800": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/4/42/Boeing_737-8MAX%2C_United_Airlines_JP7617921.jpg/800px-Boeing_737-8MAX%2C_United_Airlines_JP7617921.jpg",
        "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d4/American_Airlines_Boeing_737-823_N913NN.jpg/800px-American_Airlines_Boeing_737-823_N913NN.jpg",
        "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/Southwest_Airlines_Boeing_737-8H4%2C_N8624E_JP6802981.jpg/800px-Southwest_Airlines_Boeing_737-8H4%2C_N8624E_JP6802981.jpg",
      ],
      A320: [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/7/76/Airbus_A320-211%2C_Lufthansa_JP6924051.jpg/800px-Airbus_A320-211%2C_Lufthansa_JP6924051.jpg",
        "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e3/Airbus_A320-232%2C_Delta_Air_Lines_AN1233622.jpg/800px-Airbus_A320-232%2C_Delta_Air_Lines_AN1233622.jpg",
        "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0f/Airbus_A320-232%2C_American_Airlines_AN2073270.jpg/800px-Airbus_A320-232%2C_American_Airlines_AN2073270.jpg",
      ],
      A330: [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/7/75/Airbus_A330-243%2C_Delta_Air_Lines_AN0438214.jpg/800px-Airbus_A330-243%2C_Delta_Air_Lines_AN0438214.jpg",
        "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8c/Airbus_A330-243%2C_Air_France_AN2150088.jpg/800px-Airbus_A330-243%2C_Air_France_AN2150088.jpg",
        "https://upload.wikimedia.org/wikipedia/commons/thumb/0/02/Airbus_A330-243%2C_Virgin_Atlantic_AN0191641.jpg/800px-Airbus_A330-243%2C_Virgin_Atlantic_AN0191641.jpg",
      ],
      "777-200": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/9/95/Boeing_777-222%2C_United_Airlines_JP7607760.jpg/800px-Boeing_777-222%2C_United_Airlines_JP7607760.jpg",
        "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Boeing_777-222_ER%2C_United_Airlines_JP6878133.jpg/800px-Boeing_777-222_ER%2C_United_Airlines_JP6878133.jpg",
        "https://upload.wikimedia.org/wikipedia/commons/thumb/5/59/Boeing_777-2H6ER%2C_Emirates_AN2412512.jpg/800px-Boeing_777-2H6ER%2C_Emirates_AN2412512.jpg",
      ],
      "787-9": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/1/12/Boeing_787-9%2C_United_Airlines_JP6973652.jpg/800px-Boeing_787-9%2C_United_Airlines_JP6973652.jpg",
        "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f0/Boeing_787-9%2C_American_Airlines_JP6603435.jpg/800px-Boeing_787-9%2C_American_Airlines_JP6603435.jpg",
        "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6d/Boeing_787-9%2C_British_Airways_AN1361940.jpg/800px-Boeing_787-9%2C_British_Airways_AN1361940.jpg",
      ],
      A350: [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f7/Airbus_A350-941%2C_Air_France_AN2371687.jpg/800px-Airbus_A350-941%2C_Air_France_AN2371687.jpg",
        "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5f/Airbus_A350-941%2C_Delta_Air_Lines_AN2480258.jpg/800px-Airbus_A350-941%2C_Delta_Air_Lines_AN2480258.jpg",
        "https://upload.wikimedia.org/wikipedia/commons/thumb/5/58/Airbus_A350-941%2C_Qatar_Airways_AN2212327.jpg/800px-Airbus_A350-941%2C_Qatar_Airways_AN2212327.jpg",
      ],
    };

    const images = aircraftImages[aircraftType] || [];
    if (images.length > 0) {
      // Filter by airline if specified
      if (airline) {
        const airlineImages = images.filter((img) =>
          img.toLowerCase().includes(airline.toLowerCase().replace(" ", "_"))
        );
        if (airlineImages.length > 0) {
          return airlineImages[
            Math.floor(Math.random() * airlineImages.length)
          ];
        }
      }
      return images[Math.floor(Math.random() * images.length)];
    }

    // Fallback to generic airplane image
    return `https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=800&auto=format&fit=crop&q=80&${Date.now()}`;
  },

  // Get airline logo from Wikimedia
  getAirlineLogo: (airlineCode: string): string => {
    const logos: Record<string, string> = {
      DL: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d0/Delta_Airlines_logo.svg/200px-Delta_Airlines_logo.svg.png",
      AA: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8a/American_Airlines_logo_2013.svg/200px-American_Airlines_logo_2013.svg.png",
      UA: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/United_Airlines_logo_2010.svg/200px-United_Airlines_logo_2010.svg.png",
      BA: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/34/British_Airways_logo.svg/200px-British_Airways_logo.svg.png",
      AF: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/58/Air_France_Logo.svg/200px-Air_France_Logo.svg.png",
      LH: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/93/Lufthansa_Logo_2018.svg/200px-Lufthansa_Logo_2018.svg.png",
      EK: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d0/Emirates_logo.svg/200px-Emirates_logo.svg.png",
      SQ: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/57/Singapore_Airlines_logo.svg/200px-Singapore_Airlines_logo.svg.png",
      WN: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/57/Southwest_Airlines_logo_2014.svg/200px-Southwest_Airlines_logo_2014.svg.png",
      AS: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2e/Alaska_Airlines_logo_2016.svg/200px-Alaska_Airlines_logo_2016.svg.png",
      B6: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1a/JetBlue_logo.svg/200px-JetBlue_logo.svg.png",
      VS: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/96/Virgin_Atlantic_logo.svg/200px-Virgin_Atlantic_logo.svg.png",
      QR: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9b/Qatar_Airways_Logo.svg/200px-Qatar_Airways_Logo.svg.png",
    };

    return (
      logos[airlineCode] ||
      `https://via.placeholder.com/200x200/3b82f6/ffffff?text=${airlineCode}`
    );
  },
};
