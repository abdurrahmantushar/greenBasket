
import { Type, type FunctionDeclaration } from "@google/genai";
import { z } from "zod";

import {
  chatbotCatalog,
  type ChatbotProduct,
} from "./chatbot.catalog.js";

const optionalText = (max: number) =>
  z.string().trim().min(1).max(max).optional();

const optionalPrice = z.number().finite().min(0).max(1_000_000).optional();
const optionalLimit = z.number().int().min(1).max(8).optional();

const searchSchema = z.object({
  query: optionalText(120),
  category: optionalText(60),
  minPrice: optionalPrice,
  maxPrice: optionalPrice,
  inStockOnly: z.boolean().optional(),
  discountOnly: z.boolean().optional(),
  limit: optionalLimit,
  sort: z
    .enum(["price_asc", "price_desc", "discount_desc", "newest"])
    .optional(),
});

const detailsSchema = z.object({
  productId: optionalText(40),
  productName: optionalText(120),
});

const stockSchema = z.object({
  productName: optionalText(120),
  productId: optionalText(40),
  requestedQuantity: z.number().finite().min(0).max(100_000).optional(),
  unit: optionalText(30),
});

const recommendationsSchema = z.object({
  query: optionalText(120),
  category: optionalText(60),
  maxPrice: optionalPrice,
  preferFeatured: z.boolean().optional(),
  limit: optionalLimit,
});

const alternativesSchema = z.object({
  productName: z.string().trim().min(1).max(120),
  category: optionalText(60),
  maxPrice: optionalPrice,
  limit: optionalLimit,
});

const compareSchema = z.object({
  productNames: z.array(z.string().trim().min(1).max(120)).min(2).max(4),
});

export const CHATBOT_FUNCTION_DECLARATIONS: FunctionDeclaration[] = [
  {
    name: "search_products",
    description:
      "Search the real GreenBasket grocery catalog using product keywords, category, price range, discount or availability. Use this for specific product searches and grocery ingredient searches. Returns only public product data.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        query: {
          type: Type.STRING,
          description: "Grocery product keywords in English or Bangla.",
        },
        category: {
          type: Type.STRING,
          description: "Category name such as Fruits & Vegetables or Rice & Pulses.",
        },
        minPrice: {
          type: Type.NUMBER,
          description: "Minimum price in BDT.",
        },
        maxPrice: {
          type: Type.NUMBER,
          description: "Maximum price in BDT.",
        },
        inStockOnly: {
          type: Type.BOOLEAN,
          description: "Only return available products with stock greater than zero.",
        },
        discountOnly: {
          type: Type.BOOLEAN,
          description: "Only return products with a discount greater than zero.",
        },
        limit: {
          type: Type.INTEGER,
          description: "Maximum number of products to return (1-8).",
        },
        sort: {
          type: Type.STRING,
          enum: ["price_asc", "price_desc", "discount_desc", "newest"],
        },
      },
    },
  },
  {
    name: "get_product_details",
    description:
      "Look up exact public details of a grocery product by name or product ID, including price, discount, unit, stock and availability.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        productId: {
          type: Type.STRING,
          description: "Product ID from a previous catalog result.",
        },
        productName: {
          type: Type.STRING,
          description: "Product name in English or Bangla.",
        },
      },
    },
  },
  {
    name: "check_stock",
    description:
      "Check the real available stock, unit and availability of a grocery product, and whether a requested purchase quantity can be fulfilled.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        productName: {
          type: Type.STRING,
          description: "Product name in English or Bangla.",
        },
        productId: {
          type: Type.STRING,
          description: "Product ID from a previous catalog result.",
        },
        requestedQuantity: {
          type: Type.NUMBER,
          description: "Quantity the customer wants to buy, in the product's unit.",
        },
        unit: {
          type: Type.STRING,
          description: "Unit requested by the customer, such as kg, litre, piece or packet.",
        },
      },
    },
  },
  {
    name: "get_recommendations",
    description:
      "Get personalized, real in-stock grocery recommendations from the GreenBasket database. Use query for broad needs such as healthy breakfast, high-protein foods, snacks, cooking ingredients or family groceries. Use category for a known catalogue category and maxPrice for a budget. Never assume a category exists without checking.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        query: {
          type: Type.STRING,
          description:
            "Natural-language grocery need or product keywords, such as healthy breakfast, oats, fruits, high-protein foods or cooking ingredients.",
        },
        category: {
          type: Type.STRING,
          description: "Optional actual GreenBasket category name.",
        },
        maxPrice: {
          type: Type.NUMBER,
          description: "Optional maximum budget in BDT.",
        },
        preferFeatured: {
          type: Type.BOOLEAN,
          description: "Prefer featured products.",
        },
        limit: {
          type: Type.INTEGER,
          description: "Maximum number of products to return (1-8).",
        },
      },
    },
  },
  {
    name: "find_alternatives",
    description:
      "Find real in-stock alternative grocery products from the same or similar category when a requested product is unavailable, out of stock or unsuitable.",
    parameters: {
      type: Type.OBJECT,
      required: ["productName"],
      properties: {
        productName: {
          type: Type.STRING,
          description: "Name of the product to find alternatives for.",
        },
        category: {
          type: Type.STRING,
          description: "Optional category name to narrow alternatives.",
        },
        maxPrice: {
          type: Type.NUMBER,
          description: "Optional maximum budget in BDT.",
        },
        limit: {
          type: Type.INTEGER,
          description: "Maximum number of alternatives to return (1-8).",
        },
      },
    },
  },
  {
    name: "compare_products",
    description:
      "Compare two to four grocery products from the database using real price, discount, final price, unit, availability and stock values.",
    parameters: {
      type: Type.OBJECT,
      required: ["productNames"],
      properties: {
        productNames: {
          type: Type.ARRAY,
          description: "Names of 2 to 4 products to compare.",
          items: {
            type: Type.STRING,
          },
        },
      },
    },
  },
];

export interface ToolExecutionResult {
  products: ChatbotProduct[];
  response: Record<string, unknown>;
}

type ChatbotToolName =
  | "search_products"
  | "get_product_details"
  | "check_stock"
  | "get_recommendations"
  | "find_alternatives"
  | "compare_products";

const toolHandlers: Record<
  ChatbotToolName,
  (args: unknown) => Promise<ToolExecutionResult>
> = {
  search_products: async (args) => {
    const input = searchSchema.parse(args);
    const products = await chatbotCatalog.searchProducts(input);

    return {
      products,
      response: { products },
    };
  },

  get_product_details: async (args) => {
    const input = detailsSchema.parse(args);
    const products = await chatbotCatalog.getProductDetails(input);

    return {
      products,
      response: { products },
    };
  },

  check_stock: async (args) => {
    const input = stockSchema.parse(args);
    const result = await chatbotCatalog.checkStock(input);

    return {
      products: result.products,
      response: result,
    };
  },

  get_recommendations: async (args) => {
    const input = recommendationsSchema.parse(args);
    const products = await chatbotCatalog.getRecommendations(input);

    return {
      products,
      response: { products },
    };
  },

  find_alternatives: async (args) => {
    const input = alternativesSchema.parse(args);
    const products = await chatbotCatalog.findAlternatives(input);

    return {
      products,
      response: { products },
    };
  },

  compare_products: async (args) => {
    const input = compareSchema.parse(args);
    const result = await chatbotCatalog.compareProducts(input);

    return {
      products: result.products,
      response: result,
    };
  },
};

const allowedToolNames = new Set(Object.keys(toolHandlers));

export const isAllowedChatbotTool = (name: string): boolean =>
  allowedToolNames.has(name);

export const executeChatbotTool = async (
  name: string,
  args: object,
): Promise<ToolExecutionResult> => {
  if (!isAllowedChatbotTool(name)) {
    return {
      products: [],
      response: {
        error: "Requested catalog function is not available.",
      },
    };
  }

  try {
    return await toolHandlers[name as keyof typeof toolHandlers](args);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        products: [],
        response: {
          error: "Invalid catalog request parameters.",
        },
      };
    }

    throw error;
  }
};
