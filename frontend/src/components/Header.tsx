"use client";

import TenantSwitcher from "./TenantSwitcher";

export default function Header() {
  return (
    <header className="h-16 border-b border-gray-800 bg-gray-900/90 backdrop-blur sticky top-0 z-50 flex items-center justify-between px-6">
      {/* Brand Logo & Name */}
      <div className="flex items-center space-x-3">
        <div className="h-8 w-8 rounded-lg bg-indigo-600 flex items-center justify-center font-bold text-white shadow-lg shadow-indigo-500/20">
          M
        </div>
        <div>
          <h1 className="text-base font-bold text-white leading-tight">
            Mini Inbox
          </h1>
          <p className="text-xs text-gray-400">Multi-Tenant Support System</p>
        </div>
      </div>

      {/* Right Controls: Tenant Switcher & Isolation Badge */}
      <div className="flex items-center space-x-4">
        <div className="hidden sm:flex items-center space-x-1.5 text-xs text-emerald-400 bg-emerald-950/40 border border-emerald-800/50 px-2.5 py-1 rounded-full">
          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>Strict Tenant Isolation</span>
        </div>
        <TenantSwitcher />
      </div>
    </header>
  );
}
