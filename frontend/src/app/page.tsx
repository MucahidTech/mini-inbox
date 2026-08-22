"use client";

import React, { useEffect, useState, useCallback } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import ConversationList from "@/components/ConversationList";
import ConversationThread from "@/components/ConversationThread";
import ReplyBox from "@/components/ReplyBox";
import { useTenant } from "@/lib/TenantContext";
import {
  fetchConversations,
  fetchConversationById,
  takeoverConversation,
  releaseConversation,
} from "@/lib/api";
import { ConversationDetail, ConversationListItem } from "@/lib/types";

export default function DashboardPage() {
  const { selectedTenantId, selectedTenant } = useTenant();

  const [conversations, setConversations] = useState<ConversationListItem[]>(
    [],
  );
  const [selectedConversationId, setSelectedConversationId] = useState<
    string | null
  >(null);
  const [selectedConversation, setSelectedConversation] =
    useState<ConversationDetail | null>(null);
  const [isListLoading, setIsListLoading] = useState(false);
  const [isThreadLoading, setIsThreadLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load conversations when tenant changes
  const loadConversations = useCallback(async () => {
    if (!selectedTenantId) {
      setConversations([]);
      setSelectedConversationId(null);
      setSelectedConversation(null);
      return;
    }

    setIsListLoading(true);
    setError(null);
    try {
      const list = await fetchConversations();
      setConversations(list);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load conversations",
      );
    } finally {
      setIsListLoading(false);
    }
  }, [selectedTenantId]);

  // Load conversation detail when selection changes
  const loadConversationDetail = useCallback(async (id: string) => {
    setIsThreadLoading(true);
    setError(null);
    try {
      const detail = await fetchConversationById(id);
      setSelectedConversation(detail);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load conversation",
      );
    } finally {
      setIsThreadLoading(false);
    }
  }, []);

  // Refresh list when tenant changes
  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  // Refresh detail when selection changes
  useEffect(() => {
    if (selectedConversationId) {
      loadConversationDetail(selectedConversationId);
    } else {
      setSelectedConversation(null);
    }
  }, [selectedConversationId, loadConversationDetail]);

  // Handle selecting a conversation
  function handleSelectConversation(id: string) {
    setSelectedConversationId(id);
  }

  // Handle takeover
  async function handleTakeover() {
    if (!selectedConversationId) return;

    try {
      const updated = await takeoverConversation(selectedConversationId);
      setSelectedConversation(updated);
      loadConversations();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to take over conversation",
      );
    }
  }

  // Handle release (re-enable AI)
  async function handleRelease() {
    if (!selectedConversationId) return;

    try {
      const updated = await releaseConversation(selectedConversationId);
      setSelectedConversation(updated);
      loadConversations();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to release conversation",
      );
    }
  }

  // Handle reply sent
  function handleReplySent() {
    if (selectedConversationId) {
      loadConversationDetail(selectedConversationId);
      loadConversations();
    }
  }

  return (
    <DashboardLayout>
      <div className="flex-1 flex overflow-hidden h-full">
        {/* Left sidebar: Conversation list */}
        <div className="w-80 min-w-80 border-r border-gray-800 bg-gray-950/60 overflow-y-auto h-full">
          <ConversationList
            conversations={conversations}
            selectedConversationId={selectedConversationId}
            onSelect={handleSelectConversation}
            isLoading={isListLoading}
          />
        </div>

        {/* Right panel: Thread + Reply */}
        <div className="flex-1 flex flex-col overflow-hidden h-full">
          {/* Error banner */}
          {error && (
            <div className="mx-4 mt-3 bg-red-950/50 border border-red-800 text-red-200 px-4 py-2 rounded-lg text-sm flex items-center justify-between shrink-0">
              <span>{error}</span>
              <button
                onClick={() => setError(null)}
                className="text-red-400 hover:text-red-300 font-bold ml-2"
              >
                ✕
              </button>
            </div>
          )}

          {/* Empty states */}
          {!selectedTenant && (
            <div className="flex-1 flex items-center justify-center text-gray-500 text-sm">
              Select a tenant from the dropdown above to get started.
            </div>
          )}

          {selectedTenant && !selectedConversationId && (
            <div className="flex-1 flex items-center justify-center text-gray-500 text-sm">
              Select a conversation from the list.
            </div>
          )}

          {selectedTenant && selectedConversationId && isThreadLoading && (
            <div className="flex-1 flex items-center justify-center text-gray-500 text-sm">
              <span className="animate-pulse">Loading conversation...</span>
            </div>
          )}

          {/* Conversation content */}
          {selectedTenant &&
            selectedConversationId &&
            selectedConversation &&
            !isThreadLoading && (
              <>
                {/* Action bar */}
                <div className="flex items-center justify-between px-4 py-2 border-b border-gray-800 bg-gray-900/40 shrink-0">
                  <button
                    onClick={() => loadConversations()}
                    className="text-xs text-gray-400 hover:text-gray-200 border border-gray-700/60 rounded-lg px-3 py-1.5 transition-colors"
                  >
                    🔄 Refresh
                  </button>

                  {!selectedConversation.isTakenOver && (
                    <button
                      onClick={handleTakeover}
                      className="text-xs font-semibold text-white bg-amber-600 hover:bg-amber-500 active:bg-amber-700 rounded-lg px-4 py-1.5 shadow-lg shadow-amber-500/20 transition-colors"
                    >
                      Take Over
                    </button>
                  )}

                  {selectedConversation.isTakenOver && (
                    <button
                      onClick={handleRelease}
                      className="text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 rounded-lg px-4 py-1.5 shadow-lg shadow-emerald-500/20 transition-colors"
                    >
                      Release — Enable AI
                    </button>
                  )}
                </div>

                {/* Thread - this is the ONLY scrollable area in the right panel */}
                <div className="flex-1 overflow-y-auto min-h-0">
                  <ConversationThread conversation={selectedConversation} />
                </div>

                {/* Reply box - fixed at bottom */}
                <div className="shrink-0">
                  <ReplyBox
                    conversationId={selectedConversation.id}
                    onReplySent={handleReplySent}
                  />
                </div>
              </>
            )}
        </div>
      </div>
    </DashboardLayout>
  );
}
