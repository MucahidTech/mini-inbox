"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import ConversationSidebar from "@/components/ConversationSidebar";
import ConversationPanel from "@/components/ConversationPanel";
import TestMessagePanel from "@/components/TestMessagePanel";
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
  useEffect(() => {
    if (!selectedTenantId) return;

    let isMounted = true;

    async function load() {
      setIsListLoading(true);
      setError(null);
      try {
        const list = await fetchConversations();
        if (isMounted) setConversations(list);
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error ? err.message : "Failed to load conversations",
          );
        }
      } finally {
        if (isMounted) setIsListLoading(false);
      }
    }

    load();

    return () => {
      isMounted = false;
    };
  }, [selectedTenantId]);

  // Load conversation detail when selection changes
  useEffect(() => {
    if (!selectedConversationId) return;

    const conversationId = selectedConversationId;
    let isMounted = true;

    async function load() {
      setIsThreadLoading(true);
      setError(null);
      try {
        const detail = await fetchConversationById(conversationId);
        if (isMounted) setSelectedConversation(detail);
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error ? err.message : "Failed to load conversation",
          );
        }
      } finally {
        if (isMounted) setIsThreadLoading(false);
      }
    }

    load();

    return () => {
      isMounted = false;
    };
  }, [selectedConversationId]);

  // Actions
  async function handleTakeover() {
    if (!selectedConversationId) return;
    try {
      const updated = await takeoverConversation(selectedConversationId);
      setSelectedConversation(updated);
      const list = await fetchConversations();
      setConversations(list);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to take over conversation",
      );
    }
  }

  async function handleRelease() {
    if (!selectedConversationId) return;
    try {
      const updated = await releaseConversation(selectedConversationId);
      setSelectedConversation(updated);
      const list = await fetchConversations();
      setConversations(list);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to release conversation",
      );
    }
  }

  async function handleReplySent() {
    if (!selectedConversationId) return;
    try {
      const [detail, list] = await Promise.all([
        fetchConversationById(selectedConversationId),
        fetchConversations(),
      ]);
      setSelectedConversation(detail);
      setConversations(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to refresh");
    }
  }

  async function handleRefreshList() {
    try {
      const list = await fetchConversations();
      setConversations(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to refresh");
    }
  }

  return (
    <DashboardLayout>
      <div className="flex-1 flex overflow-hidden h-full">
        <ConversationSidebar
          conversations={conversations}
          selectedConversationId={selectedConversationId}
          onSelect={setSelectedConversationId}
          isLoading={isListLoading}
          error={error}
        />

        <ConversationPanel
          conversation={selectedConversation}
          isLoading={isThreadLoading}
          error={error}
          onTakeover={handleTakeover}
          onRelease={handleRelease}
          onReplySent={handleReplySent}
          onRefreshList={handleRefreshList}
          tenantName={selectedTenant?.name}
        />
      </div>
      <TestMessagePanel
        onMessageSent={async () => {
          // Refresh list
          await handleRefreshList();

          // Refresh current conversation if one is selected
          if (selectedConversationId) {
            try {
              const detail = await fetchConversationById(
                selectedConversationId,
              );
              setSelectedConversation(detail);
            } catch (err) {
              setError(
                err instanceof Error
                  ? err.message
                  : "Failed to refresh conversation",
              );
            }
          }
        }}
      />{" "}
    </DashboardLayout>
  );
}
