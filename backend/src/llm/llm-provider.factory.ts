import { Injectable, Logger } from '@nestjs/common';
import { LLMProvider } from './llm-provider.interface';
import { StubLLMProvider } from './stub-llm.provider';

/**
 * LLMProviderFactory selects the appropriate LLM provider based on environment.
 *
 * Currently, only the Stub provider is implemented (as per project scope).
 * The factory pattern allows us to easily add a real provider later
 * (e.g., OpenAI, Anthropic) without changing the consuming code.
 *
 * Future implementation:
 * - If LLM_PROVIDER === 'openai' and LLM_API_KEY is set, return OpenAI provider.
 * - If LLM_PROVIDER === 'anthropic' and LLM_API_KEY is set, return Anthropic provider.
 * - Otherwise, fall back to Stub.
 */
@Injectable()
export class LLMProviderFactory {
  private readonly logger = new Logger(LLMProviderFactory.name);
  private readonly provider: LLMProvider;

  constructor(private readonly stubProvider: StubLLMProvider) {
    const providerType = process.env.LLM_PROVIDER?.toLowerCase() ?? 'stub';
    const apiKey = process.env.LLM_API_KEY;

    this.logger.log(`Initializing LLM provider: ${providerType}`);

    switch (providerType) {
      case 'openai':
      case 'anthropic':
        if (apiKey) {
          // TODO: Implement real providers when needed.
          // For now, we fall back to stub even if API key is set.
          this.logger.warn(
            `Provider '${providerType}' requested but real implementation is not available. Falling back to Stub.`,
          );
          this.provider = stubProvider;
        } else {
          this.logger.warn(
            `Provider '${providerType}' requested but no API key provided. Falling back to Stub.`,
          );
          this.provider = stubProvider;
        }
        break;

      case 'stub':
      default:
        this.logger.log('Using StubLLMProvider (canned replies).');
        this.provider = stubProvider;
        break;
    }
  }

  /**
   * Returns the configured LLM provider.
   */
  getProvider(): LLMProvider {
    return this.provider;
  }
}
