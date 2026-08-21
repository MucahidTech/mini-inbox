"use client";

import { useTenant } from "@/lib/TenantContext";

export default function TenantSwitcher() {
  const { tenants, selectedTenantId, isLoading, selectTenant } = useTenant();

  if (isLoading) {
    return (
      <div className="flex items-center space-x-2 text-sm text-gray-400">
        <span className="animate-pulse">Loading tenants...</span>
      </div>
    );
  }

  return (
    <div className="flex items-center space-x-3 bg-gray-800/80 border border-gray-700/60 rounded-lg px-3 py-1.5">
      <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
        Tenant:
      </span>
      <select
        value={selectedTenantId ?? ""}
        onChange={(e) => selectTenant(e.target.value)}
        className="bg-transparent text-sm font-medium text-white focus:outline-none cursor-pointer pr-2"
      >
        <option value="" disabled className="bg-gray-800 text-gray-400">
          Select Tenant...
        </option>
        {tenants.map((t) => (
          <option key={t.id} value={t.id} className="bg-gray-800 text-white">
            {t.name}
          </option>
        ))}
      </select>
    </div>
  );
}
