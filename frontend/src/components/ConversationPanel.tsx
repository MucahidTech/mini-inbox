"use client";

import { ConversationDetail } from "@/lib/types";
import ConversationThread from "./ConversationThread";
import ReplyBox from "./ReplyBox";
import EmptyState from "./EmptyState";
import ErrorBanner from "./ErrorBanner";
import LoadingState from "./LoadingState";

interface ConversationPanelProps {
  conversation: ConversationDetail | null;
  isLoading: boolean;
  error: string | null;
  onTakeover: () => void;
  onRelease: () => void;
  onReplySent: () => void;
  onRefreshList: () => void;
  tenantName?: string;
}

export default function ConversationPanel({
  conversation,
  isLoading,
  error,
  onTakeover,
  onRelease,
  onReplySent,
  onRefreshList,
  tenantName,
}: ConversationPanelProps) {
  return (
    <div className="flex-1 flex flex-col overflow-hidden h-full">
      {error && <ErrorBanner message={error} onDismiss={() => {}} />}

      {!conversation && !isLoading && !error && (
        <div className="flex-1 flex items-center justify-center">
          <EmptyState
            title="Select a conversation"
            description={`You are viewing ${tenantName ?? "a tenant"}. Choose a conversation from the list.`}
            icon="💬"
          />
        </div>
      )}

      {isLoading && (
        <div className="flex-1 flex items-center justify-center">
          <LoadingState message="Loading conversation..." />
        </div>
      )}

      {conversation && !isLoading && (
        <>
          {/* Action bar */}
          <div className="flex items-center justify-between px-4 py-2 border-b border-gray-800 bg-gray-900/40 shrink-0">
            <button
              onClick={onRefreshList}
              className="text-xs text-gray-400 hover:text-gray-200 border border-gray-700/60 rounded-lg px-3 py-1.5 transition-colors cursor-pointer"
            >
              🔄 Refresh
            </button>

            {!conversation.isTakenOver ? (
              <button
                onClick={onTakeover}
                className="text-xs font-semibold text-white bg-amber-600 hover:bg-amber-500 active:bg-amber-700 rounded-lg px-4 py-1.5 shadow-lg shadow-amber-500/20 transition-colors cursor-pointer"
              >
                Take Over
              </button>
            ) : (
              <button
                onClick={onRelease}
                className="text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 rounded-lg px-4 py-1.5 shadow-lg shadow-emerald-500/20 transition-colors cursor-pointer"
              >
                Release — Enable AI
              </button>
            )}
          </div>

          {/* Thread */}
          <div className="flex-1 overflow-y-auto min-h-0">
            <ConversationThread conversation={conversation} />
          </div>

          {/* Reply box */}
          <div className="shrink-0">
            <ReplyBox
              conversationId={conversation.id}
              onReplySent={onReplySent}
            />
          </div>
        </>
      )}
    </div>
  );
}
