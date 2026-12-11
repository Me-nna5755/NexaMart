import { NextRequest, NextResponse } from "next/server";
import { getProducts } from "@/data/products";

    export async function GET(request: NextRequest) {
    try {
        const query = request.nextUrl.searchParams.get("q")?.trim().toLowerCase();

        if (!query || query.length < 2) {
        return NextResponse.json({ products: [] });
        }

        const allProducts = await getProducts("all");
        const products = allProducts
        .filter((product) => {
            const searchableText = [ product.name,  product.shortDescription,  product.description, product.category,  ]
            .filter(Boolean) .join(" ")  .toLowerCase();
            return searchableText.includes(query);
        }) .slice(0, 6);
        return NextResponse.json({ products });
    } catch (error) {
        console.error("Product search error:", error);
        return NextResponse.json( { message: "Unable to search products." }, { status: 500 } );
    }
    }
