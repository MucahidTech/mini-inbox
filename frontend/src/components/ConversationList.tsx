"use client";

import { ConversationListItem } from "@/lib/types";
import LoadingState from "./LoadingState";
import EmptyState from "./EmptyState";

interface ConversationListProps {
  conversations: ConversationListItem[];
  selectedConversationId: string | null;
  onSelect: (id: string) => void;
  isLoading: boolean;
  error?: string | null;
}

export default function ConversationList({
  conversations,
  selectedConversationId,
  onSelect,
  isLoading,
  error,
}: ConversationListProps) {
  if (isLoading) {
    return <LoadingState message="Loading conversations..." size="sm" />;
  }

  if (error) {
    return (
      <div className="px-4 py-6">
        <EmptyState
          title="Failed to load conversations"
          description={error}
          icon="⚠️"
        />
      </div>
    );
  }

  if (conversations.length === 0) {
    return (
      <EmptyState
        title="No conversations yet"
        description="When customers send messages, they will appear here."
        icon="💬"
      />
    );
  }

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      {conversations.map((conv) => {
        const lastMessage = conv.messages.length > 0 ? conv.messages[0] : null;
        const isSelected = conv.id === selectedConversationId;

        return (
          <div
            key={conv.id}
            onClick={() => onSelect(conv.id)}
            className={`px-4 py-3 border-b border-gray-800/50 cursor-pointer transition-colors duration-150 ${
              isSelected
                ? "bg-indigo-950/40 border-l-2 border-l-indigo-500"
                : "hover:bg-gray-900/60 border-l-2 border-l-transparent"
            }`}
          >
            {/* Customer info + Taken Over badge */}
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-gray-200 truncate">
                {conv.customer.name || conv.customer.from}
              </span>
              {conv.isTakenOver && (
                <span className="text-[10px] bg-amber-950/60 text-amber-400 border border-amber-800/50 px-1.5 py-0.5 rounded-full shrink-0">
                  Taken Over
                </span>
              )}
            </div>

            {/* Last message preview */}
            {lastMessage && (
              <p className="mt-1 text-xs text-gray-500 truncate max-w-full">
                {lastMessage.content}
              </p>
            )}

            {/* Customer phone */}
            <p className="mt-0.5 text-[10px] text-gray-600 font-mono">
              {conv.customer.from}
            </p>
          </div>
        );
      })}
    </div>
  );
}
