"use client";

interface ErrorBannerProps {
  message: string;
  onDismiss?: () => void;
}

export default function ErrorBanner({ message, onDismiss }: ErrorBannerProps) {
  return (
    <div className="flex items-center justify-between gap-3 bg-red-950/50 border border-red-800/60 text-red-200 px-4 py-3 rounded-lg text-sm mx-4 mt-3 shrink-0">
      <div className="flex items-center gap-2 min-w-0">
        <span className="text-red-400 shrink-0">⚠️</span>
        <span className="truncate">{message}</span>
      </div>
      {onDismiss && (
        <button
          onClick={onDismiss}
          className="text-red-400 hover:text-red-300 font-bold text-lg leading-none shrink-0 px-1"
          aria-label="Dismiss error"
        >
          ✕
        </button>
      )}
    </div>
  );
}
