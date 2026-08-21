"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { fetchTenants, loadTenantId, saveTenantId } from "./api";
import { Tenant } from "./types";

interface TenantContextValue {
  tenants: Tenant[];
  selectedTenantId: string | null;
  selectedTenant: Tenant | null;
  isLoading: boolean;
  error: string | null;
  selectTenant: (tenantId: string) => void;
  refreshTenants: () => Promise<void>;
}

const TenantContext = createContext<TenantContextValue | undefined>(undefined);

export function TenantProvider({ children }: { children: ReactNode }) {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [selectedTenantId, setSelectedTenantId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const selectedTenant = tenants.find((t) => t.id === selectedTenantId) ?? null;

  // Load tenants on mount
  useEffect(() => {
    refreshTenants();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Restore selected tenant from localStorage on mount
  useEffect(() => {
    const savedId = loadTenantId();
    if (savedId) {
      setSelectedTenantId(savedId);
    }
  }, []);

  async function refreshTenants() {
    setIsLoading(true);
    setError(null);
    try {
      const list = await fetchTenants();
      setTenants(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load tenants");
    } finally {
      setIsLoading(false);
    }
  }

  function selectTenant(tenantId: string) {
    setSelectedTenantId(tenantId);
    saveTenantId(tenantId);
  }

  return (
    <TenantContext.Provider
      value={{
        tenants,
        selectedTenantId,
        selectedTenant,
        isLoading,
        error,
        selectTenant,
        refreshTenants,
      }}
    >
      {children}
    </TenantContext.Provider>
  );
}

export function useTenant(): TenantContextValue {
  const context = useContext(TenantContext);
  if (!context) {
    throw new Error("useTenant must be used within a TenantProvider");
  }
  return context;
}
