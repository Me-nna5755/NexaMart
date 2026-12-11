"use client";

    import { useEffect, useRef, useState } from "react";
    import Image from "next/image";
    import Link from "next/link";
    import { Search, X, LoaderCircle } from "lucide-react";
    import type { ProductType } from "@/types";

    export default function SearchBar() {
    const [query, setQuery] = useState("");
    const [products, setProducts] = useState<ProductType[]>([]);
    const [loading, setLoading] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const searchRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!query.trim()) {
        setProducts([]);
        setLoading(false);
        return;
        }

        const controller = new AbortController();

        const timer = setTimeout(async () => {
        try {
            setLoading(true);
            const response = await fetch( `/api/search?q=${encodeURIComponent(query.trim())}`, { signal: controller.signal } );
            if (!response.ok) throw new Error("Search failed");
            const data = await response.json();
            setProducts(data.products ?? []);
            } catch (error) {
            if (error instanceof Error && error.name !== "AbortError") {
            console.error("Search error:", error);
            }
        } finally {
            if (!controller.signal.aborted) setLoading(false);
        }
        }, 300);

        return () => {
        clearTimeout(timer);
        controller.abort();
        }}, [query]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
        if (
            searchRef.current &&
            !searchRef.current.contains(event.target as Node)
        ) {
            setIsOpen(false);
        }};
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    return (
        <div ref={searchRef} className="relative hidden sm:block w-56 md:w-72">
        <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 shadow-sm transition focus-within:border-[#78917D] focus-within:ring-2 focus-within:ring-[#A8B9A8]/30">
            <Search className="h-4 w-4 shrink-0 text-gray-500" />

            <input type="search"  value={query}  onChange={(e) => {   setQuery(e.target.value); setIsOpen(true)}}  onFocus={() => setIsOpen(true)}
            onKeyDown={(e) => {
                if (e.key === "Escape") setIsOpen(false);
            }}
            placeholder="Search products..."
            className="w-full bg-transparent text-sm text-gray-800 outline-none placeholder:text-gray-400"  />

            {loading ? ( <LoaderCircle className="h-4 w-4 animate-spin text-[#78917D]" />
            ) : query ? (  <button  type="button"  onClick={() => {  setQuery("");  setProducts([]);  setIsOpen(false);    }} aria-label="Clear search" >
                <X className="h-4 w-4 text-gray-400 hover:text-gray-700" />
            </button>
            ) : null}
        </div>

        {isOpen && query.trim() && (
            <div className="absolute right-0 top-full z-50 mt-2 max-h-96 w-72 overflow-y-auto rounded-xl border border-gray-100 bg-white p-2 shadow-xl md:w-80">
            {loading ? (  <p className="py-5 text-center text-sm text-gray-500"> Searching... </p>
            ) : products.length > 0 ? (
                <div className="space-y-1">
                {products.map((product) => {
                    const image = product.images?.default ||  Object.values(product.images ?? {})[0];
                    return (
                    <Link  key={product.id}   href={`/products/${product.id}`}   onClick={() =>{ setIsOpen(false);  setQuery(""); }} className="flex items-center gap-3 rounded-lg p-2 transition hover:bg-[#F7F8F5]">
                        {image ? ( <Image  src={image}  alt={product.name}  width={48}   height={48} unoptimized
                            className="h-12 w-12 rounded-md object-cover"  />
                        ) : ( <div className="h-12 w-12 rounded-md bg-gray-100" /> )}
                        <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-gray-800"> {product.name} </p>
                        <p className="text-sm font-semibold text-[#657D6A]">  ${product.price} </p>
                        </div>
                    </Link>
                    );
                })}
                </div> ) : (
                <p className="py-5 text-center text-sm text-gray-500"> No products found. </p>
            )}
            </div>
        )}
        </div>
    );
    }
