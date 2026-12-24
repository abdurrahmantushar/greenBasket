
import {
  type Content,
  type GenerateContentResponse,
  type Part,
} from "@google/genai";
import { ZodError } from "zod";

import { gemini } from "../../config/gemini.js";
import { env } from "../../config/env.js";
import { ApiError } from "../../utils/ApiError.js";
import { type ChatbotProduct } from "./chatbot.catalog.js";
import {
  CHATBOT_FUNCTION_DECLARATIONS,
  executeChatbotTool,
} from "./chatbot.tools.js";
import {
  containsBangla,
  isPrivacyOrInjectionRequest,
  PRIVACY_REFUSAL_BN,
  PRIVACY_REFUSAL_EN,
} from "./chatbot.privacy.js";
import { CHATBOT_SYSTEM_INSTRUCTION } from "./chatbot.system.js";

const MAX_MESSAGE_LENGTH = 500;
const MAX_TOOL_ROUNDS = 5;
const MAX_GEMINI_ATTEMPTS = 3;

const GEMINI_ERROR_MESSAGE =
  "The grocery assistant is temporarily unavailable. Please try again shortly.";

const CATALOG_ERROR_MESSAGE =
  "Product information is temporarily unavailable. Please try again shortly.";

export interface ChatbotResponse {
  reply: string;
  products: ChatbotProduct[];
  blocked: boolean;
}

const generateWithRetry = async (
  contents: Content[],
): Promise<GenerateContentResponse> => {
  for (let attempt = 0; attempt < MAX_GEMINI_ATTEMPTS; attempt += 1) {
    try {
      console.log(
        `[Chatbot] Calling Gemini API | Attempt ${attempt + 1} | Model: ${env.GEMINI_MODEL}`,
      );

      const response = await gemini.models.generateContent({
        model: env.GEMINI_MODEL,
        contents,
        config: {
          systemInstruction: CHATBOT_SYSTEM_INSTRUCTION,
          tools: [
            {
              functionDeclarations: CHATBOT_FUNCTION_DECLARATIONS,
            },
          ],
          temperature: 0.3,
          maxOutputTokens: 1024,
        },
      });

      console.log(
        `[Chatbot] Gemini API completed | Attempt ${attempt + 1}`,
      );

      return response;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : String(error);

      console.error(
        `[Chatbot] Gemini API failed | Attempt ${attempt + 1}:`,
        message,
      );

      const retryable =
        /503|429|500|502|504|UNAVAILABLE|RESOURCE_EXHAUSTED|overloaded|high demand|abort|timeout|timed out|ECONNRESET|fetch failed/i.test(
          message,
        );

      if (!retryable || attempt === MAX_GEMINI_ATTEMPTS - 1) {
        throw error;
      }

      const delay =
        Math.min(1000 * 2 ** attempt, 8000) +
        Math.floor(Math.random() * 500);

      console.warn(
        `[Chatbot] Gemini request failed. Retrying ${attempt + 1}/${MAX_GEMINI_ATTEMPTS - 1} in ${delay}ms.`,
      );

      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }

  throw new Error("Gemini request failed after maximum retry attempts.");
};

const validateMessage = (input: unknown): string => {
  if (typeof input !== "string") {
    throw new ApiError(400, "Message must be a string");
  }

  const message = input.trim();

  if (!message) {
    throw new ApiError(400, "Message cannot be empty");
  }

  if (message.length > MAX_MESSAGE_LENGTH) {
    throw new ApiError(
      400,
      `Message cannot exceed ${MAX_MESSAGE_LENGTH} characters`,
    );
  }

  return message;
};

const collectProducts = (
  result: Awaited<ReturnType<typeof executeChatbotTool>>,
  products: Map<string, ChatbotProduct>,
) => {
  for (const product of result.products) {
    products.set(product.id, product);
  }
};

const logChatbotError = (label: string, error: unknown) => {
  console.error(label, {
    name: error instanceof Error ? error.name : "Unknown",
    message: error instanceof Error ? error.message : String(error),
  });
};

export const chatbotService = {
  async sendMessage(input: unknown): Promise<ChatbotResponse> {
    const message = validateMessage(input);

    if (isPrivacyOrInjectionRequest(message)) {
      return {
        reply: containsBangla(message)
          ? PRIVACY_REFUSAL_BN
          : PRIVACY_REFUSAL_EN,
        products: [],
        blocked: true,
      };
    }

    const contents: Content[] = [
      {
        role: "user",
        parts: [{ text: message }],
      },
    ];

    console.log("[Chatbot] Request received");

    const products = new Map<string, ChatbotProduct>();

    for (let round = 0; round <= MAX_TOOL_ROUNDS; round += 1) {
      let response: GenerateContentResponse;

      try {
        response = await generateWithRetry(contents);
      } catch (error) {
        logChatbotError("[Chatbot] Gemini API Error:", error);

        throw new ApiError(503, GEMINI_ERROR_MESSAGE);
      }

      const calls = response.functionCalls ?? [];

      console.log(
        `[Chatbot] Tool round ${round + 1} | Function calls: ${calls.length}`,
      );

      if (calls.length === 0) {
        const reply = response.text?.trim() ?? "";

        if (!reply) {
          console.error("[Chatbot] Gemini returned an empty response.");

          throw new ApiError(503, GEMINI_ERROR_MESSAGE);
        }

        return {
          reply,
          products: Array.from(products.values()),
          blocked: false,
        };
      }

      if (round === MAX_TOOL_ROUNDS) {
        console.error(
          "[Chatbot] Maximum tool execution rounds reached.",
        );

        throw new ApiError(503, GEMINI_ERROR_MESSAGE);
      }

      const modelContent = response.candidates?.[0]?.content;

      if (!modelContent) {
        console.error("[Chatbot] Gemini returned no candidate content.");

        throw new ApiError(503, GEMINI_ERROR_MESSAGE);
      }

      const functionResponseParts: Part[] = [];

      for (const call of calls) {
        if (!call.name) {
          logChatbotError(
            "[Chatbot] Invalid function call:",
            new Error("Function name is missing."),
          );

          continue;
        }

        console.log(`[Chatbot] Executing tool: ${call.name}`);

        try {
          const result = await executeChatbotTool(
            call.name,
            call.args ?? {},
          );

          collectProducts(result, products);

          console.log(
            `[Chatbot] Tool completed: ${call.name} | Products: ${result.products.length}`,
          );

          functionResponseParts.push({
            functionResponse: {
              name: call.name,
              response: result.response,
            },
          });
        } catch (error) {
          if (error instanceof ZodError) {
            functionResponseParts.push({
              functionResponse: {
                name: call.name,
                response: {
                  error: "Invalid catalog request parameters.",
                },
              },
            });

            continue;
          }

          logChatbotError(
            `[Chatbot] Catalog Tool Error (${call.name}):`,
            error,
          );

          throw new ApiError(503, CATALOG_ERROR_MESSAGE);
        }
      }

      if (functionResponseParts.length === 0) {
        throw new ApiError(503, GEMINI_ERROR_MESSAGE);
      }

      contents.push(modelContent);

      contents.push({
        role: "user",
        parts: functionResponseParts,
      });
    }

    throw new ApiError(503, GEMINI_ERROR_MESSAGE);
  },
};
