"use client";

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: string;
}

export default function EmptyState({
  title,
  description,
  icon = "📭",
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 px-6 text-center">
      <div className="text-4xl opacity-60">{icon}</div>
      <h3 className="text-sm font-semibold text-gray-300">{title}</h3>
      {description && (
        <p className="text-xs text-gray-500 max-w-xs leading-relaxed">
          {description}
        </p>
      )}
    </div>
  );
}
