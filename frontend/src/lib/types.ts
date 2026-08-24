export interface Tenant {
  id: string;
  name: string;
}

export interface Customer {
  id: string;
  tenantId: string;
  from: string;
  externalId: string | null;
  name: string | null;
  createdAt: string;
  updatedAt: string;
}

export type MessageSender = "CUSTOMER" | "AI" | "OPERATOR";

export interface Message {
  id: string;
  conversationId: string;
  sender: MessageSender;
  content: string;
  externalId: string | null;
  createdAt: string;
}

export interface ConversationListItem {
  id: string;
  tenantId: string;
  customerId: string;
  from: string;
  isTakenOver: boolean;
  createdAt: string;
  updatedAt: string;
  customer: Customer;
  messages: Message[];
}

export interface ConversationDetail {
  id: string;
  tenantId: string;
  customerId: string;
  from: string;
  isTakenOver: boolean;
  createdAt: string;
  updatedAt: string;
  customer: Customer;
  messages: Message[];
}

export interface SendMessageResult {
  status: "accepted" | "duplicate";
  conversationId: string;
  messageId: string;
  aiReplyStored: boolean;
  message?: string;
}
