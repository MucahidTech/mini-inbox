import { Module } from '@nestjs/common';
import { LLMProviderFactory } from './llm-provider.factory';
import { StubLLMProvider } from './stub-llm.provider';

/**
 * LLMModule provides LLM-related services (providers and factory)
 * to the rest of the application.
 */
@Module({
  providers: [StubLLMProvider, LLMProviderFactory],
  exports: [LLMProviderFactory],
})
export class LLMModule {}
