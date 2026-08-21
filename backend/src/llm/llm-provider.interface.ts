export interface LLMProvider {
  /**
   * Generates a reply based on the system prompt, knowledge context, and user message.
   *
   * @param systemPrompt - The tenant-specific system prompt.
   * @param context - The tenant's knowledge base entries formatted as text.
   * @param userMessage - The incoming customer message.
   * @returns A promise that resolves to the generated reply string.
   */
  generateReply(
    systemPrompt: string,
    context: string,
    userMessage: string,
  ): Promise<string>;
}
