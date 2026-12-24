import { api } from "@/lib/axios";

export interface ChatbotProduct {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  discount: number;
  finalPrice: number;
  stock: number;
  unit: string;
  isAvailable: boolean;
  inStock: boolean;
  image: string | null;
  category: string | null;
  store: string | null;
  reason?: string;
}

export interface ChatbotMessageResponse {
  reply: string;
  products: ChatbotProduct[];
  blocked: boolean;
}

interface ChatbotApiResponse {
  success: boolean;
  message: string;
  data: ChatbotMessageResponse;
}

export const chatbotService = {
  sendMessage: async (message: string): Promise<ChatbotMessageResponse> => {
    const { data } = await api.post<ChatbotApiResponse>("/chatbot/message", {
      message,
    });

    return data.data;
  },
};
