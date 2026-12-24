import mongoose from "mongoose";

import { Category } from "../categories/category.model.js";
import { Store } from "../stores/store.model.js";
import { Product } from "../products/product.model.js";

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
  canFulfillRequestedQuantity?: boolean;
  unitMatchesRequestedUnit?: boolean;
}

export interface CatalogSearchOptions {
  query?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  inStockOnly?: boolean;
  discountOnly?: boolean;
  featured?: boolean;
  limit?: number;
  sort?: "price_asc" | "price_desc" | "discount_desc" | "newest";
}

interface CatalogProductDoc {
  _id: mongoose.Types.ObjectId;
  name: string;
  slug: string;
  description: string;
  price: number;
  discount: number;
  images: string[];
  stock: number;
  unit: string;
  isAvailable: boolean;
  isFeatured: boolean;
  categoryId: mongoose.Types.ObjectId;
  storeId: mongoose.Types.ObjectId;
}

const MAX_RESULTS = 8;
const PUBLIC_PRODUCT_FIELDS =
  "_id name slug description price discount images stock unit isAvailable isFeatured categoryId storeId";

const escapeRegex = (value: string): string =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const cleanText = (value: unknown, maxLength = 80): string =>
  typeof value === "string" ? value.trim().slice(0, maxLength) : "";

const cleanNumber = (value: unknown, min = 0, max = 1_000_000): number | undefined => {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return undefined;
  }

  return Math.min(max, Math.max(min, value));
};

const cleanLimit = (value: unknown, fallback = MAX_RESULTS): number => {
  const number = cleanNumber(value, 1, MAX_RESULTS);
  return number === undefined ? fallback : Math.trunc(number);
};

const tokenize = (value: string): string[] =>
  (value.toLowerCase().match(/[\p{L}\p{N}]+/gu) || []).slice(0, 6);

const normalizeUnit = (value: string): string =>
  value
    .trim()
    .toLowerCase()
    .replace(/s$/, "")
    .replace(/kilograms?/, "kg")
    .replace(/litres?|liters?/, "l");

const calculateFinalPrice = (price: number, discount: number): number =>
  Math.round(price * (1 - discount / 100) * 100) / 100;

const loadPublicLookups = async () => {
  const [activeStores, activeCategories] = await Promise.all([
    Store.find({ approvalStatus: "approved", isActive: true })
      .select("_id name")
      .lean(),
    Category.find({ isActive: true }).select("_id name").lean(),
  ]);

  return {
    activeStoreIds: activeStores.map((store) => store._id),
    storeNames: new Map(
      activeStores.map((store) => [String(store._id), store.name]),
    ),
    categoryNames: new Map(
      activeCategories.map((category) => [String(category._id), category.name]),
    ),
    activeCategories,
  };
};

const toPublicProduct = (
  doc: CatalogProductDoc,
  lookups: Awaited<ReturnType<typeof loadPublicLookups>>,
): ChatbotProduct => {
  const inStock = doc.isAvailable && doc.stock > 0;

  return {
    id: doc._id.toString(),
    name: doc.name,
    slug: doc.slug,
    description: doc.description,
    price: doc.price,
    discount: doc.discount,
    finalPrice: calculateFinalPrice(doc.price, doc.discount),
    stock: doc.stock,
    unit: doc.unit,
    isAvailable: doc.isAvailable,
    inStock,
    image: doc.images[0] || null,
    category: lookups.categoryNames.get(String(doc.categoryId)) ?? null,
    store: lookups.storeNames.get(String(doc.storeId)) ?? null,
  };
};

type CatalogFilter = Record<string, unknown>;

const buildFilter = (
  options: CatalogSearchOptions,
  lookups: Awaited<ReturnType<typeof loadPublicLookups>>,
): CatalogFilter => {
  const filter: CatalogFilter = {
    storeId: { $in: lookups.activeStoreIds },
  };

  if (options.inStockOnly) {
    filter.isAvailable = true;
    filter.stock = { $gt: 0 };
  }

  if (options.discountOnly) {
    filter.discount = { $gt: 0 };
  }

  if (options.featured) {
    filter.isFeatured = true;
  }

  const minPrice = cleanNumber(options.minPrice);
  const maxPrice = cleanNumber(options.maxPrice);

  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {
      ...(minPrice !== undefined ? { $gte: minPrice } : {}),
      ...(maxPrice !== undefined ? { $lte: maxPrice } : {}),
    };
  }

  const tokens = tokenize(cleanText(options.query, 120));

  if (tokens.length > 0) {
    filter.$and = tokens.map((token) => ({
      $or: [
        { name: { $regex: escapeRegex(token), $options: "i" } },
        { description: { $regex: escapeRegex(token), $options: "i" } },
        { slug: { $regex: escapeRegex(token), $options: "i" } },
      ],
    }));
  }

  return filter;
};

const resolveCategoryIds = async (
  category: string | undefined,
  lookups: Awaited<ReturnType<typeof loadPublicLookups>>,
): Promise<mongoose.Types.ObjectId[]> => {
  const name = cleanText(category, 60);
  if (!name) return [];

  const tokens = tokenize(name);
  if (tokens.length === 0) return [];

  const pattern = tokens.map(escapeRegex).join(".*");

  return lookups.activeCategories
    .filter((categoryDoc) =>
      new RegExp(pattern, "i").test(categoryDoc.name),
    )
    .map((categoryDoc) => categoryDoc._id);
};

const findDocuments = async (
  filter: CatalogFilter,
  limit: number,
  sort: Record<string, 1 | -1>,
): Promise<ChatbotProduct[]> => {
  const lookups = await loadPublicLookups();

  const docs = await Product.find(filter)
    .select(PUBLIC_PRODUCT_FIELDS)
    .sort(sort)
    .limit(limit)
    .lean<CatalogProductDoc[]>();

  return docs.map((doc) => toPublicProduct(doc, lookups));
};

const sortOptions: Record<string, Record<string, 1 | -1>> = {
  price_asc: { price: 1, name: 1 },
  price_desc: { price: -1, name: 1 },
  discount_desc: { discount: -1, price: 1 },
  newest: { createdAt: -1 },
};

const scoreNameMatch = (product: ChatbotProduct, tokens: string[]): number => {
  const name = product.name.toLowerCase();
  let score = 0;

  if (tokens.length > 0 && tokens.every((token) => name.includes(token))) {
    score += 10;
  }

  if (name === tokens.join(" ")) {
    score += 10;
  }

  score += tokens.filter((token) => name.includes(token)).length;

  if (product.inStock) {
    score += 2;
  }

  return score;
};

export const chatbotCatalog = {
  async searchProducts(options: CatalogSearchOptions = {}) {
    const lookups = await loadPublicLookups();
    const filter = buildFilter(options, lookups);

    const category = cleanText(options.category, 60);

    if (category) {
      const categoryIds = await resolveCategoryIds(category, lookups);
      if (categoryIds.length === 0) return [];
      filter.categoryId = { $in: categoryIds };
    }

    const sort = sortOptions[options.sort || ""] || sortOptions.discount_desc;

    return findDocuments(filter, cleanLimit(options.limit), sort);
  },

  async getProductDetails(input: {
    productId?: string;
    productName?: string;
  }) {
    const lookups = await loadPublicLookups();
    const name = cleanText(input.productName, 120);
    const productId = cleanText(input.productId, 40);

    if (productId && mongoose.isValidObjectId(productId)) {
      const doc = await Product.findOne({
        _id: productId,
        storeId: { $in: lookups.activeStoreIds },
      })
        .select(PUBLIC_PRODUCT_FIELDS)
        .lean<CatalogProductDoc>();

      return doc ? [toPublicProduct(doc, lookups)] : [];
    }

    const filter: CatalogFilter = {
      storeId: { $in: lookups.activeStoreIds },
    };

    const tokens = tokenize(name);
    const relaxedTokens = tokens.slice(0, 3);

    if (relaxedTokens.length === 0) return [];

    filter.$and = relaxedTokens.map((token) => ({
      $or: [
        { name: { $regex: escapeRegex(token), $options: "i" } },
        { description: { $regex: escapeRegex(token), $options: "i" } },
      ],
    }));

    const matches = await findDocuments(filter, MAX_RESULTS, {
      isFeatured: -1,
      price: 1,
    });

    return matches
      .sort((a, b) => scoreNameMatch(b, relaxedTokens) - scoreNameMatch(a, relaxedTokens))
      .slice(0, 4);
  },

  async checkStock(input: {
    productName?: string;
    productId?: string;
    requestedQuantity?: number;
    unit?: string;
  }) {
    const products = await chatbotCatalog.getProductDetails(input);
    const requestedQuantity = cleanNumber(input.requestedQuantity, 0, 100_000);
    const requestedUnit = cleanText(input.unit, 30);

    return {
      requestedQuantity: requestedQuantity ?? null,
      requestedUnit: requestedUnit || null,
      products: products.map((product) => {
        const unitMatchesRequestedUnit = requestedUnit
          ? normalizeUnit(product.unit) === normalizeUnit(requestedUnit)
          : true;

        return {
          ...product,
          unitMatchesRequestedUnit,
          canFulfillRequestedQuantity:
            requestedQuantity !== undefined && unitMatchesRequestedUnit
              ? product.inStock && product.stock >= requestedQuantity
              : undefined,
        };
      }),
    };
  },

  async getRecommendations(input: {
    category?: string;
    maxPrice?: number;
    preferFeatured?: boolean;
    limit?: number;
  }) {
    const lookups = await loadPublicLookups();
    const filter = buildFilter(
      {
        inStockOnly: true,
        maxPrice: input.maxPrice,
        featured: input.preferFeatured,
      },
      lookups,
    );

    const category = cleanText(input.category, 60);

    if (category) {
      const categoryIds = await resolveCategoryIds(category, lookups);
      if (categoryIds.length === 0) return [];
      filter.categoryId = { $in: categoryIds };
    }

    return findDocuments(
      filter,
      cleanLimit(input.limit, 6),
      input.preferFeatured
        ? { isFeatured: -1, discount: -1, price: 1 }
        : { discount: -1, price: 1 },
    );
  },

  async findAlternatives(input: {
    productName: string;
    category?: string;
    maxPrice?: number;
    limit?: number;
  }) {
    const lookups = await loadPublicLookups();
    const targetMatches = await chatbotCatalog.getProductDetails({
      productName: input.productName,
    });
    const target = targetMatches[0];
    const targetTokens = tokenize(cleanText(input.productName, 120));
    const explicitCategory = cleanText(input.category, 60);

    if (!target && !explicitCategory) {
      return [];
    }

    const filter = buildFilter(
      { inStockOnly: true, maxPrice: input.maxPrice },
      lookups,
    );

    const category = explicitCategory || target?.category || "";
    const categoryIds = category
      ? await resolveCategoryIds(category, lookups)
      : [];

    if (category && categoryIds.length === 0) {
      filter.categoryId = { $in: [] };
    } else if (categoryIds.length > 0) {
      filter.categoryId = { $in: categoryIds };
    }

    if (target) {
      filter._id = { $ne: new mongoose.Types.ObjectId(target.id) };
    }

    const candidates = await findDocuments(filter, 40, {
      discount: -1,
      price: 1,
    });

    return candidates
      .map((product) => {
        const sameCategory = Boolean(
          target?.category && product.category === target.category,
        );
        const similarName =
          targetTokens.length > 0 &&
          targetTokens.some((token) => product.name.toLowerCase().includes(token));
        const comparablePrice = Boolean(
          target &&
            Math.abs(product.finalPrice - target.finalPrice) <=
              Math.max(50, target.finalPrice * 0.5),
        );

        const reasons: string[] = [];
        if (sameCategory) {
          reasons.push(`Same category (${product.category})`);
        }
        if (similarName) {
          reasons.push("Similar product name");
        }
        if (comparablePrice) {
          reasons.push("Comparable price");
        }
        reasons.push(`In stock: ${product.stock} ${product.unit}`);

        return {
          ...product,
          reason: reasons.join("; "),
          _score:
            (sameCategory ? 10 : 0) +
            (similarName ? 5 : 0) +
            (comparablePrice ? 3 : 0) +
            product.discount / 10,
        };
      })
      .sort((a, b) => b._score - a._score)
      .slice(0, cleanLimit(input.limit, 4))
      .map(({ _score: _ignored, ...product }) => product);
  },

  async compareProducts(input: { productNames: string[] }) {
    const names = Array.isArray(input.productNames)
      ? input.productNames
          .slice(0, 4)
          .map((name) => cleanText(name, 120))
          .filter(Boolean)
      : [];

    const products: ChatbotProduct[] = [];
    const missingNames: string[] = [];

    for (const name of names) {
      const matches = await chatbotCatalog.getProductDetails({ productName: name });
      const tokens = tokenize(name);
      const best = matches
        .slice()
        .sort((a, b) => scoreNameMatch(b, tokens) - scoreNameMatch(a, tokens))[0];

      if (best && !products.some((product) => product.id === best.id)) {
        products.push(best);
      } else if (!best) {
        missingNames.push(name);
      }
    }

    const cheapest =
      products.length > 1
        ? products.reduce((lowest, product) =>
            product.finalPrice < lowest.finalPrice ? product : lowest,
          )
        : null;
    const highestDiscount =
      products.length > 1
        ? products.reduce((best, product) =>
            product.discount > best.discount ? product : best,
          )
        : null;
    const mostStock =
      products.length > 1
        ? products.reduce((best, product) =>
            product.stock > best.stock ? product : best,
          )
        : null;

    return {
      products,
      missingNames,
      summary: {
        cheapestProductId: cheapest?.id ?? null,
        highestDiscountProductId: highestDiscount?.id ?? null,
        mostStockProductId: mostStock?.id ?? null,
      },
    };
  },
};
