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
      systemPrompt.includes('إلكترونيات') ||
      systemPrompt.includes('electronics');
    const isDental =
      systemPrompt.includes('أسنان') || systemPrompt.includes('dental');

    if (isElectronics) {
      return this.getElectronicsReply(userMessage);
    }

    if (isDental) {
      return this.getDentalReply(userMessage);
    }

    // Fallback generic reply
    return 'شكرًا لتواصلكم معنا! وصلتنا رسالتكم وسنقوم بالرد عليكم في أقرب وقت ممكن.';
  }

  private getElectronicsReply(userMessage: string): string {
    const lower = userMessage.toLowerCase();

    if (
      lower.includes('ارجاع') ||
      lower.includes('return') ||
      lower.includes('استرجاع')
    ) {
      return 'نعتذر أن المنتج لم ينل إعجابك. يمكنك إرجاعه خلال 14 يومًا من تاريخ الاستلام بشرط أن يكون في حالته الأصلية مع العبوة الكاملة. هل تريد مني مساعدتك في بدء عملية الإرجاع؟';
    }

    if (
      lower.includes('شحن') ||
      lower.includes('توصيل') ||
      lower.includes('shipping')
    ) {
      return 'الشحن مجاني للطلبات التي تزيد عن 200 ريال، والطلبات الأقل تُطبق عليها رسوم 25 ريالًا. التوصيل يستغرق من 3 إلى 5 أيام عمل. هل هناك شيء آخر يمكنني مساعدتك به؟';
    }

    if (lower.includes('ضمان') || lower.includes('warranty')) {
      return 'جميع الأجهزة الإلكترونية لدينا تأتي مع ضمان لمدة سنة كاملة ضد عيوب التصنيع. الضمان لا يغطي الأضرار الناتجة عن سوء الاستخدام.';
    }

    return 'أهلًا بك في متجر الإلكترونيات! يسعدنا مساعدتك. هل يمكنك توضيح استفسارك أكثر حتى أتمكن من خدمتك بشكل أفضل؟';
  }

  private getDentalReply(userMessage: string): string {
    const lower = userMessage.toLowerCase();

    if (
      lower.includes('موعد') ||
      lower.includes('حجز') ||
      lower.includes('appointment')
    ) {
      return 'بالطبع! يمكنك حجز موعد عبر الهاتف أو الحضور شخصيًا للعيادة. نود تذكيرك بأنه يجب تأكيد الموعد قبل 24 ساعة على الأقل. ما هو اليوم المناسب لك؟';
    }

    if (
      lower.includes('ساعات') ||
      lower.includes('وقت') ||
      lower.includes('متى') ||
      lower.includes('hours')
    ) {
      return 'العيادة مفتوحة من السبت إلى الخميس، من الساعة 9 صباحًا حتى 5 مساءً. الجمعة إجازة. هل يناسبك الحضور خلال هذه الأوقات؟';
    }

    if (
      lower.includes('تنظيف') ||
      lower.includes('تبييض') ||
      lower.includes('تقويم') ||
      lower.includes('cleaning')
    ) {
      return 'نقدم خدمات تنظيف الأسنان، تبييض الأسنان، التقويم، حشو العصب، والتركيبات. جميع الخدمات تتم على يد أطباء متخصصين. هل تود معرفة المزيد عن خدمة معينة؟';
    }

    return 'أهلًا بك في عيادة الأسنان! كيف يمكنني مساعدتك اليوم؟';
  }
}
