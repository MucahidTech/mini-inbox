"use client";

import DashboardLayout from "@/components/DashboardLayout";
import { useTenant } from "@/lib/TenantContext";

export default function HomePage() {
  const { selectedTenant, isLoading, error } = useTenant();

  return (
    <DashboardLayout>
      <div className="flex-1 p-6 max-w-7xl mx-auto w-full">
        {isLoading && (
          <div className="flex items-center justify-center h-64 text-gray-400">
            <span>Loading workspace data...</span>
          </div>
        )}

        {error && (
          <div className="bg-red-950/50 border border-red-800 text-red-200 p-4 rounded-lg text-sm">
            <strong>Connection Error:</strong> {error}
          </div>
        )}

        {!isLoading && !error && selectedTenant && (
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 shadow-xl">
            <h2 className="text-xl font-bold text-white mb-2">
              Welcome to {selectedTenant.name}
            </h2>
            <p className="text-gray-400 text-sm mb-4">
              Select or switch tenants from the top right navigation bar. All
              data queried below is strictly scoped to this tenant context.
            </p>

            <div className="inline-block bg-gray-800/60 border border-gray-700/50 rounded-md px-3 py-1.5 text-xs font-mono text-gray-300">
              Tenant ID:{" "}
              <span className="text-indigo-400">{selectedTenant.id}</span>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
