import { Injectable, Logger } from '@nestjs/common';
import { LLMProvider } from './llm-provider.interface';

/**
 * StubLLMProvider returns canned replies without calling any real LLM API.
 *
 * This is intentionally simple and predictable. It logs what it would
 * have sent to the LLM, so during development you can see the full
 * prompt and context that would be used in production.
 *
 * The replies are slightly different depending on the tenant's name
 * in the system prompt, so you can visually verify that different
 * tenants get different personas.
 */
@Injectable()
export class StubLLMProvider implements LLMProvider {
  private readonly logger = new Logger(StubLLMProvider.name);

  async generateReply(
    systemPrompt: string,
    context: string,
    userMessage: string,
  ): Promise<string> {
    // Log what would have been sent to a real LLM
    this.logger.debug(
      `[StubLLM] System prompt (first 100 chars): ${systemPrompt.slice(0, 100)}...`,
    );
    this.logger.debug(
      `[StubLLM] Knowledge context (first 100 chars): ${context.slice(0, 100)}...`,
    );
    this.logger.debug(`[StubLLM] User message: ${userMessage}`);

    // Simulate a small delay (100-300ms) to mimic real API latency
    const delay = 100 + Math.random() * 200;
    await new Promise((resolve) => setTimeout(resolve, delay));

    // Determine which persona to use based on the system prompt
    const isElectronics =
      systemPrompt.includes('Electronics Store') ||
      systemPrompt.includes('electronics');
    const isDental =
      systemPrompt.includes('Dental Clinic') || systemPrompt.includes('dental');

    if (isElectronics) {
      return this.getElectronicsReply(userMessage);
    }

    if (isDental) {
      return this.getDentalReply(userMessage);
    }

    // Fallback generic reply
    return 'Thank you for reaching out! We have received your message and will get back to you shortly.';
  }

  private getElectronicsReply(userMessage: string): string {
    const lower = userMessage.toLowerCase();

    if (
      lower.includes('return') ||
      lower.includes('refund') ||
      lower.includes('exchange')
    ) {
      return 'We are sorry the product did not meet your expectations. You can return it within 14 days of receipt, provided it is in original condition with complete packaging. Would you like me to help you start the return process?';
    }

    if (
      lower.includes('shipping') ||
      lower.includes('delivery') ||
      lower.includes('ship')
    ) {
      return 'Shipping is free for orders over $200. Orders below that incur a $25 shipping fee. Delivery takes 3-5 business days. Is there anything else I can help you with?';
    }

    if (lower.includes('warranty') || lower.includes('guarantee')) {
      return 'All electronic devices come with a one-year warranty against manufacturing defects. The warranty does not cover damage from misuse.';
    }

    return 'Welcome to our Electronics Store! How can I help you today?';
  }

  private getDentalReply(userMessage: string): string {
    const lower = userMessage.toLowerCase();

    if (
      lower.includes('appointment') ||
      lower.includes('booking') ||
      lower.includes('schedule')
    ) {
      return 'Of course! You can book an appointment by phone or in person. Please note that appointments must be confirmed at least 24 hours in advance. What day works best for you?';
    }

    if (
      lower.includes('hours') ||
      lower.includes('time') ||
      lower.includes('when') ||
      lower.includes('open')
    ) {
      return 'The clinic is open Saturday through Thursday, from 9 AM to 5 PM. Friday is a day off. Would you like to come in during these hours?';
    }

    if (
      lower.includes('cleaning') ||
      lower.includes('whitening') ||
      lower.includes('orthodontics') ||
      lower.includes('root canal')
    ) {
      return 'We offer teeth cleaning, teeth whitening, orthodontics, root canal treatment, and crowns. All services are performed by specialized doctors. Would you like to know more about a specific service?';
    }

    return 'Welcome to our Dental Clinic! How can I help you today?';
  }
}