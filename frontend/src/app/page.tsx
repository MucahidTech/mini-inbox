"use client";

import { useTenant } from "@/lib/TenantContext";

export default function HomePage() {
  const {
    tenants,
    selectedTenantId,
    selectedTenant,
    isLoading,
    error,
    selectTenant,
  } = useTenant();

  return (
    <main style={{ padding: "2rem", fontFamily: "sans-serif" }}>
      <h1>Mini Inbox</h1>

      <div style={{ marginBottom: "1rem" }}>
        <label htmlFor="tenant-select">Select Tenant: </label>
        <select
          id="tenant-select"
          value={selectedTenantId ?? ""}
          onChange={(e) => selectTenant(e.target.value)}
          style={{ padding: "0.5rem", fontSize: "1rem" }}
        >
          <option value="" disabled>
            -- Select a tenant --
          </option>
          {tenants.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
      </div>

      {isLoading && <p>Loading tenants...</p>}
      {error && <p style={{ color: "red" }}>Error: {error}</p>}

      {selectedTenant && (
        <div>
          <h2>Current Tenant</h2>
          <p>ID: {selectedTenant.id}</p>
          <p>Name: {selectedTenant.name}</p>
        </div>
      )}
    </main>
  );
}
