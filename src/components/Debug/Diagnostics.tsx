import React, { useEffect, useState } from "react";
import { flightApi } from "../../services/flightApi";

export const Diagnostics: React.FC = () => {
  const [envStatus, setEnvStatus] = useState<{
    hasApiKey: boolean;
    hasApiSecret: boolean;
    error?: string;
  } | null>(null);

  const [authStatus, setAuthStatus] = useState<{
    loading: boolean;
    success?: boolean;
    error?: string;
  }>({ loading: false });

  const checkEnv = () => {
    const apiKey = import.meta.env.VITE_AMADEUS_API_KEY;
    const apiSecret = import.meta.env.VITE_AMADEUS_API_SECRET;

    setEnvStatus({
      hasApiKey: !!apiKey,
      hasApiSecret: !!apiSecret,
    });
  };

  const testAuth = async () => {
    setAuthStatus({ loading: true });
    try {
      await flightApi.authenticate();
      setAuthStatus({ loading: false, success: true });
    } catch (error: any) {
      setAuthStatus({
        loading: false,
        error: error.message,
      });
    }
  };

  useEffect(() => {
    checkEnv();
  }, []);

  return (
    <div className="p-6 bg-white rounded-lg shadow border border-gray-200">
      <h2 className="text-xl font-bold text-gray-800 mb-4">API Diagnostics</h2>

      <div className="space-y-4">
        <div>
          <h3 className="font-semibold text-gray-700 mb-2">
            Environment Variables
          </h3>
          {envStatus ? (
            <div className="space-y-2">
              <div className="flex items-center">
                <div
                  className={`h-3 w-3 rounded-full mr-2 ${
                    envStatus.hasApiKey ? "bg-green-500" : "bg-red-500"
                  }`}
                />
                <span>
                  VITE_AMADEUS_API_KEY:{" "}
                  {envStatus.hasApiKey ? "✅ Present" : "❌ Missing"}
                </span>
              </div>
              <div className="flex items-center">
                <div
                  className={`h-3 w-3 rounded-full mr-2 ${
                    envStatus.hasApiSecret ? "bg-green-500" : "bg-red-500"
                  }`}
                />
                <span>
                  VITE_AMADEUS_API_SECRET:{" "}
                  {envStatus.hasApiSecret ? "✅ Present" : "❌ Missing"}
                </span>
              </div>

              {(!envStatus.hasApiKey || !envStatus.hasApiSecret) && (
                <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded">
                  <p className="text-sm text-yellow-800">
                    ⚠️ Missing environment variables. Please create a{" "}
                    <code>.env</code> file in your project root with:
                  </p>
                  <pre className="mt-2 p-2 bg-gray-800 text-gray-100 rounded text-sm overflow-x-auto">
                    {`VITE_AMADEUS_API_KEY=your_api_key_here
VITE_AMADEUS_API_SECRET=your_api_secret_here`}
                  </pre>
                  <p className="text-sm text-yellow-800 mt-2">
                    Get your credentials from:{" "}
                    <a
                      href="https://developers.amadeus.com/"
                      className="text-blue-600 hover:underline"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Amadeus for Developers
                    </a>
                  </p>
                </div>
              )}
            </div>
          ) : (
            <p>Checking...</p>
          )}
        </div>

        <div>
          <h3 className="font-semibold text-gray-700 mb-2">
            Authentication Test
          </h3>
          <button
            onClick={testAuth}
            disabled={authStatus.loading}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
          >
            {authStatus.loading ? "Testing..." : "Test Authentication"}
          </button>

          {authStatus.success && (
            <div className="mt-2 p-3 bg-green-50 border border-green-200 rounded">
              <p className="text-green-700">✅ Authentication successful!</p>
            </div>
          )}

          {authStatus.error && (
            <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded">
              <p className="text-red-700">
                ❌ Authentication failed: {authStatus.error}
              </p>
            </div>
          )}
        </div>

        <div>
          <h3 className="font-semibold text-gray-700 mb-2">Next Steps</h3>
          <ol className="list-decimal pl-5 space-y-1 text-sm text-gray-600">
            <li>
              Sign up at{" "}
              <a
                href="https://developers.amadeus.com"
                className="text-blue-600 hover:underline"
              >
                Amadeus for Developers
              </a>
            </li>
            <li>Create a new application in "My Apps" section</li>
            <li>Copy your API Key and API Secret</li>
            <li>
              Create a <code>.env</code> file in project root
            </li>
            <li>
              Paste your credentials in the <code>.env</code> file
            </li>
            <li>Restart your development server</li>
            <li>Click "Test Authentication" above</li>
          </ol>
        </div>
      </div>
    </div>
  );
};
