"use client";
    import { useEffect, useState, type FormEvent } from "react";
    import { MessageCircle, Send, X, LoaderCircle, ShoppingBag, LogIn, Sparkles,  } from "lucide-react";
    import Image from "next/image";
    import Link from "next/link";
    import { useRouter } from "next/navigation";
    import { useAuth } from "@/providers/AuthProvider";
    import type { ProductType } from "@/types";

    type ChatMessage = {
    role: "user" | "model";
    text: string;
    products?: ProductType[];
    };

    export default function Chatbot() {
    const [isOpen, setIsOpen] = useState(false);
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const { user, loading } = useAuth();
    const router = useRouter();

    const displayName = user?.displayName?.trim() || user?.email?.split("@")[0] ||  "there";

    useEffect(() => {
        if (loading) return;
        if (!user) {
        setMessages([
            {
            role: "model",
            text: "👋 Welcome to NexaMart! Please sign in to use your personal AI shopping assistant.",
            },
        ]);
        return;
        }

        setMessages([
        {
            role: "model",
            text: `Hello ${displayName}! 👋 Welcome to NexaMart. I'm happy to help you find your perfect products. What are you looking for today? 🛍️`,
        },
        ]);
    }, [user, loading, displayName]);

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const trimmedInput = input.trim();

        if (!trimmedInput || isLoading || loading) return;

        if (!user) {
        router.push("/login?redirect=%2F");
        return;
        }

        const userMessage: ChatMessage = {
        role: "user",
        text: trimmedInput,
        };

        const conversation = [...messages, userMessage];

        setMessages(conversation);
        setInput("");
        setIsLoading(true);

        try {
        const response = await fetch("/api/chat", {
            method: "POST",
            headers: {
            "Content-Type": "application/json",
            },
            body: JSON.stringify({
            messages: conversation.map(({ role, text }) => ({  role, text,  })),
            }),
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Failed to get a response.");
        }

        setMessages((current) => [ ...current,
            {
            role: "model",
            text: data.reply,
            products: Array.isArray(data.products) ? data.products : [],
            },
        ]);
        } catch (error) {
        console.error("Chatbot Error:", error);

        setMessages((current) => [  ...current,
            {
            role: "model",
            text: "Sorry, something went wrong. Please try again.",
            },
        ]);
        } finally {
        setIsLoading(false);
        }
    };

    return (
        <>
        {/* Floating Chat Button */}
        <button  type="button" onClick={() => setIsOpen((previous) => !previous)} aria-label={isOpen ? "Close chat" : "Open chat"}
            className="fixed bottom-6 right-6 z-[100] flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#78917D] via-[#657D6A] to-[#142B4A] text-white shadow-xl shadow-[#142B4A]/20 transition-all duration-300 hover:scale-110 hover:shadow-2xl active:scale-95" >
            {isOpen ? (
            <X size={27} strokeWidth={2.5} className="drop-shadow-md" />
            ) : (
            <MessageCircle size={30} strokeWidth={2.5} className="drop-shadow-md" />
            )}
        </button>

        {/* Chat Window */}
        {isOpen && (
            <div className="fixed bottom-24 right-4 z-[100] flex h-[min(600px,calc(100dvh-120px))] w-[min(400px,calc(100vw-32px))] flex-col overflow-hidden rounded-2xl border border-[#E2E8E1] bg-white shadow-2xl dark:border-gray-700 dark:bg-gray-900">

            {/* Header */}
            <div className="flex items-center gap-3 bg-gradient-to-r from-[#657D6A] to-[#526B65] p-4 text-white">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-md">
                <svg  viewBox="0 0 64 64"  width="34"  height="34"  fill="none"  xmlns="http://www.w3.org/2000/svg" >
                    <path d="M32 9V16" stroke="#142B4A" strokeWidth="3" strokeLinecap="round" />
                    <circle cx="32" cy="7" r="4" fill="#F4C542" />

                    <rect x="7" y="25" width="8" height="15" rx="4" fill="#142B4A" />
                    <rect x="49" y="25" width="8" height="15" rx="4" fill="#657D6A" />

                    <rect x="13" y="16" width="38" height="36" rx="12" fill="#A8B9A8" stroke="#526D59" strokeWidth="2" />
                    <rect x="18" y="22" width="28" height="22" rx="7" fill="#F7F8F5" />

                    <circle cx="26" cy="32" r="3" fill="#142B4A" />
                    <circle cx="38" cy="32" r="3" fill="#142B4A" />

                    <path d="M26 38Q32 43 38 38" stroke="#657D6A" strokeWidth="2.5" strokeLinecap="round" />

                    <circle cx="20" cy="37" r="2" fill="#FFB4A2" />
                    <circle cx="44" cy="37" r="2" fill="#FFB4A2" />
                </svg>
                </div>

                <div className="flex-1">
                <h3 className="font-semibold">NexaMart AI</h3>
                <p className="text-xs text-white/90">
                    <span className="mr-1">●</span>
                    Online Shopping Assistant
                </p>
                </div>

                <button type="button"  onClick={() => setIsOpen(false)}  aria-label="Close chat"  className="rounded-full p-2 transition hover:bg-white/20" >
                <X size={20} />
                </button>
            </div>

            {/* Messages */}
            <div className="flex flex-1 flex-col gap-4 overflow-y-auto bg-[#F7F8F5] p-4 dark:bg-gray-950" aria-live="polite"  >
                {loading && (
                <div className="flex items-center gap-2 self-center text-sm text-gray-500">
                    <LoaderCircle size={16} className="animate-spin" />
                    Checking your account...
                </div>
                )}

                {messages.map((message, index) => (
                <div key={index} className="flex flex-col gap-3">
                    <div  className={`max-w-[90%] whitespace-pre-wrap break-words rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                        message.role === "user"
                        ? "self-end rounded-br-sm bg-[#142B4A] text-white"
                        : "self-start rounded-bl-sm bg-white text-[#303B32] shadow-sm dark:bg-gray-800 dark:text-gray-100"
                    }`} >
                    {message.text}
                    </div>

                    {/* Product Recommendations */}
                    {message.role === "model" &&
                    message.products &&
                    message.products.length > 0 && (
                        <div className="flex flex-col gap-3">
                        <div className="flex items-center gap-2 text-sm font-semibold text-[#657D6A]">
                            <Sparkles size={16} />  Recommended for you ✨
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            {message.products.map((product) => {
                            const image = Object.values(product.images)[0];

                            return (
                                <Link  key={product.id}  href={`/products/${product.id}`}  className="group overflow-hidden rounded-xl border border-[#E2E8EE] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md dark:border-gray-700 dark:bg-gray-800" >
                                <div className="relative aspect-square bg-[#F7F8F5]">
                                    {image ? (
                                    <Image  src={image}  alt={product.name}  fill unoptimized sizes="(max-width: 400px) 40vw, 160px" className="object-contain p-2 transition duration-300 group-hover:scale-105"  />
                                    ) : (
                                    <div className="flex h-full items-center justify-center text-3xl"> 🛍️  </div>
                                    )}
                                </div>

                                <div className="flex flex-col gap-1 p-3">
                                    <p className="line-clamp-2 text-sm font-semibold text-[#142B4A] dark:text-white">  {product.name}   </p>
                                    <p className="text-xs text-gray-500">  {product.category || "NexaMart Product"}   </p>
                                    <p className="font-semibold text-[#142B4A]"> ${product.price.toFixed(2)} </p>

                                    <span className="mt-1 flex items-center gap-1 text-xs font-medium text-[#657D6A]">
                                    <ShoppingBag size={14} />  View Product →
                                    </span>
                                </div>
                                </Link>
                            );
                            })}
                        </div>
                        </div>
                    )}
                </div>
                ))}

                {isLoading && (
                <div className="flex items-center gap-2 self-start rounded-2xl bg-white px-4 py-3 text-sm text-[#142B4A] shadow-sm dark:bg-gray-800">
                    <LoaderCircle size={16} className="animate-spin" />
                    Finding the best products for you...
                </div>
                )}

                {/* Guest Login Prompt */}
                {!loading && !user && (
                <div className="rounded-xl border border-[#DCE4DC] bg-white p-4 shadow-sm dark:bg-gray-800">
                    <div className="mb-2 flex items-center gap-2 font-semibold text-[#142B4A]">
                    <LogIn size={18} />
                    Sign in required
                    </div>

                    <p className="mb-3 text-sm text-gray-600 dark:text-gray-300">
                    Please log in or create an account to chat with our AI
                    shopping assistant.
                    </p>

                    <button   type="button"  onClick={() => router.push("/login?redirect=%2F")}   className="w-full rounded-lg bg-[#657D6A] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#526A58]"  >
                    Login / Sign Up
                    </button>
                </div>
                )}
            </div>

            {/* Input */}
            {user && (  <form onSubmit={handleSubmit} className="flex items-center gap-2 border-t border-[#E2E8EE] bg-white p-3 dark:border-gray-700 dark:bg-gray-900"  >
                <input  type="text"  value={input}  onChange={(event) => setInput(event.target.value)}  placeholder="Ask me anything... 🛍️"   maxLength={2000}  disabled={isLoading || loading} className="min-w-0 flex-1 rounded-full border border-[#DCE4DC] bg-[#F7F8F5] px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#142B4A] dark:border-gray-700 dark:bg-gray-800 dark:text-white"  />
                <button  type="submit"  disabled={!input.trim() || isLoading || loading}  aria-label="Send message"   className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#657D6A] text-white transition hover:bg-[#526A58] disabled:cursor-not-allowed disabled:opacity-50"  >
                    <Send size={18} />
                </button>
                </form>
            )}
            </div>
        )}
        </>
    );
    }
