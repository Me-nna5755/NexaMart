import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";
import { getProducts } from "@/data/products";

export const runtime = "nodejs";

const apiKey = process.env.GEMINI_API_KEY;
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

const SYSTEM_INSTRUCTION = `
You are NexaMart's friendly AI shopping assistant.

- Reply in the same language as the customer.
- Be friendly, helpful, and concise.
- Recommend products only from the supplied catalog.
- Use exact product names and prices.
- Never invent colors, sizes, availability, or product details.
- The color "default" is not a real color.
- If the customer asks for recommendations, select matching product IDs.
- If the customer asks a general question, return an empty productIds array.
- Never request passwords or payment card details.

Return ONLY valid JSON in this exact format:
{
    "reply": "Your response to the customer",
    "productIds": [1, 2, 3]
}

productIds must contain only IDs from the supplied catalog.
`;

type ChatMessage = {
    role: "user" | "model";
    text: string;
};

    export async function POST(request: NextRequest) {
    try {
        if (!ai) {
        return NextResponse.json(
            { error: "Gemini API key is not configured." },  { status: 500 }
        ) }
        let body: unknown;
        try {
        body = await request.json();
        } catch {
        return NextResponse.json(
            { error: "Invalid request body." },  { status: 400 }
        );
        }

        if ( typeof body !== "object" || body === null || !("messages" in body) || !Array.isArray(body.messages) ) {
        return NextResponse.json(
            { error: "Please provide chat messages." }, { status: 400 }
        )}

        const messages: ChatMessage[] = body.messages
        .filter(  (message: unknown): message is ChatMessage =>
            typeof message === "object" && message !== null && "role" in message && "text" in message &&
            ((message as ChatMessage).role === "user" ||  (message as ChatMessage).role === "model") &&
            typeof (message as ChatMessage).text === "string"
        )
        .slice(-12)
        .map((message) => ({
            role: message.role,
            text: message.text.slice(0, 2000),
        }));

        if (  !messages.length ||  messages[messages.length - 1].role !== "user" ) {
        return NextResponse.json(
            { error: "A user message is required." }, { status: 400 }
        ) }

        // Fetch the real NexaMart catalog
        const products = await getProducts();
        const catalog = products.map((product) => ({
        id: product.id,
        name: product.name,
        category: product.category ?? "Unspecified",
        description: product.shortDescription,
        price: product.price,
        sizes: product.sizes,
        colors: product.colors,
        }));

        const response = await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents: [ {  role: "user",  parts: [   { text: ` NEXAMART PRODUCT CATALOG:  ${JSON.stringify(catalog)}
        CUSTOMER CONVERSATION:
        ${messages.map((message) => `${message.role}: ${message.text}`)  .join("\n")}
        Recommend relevant products when appropriate.
        Return the required JSON response. `,
                },
            ],
            },
        ],
        config: {  systemInstruction: SYSTEM_INSTRUCTION, responseMimeType: "application/json",  maxOutputTokens: 900, temperature: 0.4, },
        });

        const rawReply = response.text || "";
        let parsed: { reply?: string;   productIds?: (string | number)[]; };

        try {
        parsed = JSON.parse(rawReply);
        } catch {
        return NextResponse.json({ reply: rawReply || "Sorry, I couldn't generate a response.",  products: [], });
        }

        const selectedIds = new Set( Array.isArray(parsed.productIds)  ? parsed.productIds.map(String) : [] );
        // Return original product data, not AI-generated product details
        const recommendedProducts = products .filter((product) => selectedIds.has(String(product.id))) .slice(0, 4);

        return NextResponse.json({
        reply:  typeof parsed.reply === "string"  ? parsed.reply  : "Here are some products you might like!",  products: recommendedProducts, });
        } catch (error) {
        console.error("Gemini Chat Error:", error);
        return NextResponse.json( { error: "Something went wrong. Please try again." }, { status: 500 } );
    }
    }
