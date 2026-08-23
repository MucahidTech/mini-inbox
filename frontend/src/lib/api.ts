import {
  ConversationDetail,
  ConversationListItem,
  Message,
  Tenant,
} from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

function getTenantId(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("mini-inbox-tenant-id");
}

// Fetch wrapper that adds the x-tenant-id header automatically.

async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
  includeTenant = true,
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (includeTenant) {
    const tenantId = getTenantId();
    if (tenantId) {
      headers["x-tenant-id"] = tenantId;
    }
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`API Error ${response.status}: ${errorBody}`);
  }

  return response.json();
}

// Tenant API

export async function fetchTenants(): Promise<Tenant[]> {
  return apiFetch<Tenant[]>("/tenants", {}, false);
}

// Conversations API

export async function fetchConversations(): Promise<ConversationListItem[]> {
  return apiFetch<ConversationListItem[]>("/conversations");
}

export async function fetchConversationById(
  id: string,
): Promise<ConversationDetail> {
  return apiFetch<ConversationDetail>(`/conversations/${id}`);
}

export async function takeoverConversation(
  id: string,
): Promise<ConversationDetail> {
  return apiFetch<ConversationDetail>(`/conversations/${id}/takeover`, {
    method: "POST",
  });
}

export async function releaseConversation(
  id: string,
): Promise<ConversationDetail> {
  return apiFetch<ConversationDetail>(`/conversations/${id}/release`, {
    method: "POST",
  });
}

export async function operatorReply(
  id: string,
  text: string,
): Promise<Message> {
  return apiFetch<Message>(`/conversations/${id}/reply`, {
    method: "POST",
    body: JSON.stringify({ text }),
  });
}

// Webhook API (for testing)

export interface SendMessageResult {
  status: string;
  conversationId: string;
  messageId: string;
  aiReplyStored: boolean;
}

export async function sendTestMessage(
  tenantId: string,
  payload: { externalId: string; from: string; text: string },
): Promise<SendMessageResult> {
  return apiFetch<SendMessageResult>(
    `/webhook/${tenantId}/message`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
    false,
  );
}

// Tenant Context Helpers

export function saveTenantId(tenantId: string): void {
  if (typeof window !== "undefined") {
    localStorage.setItem("mini-inbox-tenant-id", tenantId);
  }
}

export function loadTenantId(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("mini-inbox-tenant-id");
}

export function clearTenantId(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem("mini-inbox-tenant-id");
  }
}
