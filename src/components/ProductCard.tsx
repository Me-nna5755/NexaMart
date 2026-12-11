"use client";

    import React, { useState } from "react";
    import useCartStore from "@/stores/cartStore";
    import { useAuth } from "@/providers/AuthProvider";
    import type { ProductType } from "@/types";
    import { ShoppingCart } from "lucide-react";
    import Image from "next/image";
    import Link from "next/link";
    import { useRouter } from "next/navigation";
    import { toast } from "react-toastify";

    export default function ProductCard({ product,}: { product: ProductType; }) {
    const [size, setSize] = useState(product.sizes[0] || "One size");
    const [color] = useState(product.colors[0] || "default");
    const { addToCart } = useCartStore();
    const { user, loading } = useAuth();
    const router = useRouter();
    const image = Object.values(product.images)[0];
    const handleAddToCart = async () => {
        if (loading) {
        toast.info("Please wait...");
        return;
        }

        if (!user) {
        const returnTo = `/products/${product.id}`;
        router.push(
            `/login?redirect=${encodeURIComponent(returnTo)}`
        );
        return;
        }

        try {
        await addToCart({ ...product, quantity: 1, 
            selectedSize: size,  selectedColor: color,
        });

        toast.success("Product added to cart");
        } catch (error) {
        console.error("Add to cart error:", error);
        toast.error("Unable to add product to cart.");
        }
    };

    return (
        <div className="group overflow-hidden rounded-lg bg-white shadow-lg transition-all duration-300 hover:shadow-xl">

        {/* Product Image */}
        <Link href={`/products/${product.id}`}>
            <div className="relative aspect-[2/3] overflow-hidden bg-[#F7F8F5]">
            <Image   src={image}  alt={product.name}  fill  className="object-cover transition-all duration-300 group-hover:scale-[1.03]"  unoptimized  />
            <div className="absolute bottom-3 left-3 h-1 w-8 rounded-full bg-[#F4C542] opacity-0 transition-all duration-300 group-hover:opacity-100" />
            </div>
        </Link>

        {/* Product Details */}
        <div className="flex flex-col gap-4 p-4">

            <div>
            <h2 className="font-medium text-[#142B4A] transition-colors group-hover:text-[#657D6A]">  {product.name}  </h2>
            <p className="mt-1 text-sm text-gray-500">  {product.shortDescription} </p>
            </div>

            {/* Size and Option */}
            <div className="flex items-center gap-4 text-sm">

            <div className="flex flex-col gap-1">
                <span className="text-gray-500">Size</span>
                <select  name="size" id={`size-${product.id}`} className="rounded-md border border-[#E2E8E1] bg-[#F7F8F5] px-2 py-1 text-[#142B4A] outline-none transition focus:border-[#657D6A]" value={size}  onChange={(e) => setSize(e.target.value)} >
                {product.sizes.map((itemSize) => (  <option value={itemSize} key={itemSize}>  {itemSize.toUpperCase()} </option> ))}
                </select>
            </div>

            <div className="flex flex-col gap-1">
                <span className="text-gray-500">Option</span>
                <span className="rounded-md bg-[#EEF3EE] px-2 py-1 text-[#657D6A]"> Standard  </span>
            </div>
            </div>

            {/* Price and Add to Cart */}
            <div className="flex items-center justify-between">
            <p className="font-semibold text-[#142B4A]"> ${product.price.toFixed(2)}  </p>

            <button type="button" onClick={handleAddToCart}  className="flex cursor-pointer items-center gap-2 rounded-md border border-[#E2E8E1] px-2 py-1 text-sm text-[#142B4A] shadow-sm transition-all duration-300 hover:border-[#142B4A] hover:bg-[#142B4A] hover:text-white"  >
                <ShoppingCart className="h-4 w-4" />
                Add to Cart
            </button>

            </div>

            <div className="h-[2px] w-8 rounded-full bg-[#F4C542] opacity-60 transition-all duration-300 group-hover:w-14" />

        </div>
        </div>
    );
    }
