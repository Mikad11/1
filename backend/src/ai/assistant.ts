export type AIContext = {
  locale: string;
  userId: string;
  tone?: "casual" | "professional" | "playful";
};

export type PostSuggestionInput = {
  topic: string;
  audience: string;
  mediaType: "text" | "image" | "video" | "carousel";
};

export type ModerationResult = {
  isAllowed: boolean;
  score: number;
  labels: string[];
  blockedReason?: string;
};

export class SocialAIAssistant {
  constructor(private readonly providerName: "openai" | "azure-openai" | "vertex") {}

  async suggestPost(input: PostSuggestionInput, context: AIContext): Promise<string> {
    return `[${this.providerName}] ${context.locale} suggestion about ${input.topic} for ${input.audience}.`;
  }

  async improveCaption(caption: string, context: AIContext): Promise<string> {
    return `[${context.locale}] ${caption.trim()} #optimized`;
  }

  async summarizeLongContent(content: string, context: AIContext): Promise<string> {
    return `[${context.locale}] Summary: ${content.slice(0, 240)}...`;
  }

  async suggestHashtags(seed: string, context: AIContext): Promise<string[]> {
    return [`#${seed.replace(/\s+/g, "")}`, `#${context.locale}`, "#socialapp", "#trending"];
  }

  async translate(content: string, sourceLocale: string, targetLocale: string): Promise<string> {
    return `[${sourceLocale}→${targetLocale}] ${content}`;
  }

  async smartReply(content: string, context: AIContext): Promise<string> {
    return `Suggested reply (${context.locale}): Thanks for your message! ${content.slice(0, 60)}`;
  }

  async moderate(content: string): Promise<ModerationResult> {
    const lowered = content.toLowerCase();
    if (lowered.includes("hate") || lowered.includes("abuse")) {
      return {
        isAllowed: false,
        score: 0.99,
        labels: ["abuse", "unsafe"],
        blockedReason: "Potentially abusive content"
      };
    }

    return {
      isAllowed: true,
      score: 0.04,
      labels: ["safe"]
    };
  }
}
