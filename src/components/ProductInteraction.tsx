"use client";

    import React, { useState } from "react";
    import useCartStore from "@/stores/cartStore";
    import { useAuth } from "@/providers/AuthProvider";
    import type { ProductType } from "@/types";
    import { Minus, Plus, ShoppingCart } from "lucide-react";
    import { usePathname, useRouter, useSearchParams } from "next/navigation";
    import { toast } from "react-toastify";

    export default function ProductInteraction({  product,   selectedSize,  selectedColor, }: { product: ProductType;  selectedSize: string; selectedColor: string; }) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const pathname = usePathname();
    const [quantity, setQuantity] = useState(1);
    const { addToCart } = useCartStore();
    const { user, loading } = useAuth();
    const hasRealColors = product.colors.some(
        (color) => color !== "default"
    );

    const isOneSize =  product.sizes.length === 1 &&  product.sizes[0].toLowerCase() === "one size";
    const handleTypeChange = (type: string, value: string) => {
        const params = new URLSearchParams(searchParams.toString());
        params.set(type, value);
        router.push(`${pathname}?${params.toString()}`, {
        scroll: false,
        });
    };

    const handleQuantityChange = ( type: "increment" | "decrement" ) => {
        if (type === "increment") {
        setQuantity((prev) => prev + 1);
        } else {
        setQuantity((prev) => Math.max(1, prev - 1));
        }
    };

    const requireLogin = () => {
        const currentUrl = `${pathname}${ searchParams.toString()   ? `?${searchParams.toString()}` : ""}`;
        router.push(`/login?redirect=${encodeURIComponent(currentUrl)}`);
    };

    const handleAddToCart = async () => {
        if (loading) {
        toast.info("Please wait...");
        return;
        } if (!user) {
        requireLogin();
        return;
        } try {
        await addToCart({ ...product,  quantity,  selectedSize,  selectedColor,});
        toast.success(`${product.name} added to cart!`);
        } catch (error) {
        console.error("Add to cart error:", error);
        toast.error("Unable to add product to cart.");
        }
    };

    const handleBuyNow = async () => {
        if (loading) {
        toast.info("Please wait...");
        return;
        }  if (!user) {
        requireLogin();
        return;
        }  try {
        await addToCart({  ...product,  quantity,
                selectedSize, selectedColor,
        });
        router.push("/cart");
        } catch (error) {
        console.error("Buy now error:", error);
        toast.error("Unable to process your request.");
        }
    };

    return (
        <div className="mt-4 flex flex-col gap-4">

        {/* Size */}
        <div className="flex flex-col gap-2 text-sm">
            <span className="font-semibold text-[#657D6A]">  Size </span>
            {isOneSize ? (  <span className="w-fit rounded-md border border-[#E2E8EE] bg-[#F4F6F8] px-4 py-2 font-medium text-[#142B4A]"> One Size  </span>
            ) : ( <div className="flex items-center gap-2">
                {product.sizes.map((size) => (
                <button type="button"  key={size}  onClick={() => handleTypeChange("size", size)}  className={`cursor-pointer rounded-md border p-[3px] transition-all ${
                    selectedSize === size   ? "border-[#142B4A] bg-[#E9EDF2]"  : "border-gray-200 hover:border-[#142B4A]"   }`}  >
                    <span  className={`flex h-7 min-w-7 items-center justify-center rounded text-center text-xs ${
                        selectedSize === size   ? "bg-[#142B4A] text-white"  : "bg-white text-[#142B4A]" }`}  >
                    {size.toUpperCase()}
                    </span>
                </button>
                ))}
            </div>
            )}
        </div>

        {/* Color */}
        <div className="flex flex-col gap-3 text-sm">
            <span className="font-semibold text-[#657D6A]"> Color  </span>
            {hasRealColors ? ( <div className="flex items-center gap-3">
                {product.colors.map((color) => (
                <button  type="button"  key={color}  aria-label={color}  title={color} onClick={() => handleTypeChange("color", color)}  className={`h-8 w-8 cursor-pointer rounded-full border-2 transition-all ${
                    selectedColor === color   ? "border-[#142B4A] ring-2 ring-[#142B4A]/20 ring-offset-2"  : "border-gray-200 hover:border-[#142B4A]" }`}
                    style={{ backgroundColor: color }} />
                ))}
            </div>
            ) : ( <span className="w-fit rounded-md border border-[#E2E8EE] bg-[#F4F6F8] px-4 py-2 text-[#142B4A]">  Standard  </span>
            )}
        </div>

        {/* Quantity */}
        <div className="flex flex-col gap-2 text-sm">
            <span className="font-semibold text-[#657D6A]">  Quantity </span>
            <div className="flex items-center gap-3">
            <button type="button"  aria-label="Decrease quantity" className="cursor-pointer rounded-md border border-[#DCE2E9] p-2 text-[#142B4A] transition hover:border-[#142B4A] hover:bg-[#F0F3F7]" onClick={() => handleQuantityChange("decrement")} >
                <Minus className="h-4 w-4" />
            </button>

            <span className="min-w-6 text-center font-semibold text-[#142B4A]">  {quantity} </span>
            <button type="button" aria-label="Increase quantity" className="cursor-pointer rounded-md border border-[#DCE2E9] p-2 text-[#142B4A] transition hover:border-[#142B4A] hover:bg-[#F0F3F7]" onClick={() => handleQuantityChange("increment")}  >
                <Plus className="h-4 w-4" />
            </button>
            </div>
        </div>

        {/* Add to Cart */}
        <button type="button" onClick={handleAddToCart} className="flex cursor-pointer items-center justify-center gap-2 rounded-md bg-[#142B4A] px-4 py-3 text-sm font-medium text-white shadow-sm transition-all duration-300 hover:bg-[#203D60]" >
            <Plus className="h-4 w-4" />
            Add to Cart
        </button>

        {/* Buy Now */}
        <button type="button"  onClick={handleBuyNow} className="flex cursor-pointer items-center justify-center gap-2 rounded-md border border-[#142B4A] bg-white px-4 py-3 text-sm font-medium text-[#142B4A] transition-all duration-300 hover:bg-[#142B4A] hover:text-white"  >
            <ShoppingCart className="h-4 w-4" />
            Buy this Item
        </button>
        </div>
    );
    }
