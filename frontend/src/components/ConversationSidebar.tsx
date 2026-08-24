"use client";

import { ConversationListItem } from "@/lib/types";
import ConversationList from "./ConversationList";
import LoadingState from "./LoadingState";
import EmptyState from "./EmptyState";

interface ConversationSidebarProps {
  conversations: ConversationListItem[];
  selectedConversationId: string | null;
  onSelect: (id: string) => void;
  isLoading: boolean;
  error: string | null;
}

export default function ConversationSidebar({
  conversations,
  selectedConversationId,
  onSelect,
  isLoading,
  error,
}: ConversationSidebarProps) {
  return (
    <div className="w-80 min-w-80 border-r border-gray-800 bg-gray-950/60 overflow-y-auto h-full">
      {isLoading ? (
        <LoadingState message="Loading conversations..." />
      ) : error ? (
        <EmptyState title="Failed to load" description={error} icon="⚠️" />
      ) : conversations.length === 0 ? (
        <EmptyState
          title="No conversations yet"
          description="When customers send messages, they will appear here."
          icon="💬"
        />
      ) : (
        <ConversationList
          conversations={conversations}
          selectedConversationId={selectedConversationId}
          onSelect={onSelect}
          isLoading={false}
          error={null}
        />
      )}
    </div>
  );
}
