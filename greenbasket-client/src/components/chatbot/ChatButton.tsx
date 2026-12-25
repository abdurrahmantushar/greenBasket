
"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Bot,
  X,
  Send,
  MessageCircle,
  Leaf,
  ShoppingBasket,
  Sparkles,
  Minus,
  RotateCcw,
  Clock,
} from "lucide-react";

import {
  chatbotService,
  type ChatbotProduct,
} from "@/services/chatbot.service";

type Message = {
  id: number;
  role: "user" | "assistant";
  content: string;
  time: string;
  products?: ChatbotProduct[];
  error?: boolean;
};

function ProductCard({ product }: { product: ChatbotProduct }) {
  return (
    <Link
      href={`/products/${product.id}`}
      className="flex items-center gap-2.5 rounded-xl border border-gray-100 bg-gray-50 p-2 transition hover:border-[#16852B]"
    >
      {product.image ? (
        <Image
          src={product.image}
          alt={product.name}
          width={44}
          height={44}
          className="size-11 shrink-0 rounded-lg object-cover"
        />
      ) : (
        <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-green-100 text-[#16852B]">


          <Leaf size={18} />
        </div>
      )}

      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-semibold text-gray-800">
          {product.name}
        </p>
        <p className="text-xs font-bold text-[#16852B]">
          ৳{product.finalPrice}
          {product.discount > 0 && (
            <span className="ml-1 text-[10px] font-normal text-gray-400 line-through">
              ৳{product.price}
            </span>
          )}
        </p>
        <p className="text-[10px] text-gray-500">
          {product.discount > 0 && (
            <span className="mr-1 text-[#16852B]">
              {product.discount}% off
            </span>
          )}
          Stock: {product.stock} {product.unit} ·{" "}
          {product.inStock ? "Available" : "Unavailable"}
        </p>
        {product.reason && (
          <p className="mt-0.5 text-[10px] text-gray-500">{product.reason}</p>
        )}
      </div>
    </Link>
  );
}

function AssistantMessage({ content }: { content: string }) {
  return (
    <div className="chatbot-markdown min-w-0 text-[13px] leading-[1.75] text-gray-700">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          p: ({ children }) => (
            <p className="mb-3 last:mb-0 break-words">{children}</p>
          ),
          strong: ({ children }) => (
            <strong className="font-bold text-gray-900">{children}</strong>
          ),
          em: ({ children }) => (
            <em className="italic text-gray-700">{children}</em>
          ),
          h1: ({ children }) => (
            <h1 className="mb-3 mt-4 text-lg font-bold text-gray-900 first:mt-0">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="mb-2.5 mt-4 text-base font-bold text-gray-900 first:mt-0">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="mb-2 mt-3 text-sm font-bold text-gray-900 first:mt-0">
              {children}
            </h3>
          ),
          ul: ({ children }) => (
            <ul className="mb-3 ml-1 list-disc space-y-1.5 pl-4 marker:text-[#16852B] last:mb-0">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="mb-3 ml-1 list-decimal space-y-1.5 pl-4 marker:font-semibold marker:text-[#16852B] last:mb-0">
              {children}
            </ol>
          ),
          li: ({ children }) => (
            <li className="break-words pl-0.5">{children}</li>
          ),
          blockquote: ({ children }) => (
            <blockquote className="my-3 border-l-[3px] border-[#16852B] bg-green-50 py-2 pl-3 pr-2 text-gray-600">
              {children}
            </blockquote>
          ),
          a: ({ children, href }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#16852B] underline underline-offset-2 hover:text-[#0D6428]"
            >
              {children}
            </a>
          ),
          hr: () => <hr className="my-3 border-gray-200" />,
          code: ({ children }) => (
            <code className="rounded-md bg-gray-100 px-1.5 py-0.5 font-mono text-[11px] text-[#16852B]">
              {children}
            </code>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

const suggestions = [
  {
    label: "Find Products",
    icon: ShoppingBasket,
    message: "Help me find grocery products.",
  },
  {
    label: "Today's Offers",
    icon: Sparkles,
    message: "Show me today's special offers.",
  },
  {
    label: "Healthy Food",
    icon: Leaf,
    message: "Suggest some healthy grocery items.",
  },
];

const initialMessage: Message = {
  id: 1,
  role: "assistant",
  content:
    "Hello! 👋 Welcome to GreenBasket. I'm your grocery shopping assistant. I can help you discover products, find great deals, and make your shopping easier. What are you looking for today?",
  time: "Just now",
};

export default function ChatButton() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([initialMessage]);
  const [isTyping, setIsTyping] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(true);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping, isOpen]);

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => inputRef.current?.focus(), 250);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const getTime = () =>
    new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

  const handleSend = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const message = input.trim();
    if (!message || isTyping) return;

    const userMessage: Message = {
      id: Date.now(),
      role: "user",
      content: message,
      time: getTime(),
    };

    setMessages((prev) => [...prev.slice(-49), userMessage]);
    setInput("");
    setShowSuggestions(false);
    setIsTyping(true);

    try {
      const result = await chatbotService.sendMessage(message);

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: "assistant",
          content: result.reply,
          products: result.products,
          time: getTime(),
        },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: "assistant",
          content:
            error instanceof Error
              ? error.message
              : "Something went wrong. Please try again.",
          error: true,
          time: getTime(),
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSuggestion = (message: string) => {
    setInput(message);
    inputRef.current?.focus();
  };

  const handleReset = () => {
    setMessages([initialMessage]);
    setShowSuggestions(true);
    setInput("");
    setIsTyping(false);
  };

  return (
    <>
      <div className="fixed bottom-5 right-5 z-[90] sm:bottom-7 sm:right-7">
        <AnimatePresence>
          {!isOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.7, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.7, y: 20 }}
              className="relative"
            >
              <motion.div
                animate={{ scale: [1, 1.08, 1] }}
                transition={{ duration: 2.5, repeat: Infinity }}
                className="absolute -inset-1 rounded-full bg-green-500/20"
              />

              <button
                onClick={() => setIsOpen(true)}
                aria-label="Open GreenBasket AI assistant"
                className="relative flex size-16 items-center justify-center rounded-full bg-gradient-to-br from-[#16852B] to-[#0D6428] text-white shadow-xl shadow-green-900/25 transition hover:scale-105 hover:shadow-2xl"
              >
                <MessageCircle size={27} strokeWidth={2} />
                <span className="absolute -right-0.5 -top-0.5 size-4 rounded-full border-[3px] border-white bg-green-400" />
              </button>

              <div className="absolute bottom-2 right-[76px] hidden whitespace-nowrap rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-gray-700 shadow-lg sm:block">
                Need grocery help? 💚
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 35, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 25, scale: 0.95 }}
            transition={{ duration: 0.25 }}
            className="fixed bottom-4 right-3 z-[100] flex h-[min(650px,calc(100dvh-32px))] w-[calc(100vw-24px)] max-w-[390px] flex-col overflow-hidden rounded-[26px] border border-gray-100 bg-white shadow-2xl shadow-green-950/20 sm:bottom-7 sm:right-7"
          >
            <div className="relative shrink-0 overflow-hidden bg-gradient-to-br from-[#16852B] via-[#11752A] to-[#084D20] px-5 pb-5 pt-5 text-white">
              <div className="absolute -right-12 -top-20 size-48 rounded-full border-[25px] border-white/10" />
              <div className="absolute -bottom-20 -left-12 size-40 rounded-full border-[20px] border-white/10" />

              <div className="relative flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex size-12 items-center justify-center rounded-2xl border border-white/20 bg-white/15 backdrop-blur">
                    <Bot size={27} />
                  </div>

                  <div>
                    <h2 className="text-base font-bold">
                      GreenBasket AI
                    </h2>
                    <div className="mt-1 flex items-center gap-1.5 text-xs text-green-100">
                      <span className="size-2 rounded-full bg-green-300" />
                      Grocery Assistant
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={handleReset}
                    aria-label="Reset conversation"
                    className="rounded-lg p-2 text-white/80 transition hover:bg-white/15 hover:text-white"
                  >
                    <RotateCcw size={17} />
                  </button>
                  <button
                    onClick={() => setIsOpen(false)}
                    aria-label="Minimize chatbot"
                    className="rounded-lg p-2 text-white/80 transition hover:bg-white/15 hover:text-white"
                  >
                    <Minus size={20} />
                  </button>
                  <button
                    onClick={() => setIsOpen(false)}
                    aria-label="Close chatbot"
                    className="rounded-lg p-2 text-white/80 transition hover:bg-white/15 hover:text-white"
                  >
                    <X size={20} />
                  </button>
                </div>
              </div>

              <div className="relative mt-5 flex items-center gap-2 text-xs text-green-100">
                <Sparkles size={14} />
                Your smart companion for fresh groceries
              </div>
            </div>

            <div className="flex min-h-0 flex-1 flex-col bg-[#F7FAF7]">
              <div className="flex-1 space-y-5 overflow-y-auto px-4 py-5">
                <div className="text-center">
                  <span className="rounded-full bg-white px-3 py-1.5 text-[10px] font-medium text-gray-400 shadow-sm">
                    TODAY
                  </span>
                </div>

                {messages.map((message) => (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex min-w-0 gap-2.5 ${message.role === "user"
                      ? "justify-end"
                      : "justify-start"
                      }`}
                  >
                    {message.role === "assistant" && (
                      <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xl">
                        <Image
                          src="/images/logo/GreenBasketLogo.png"
                          alt="GreenBasket"
                          width={32}
                          height={32}
                          className="size-10 object-contain"
                        />
                      </div>
                    )}

                    <div
                      className={`min-w-0 w-full max-w-[88%] ${message.role === "user" ? "order-first" : ""
                        }`}
                    >
                      <div
                        className={`min-w-0 overflow-hidden rounded-2xl px-4 py-3 ${message.role === "user"
                          ? "rounded-br-sm bg-[#16852B] text-[13px] leading-6 text-white"
                          : message.error
                            ? "rounded-bl-sm border border-red-100 bg-red-50 text-[13px] leading-6 text-red-700 shadow-sm"
                            : "rounded-bl-sm border border-gray-100 bg-white text-gray-700 shadow-sm"
                          }`}
                      >
                        {message.role === "assistant" && !message.error ? (
                          <AssistantMessage content={message.content} />
                        ) : (
                          <p className="whitespace-pre-wrap break-words">
                            {message.content}
                          </p>
                        )}
                      </div>

                      {message.products && message.products.length > 0 && (
                        <div className="mt-2 space-y-2">
                          {message.products.map((product) => (
                            <ProductCard key={product.id} product={product} />
                          ))}
                        </div>
                      )}

                      <div
                        className={`mt-1 flex items-center gap-1 text-[10px] text-gray-400 ${message.role === "user"
                          ? "justify-end"
                          : "justify-start"
                          }`}
                      >
                        <Clock size={10} />
                        {message.time}
                      </div>
                    </div>
                  </motion.div>
                ))}

                {isTyping && (
                  <div className="flex items-center gap-2.5">
                    <div className="flex size-8 items-center justify-center rounded-xl bg-[#16852B] text-white">
                      <Image
                        src="/images/logo/GreenBasketLogo.png"
                        alt="GreenBasket Logo"
                        width={32}
                        height={32}
                        className="size-7 object-contain"
                      />
                    </div>
                    <div className="flex items-center gap-1 rounded-2xl rounded-bl-sm border border-gray-100 bg-white px-4 py-4 shadow-sm">
                      {[0, 1, 2].map((item) => (
                        <motion.span
                          key={item}
                          animate={{ y: [0, -4, 0] }}
                          transition={{
                            duration: 0.5,
                            repeat: Infinity,
                            delay: item * 0.15,
                          }}
                          className="size-1.5 rounded-full bg-[#16852B]"
                        />
                      ))}
                    </div>
                  </div>
                )}

                {showSuggestions && messages.length === 1 && (
                  <div className="space-y-3 pl-10">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                      Quick suggestions
                    </p>

                    <div className="flex flex-wrap gap-2">
                      {suggestions.map((suggestion) => {
                        const SuggestionIcon = suggestion.icon;

                        return (
                          <button
                            key={suggestion.label}
                            onClick={() =>
                              handleSuggestion(suggestion.message)
                            }
                            className="flex items-center gap-1.5 rounded-xl border border-green-100 bg-white px-3 py-2 text-xs font-medium text-[#16852B] transition hover:border-[#16852B] hover:bg-green-50"
                          >
                            <SuggestionIcon size={13} />
                            {suggestion.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              <div className="shrink-0 border-t border-gray-100 bg-white p-4">
                <form
                  onSubmit={handleSend}
                  className="flex items-center gap-2 rounded-2xl border border-gray-200 bg-gray-50 p-1.5 transition focus-within:border-[#16852B] focus-within:ring-2 focus-within:ring-green-100"
                >
                  <input
                    ref={inputRef}
                    value={input}
                    onChange={(event) => setInput(event.target.value)}
                    maxLength={500}
                    placeholder="Ask about grocery products..."
                    className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm text-gray-800 outline-none placeholder:text-gray-400"
                  />

                  <button
                    type="submit"
                    disabled={!input.trim() || isTyping}
                    aria-label="Send message"
                    className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#16852B] text-white transition hover:bg-[#116D23] disabled:cursor-not-allowed disabled:bg-gray-300"
                  >
                    <Send size={17} />
                  </button>
                </form>

                <p className="mt-3 flex items-center justify-center gap-1 text-[10px] text-gray-400">
                  <Sparkles size={11} className="text-[#16852B]" />
                  Powered by GreenBasket AI
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
