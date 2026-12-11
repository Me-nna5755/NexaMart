"use client";

import ShippingForm from "@/components/ShippingFrom";
import type { ShippingInputs } from "@/types";
import { ArrowRight, Trash2 ,ShoppingCart  } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useRouter } from "next/navigation";
import React, { useState, Suspense } from "react";
import PaymentForm from "@/components/PaymentForm";
import type { CartItemType } from "@/types";
import useCartStore from "@/stores/cartStore";

    const steps = [
    { id: 1, title: "Shopping Cart" },
    { id: 2, title: "Shopping Address" },
    { id: 3, title: "Payment Method" },
    ];

    // TEMPORARY
    // const cartItems: CartItemType[] = [{
    //     id: 1,
    //     name: "Adidas CoreFit T-Shirt",
    //     shortDescription:
    //     "Lorem ipsum dolor sit amet consect adipisicing elit lorem ipsum dolor sit.",
    //     description:
    //     "Lorem ipsum dolor sit amet consect adipisicing elit lorem ipsum dolor sit. Lorem ipsum dolor sit amet consect adipisicing elit lorem ipsum dolor sit. Lorem ipsum dolor sit amet consect adipisicing elit lorem ipsum dolor sit.",
    //     price: 39.9,
    //     sizes: ["s", "m", "l", "xl", "xxl"],
    //     colors: ["gray", "purple", "green"],
    //     images: {
    //     gray: "/products/1g.png",
    //     purple: "/products/1p.png",
    //     green: "/products/1gr.png",
    //     },
    //     quantity: 1,
    //     selectedSize: "m",
    //     selectedColor: "gray",
    // },
    // {
    //     id: 2,
    //     name: "Puma Ultra Warm Zip",
    //     shortDescription:
    //     "Lorem ipsum dolor sit amet consect adipisicing elit lorem ipsum dolor sit.",
    //     description:
    //     "Lorem ipsum dolor sit amet consect adipisicing elit lorem ipsum dolor sit. Lorem ipsum dolor sit amet consect adipisicing elit lorem ipsum dolor sit. Lorem ipsum dolor sit amet consect adipisicing elit lorem ipsum dolor sit.",
    //     price: 59.9,
    //     sizes: ["s", "m", "l", "xl"],
    //     colors: ["gray", "green"],
    //     images: {
    //     gray: "/products/2g.png",
    //     green: "/products/2gr.png",
    //     },
    //     quantity: 1,
    //     selectedSize: "l",
    //     selectedColor: "gray",
    // },
    // {
    //     id: 3,
    //     name: "Nike Air Essentials Pullover",
    //     shortDescription:
    //     "Lorem ipsum dolor sit amet consect adipisicing elit lorem ipsum dolor sit.",
    //     description:
    //     "Lorem ipsum dolor sit amet consect adipisicing elit lorem ipsum dolor sit. Lorem ipsum dolor sit amet consect adipisicing elit lorem ipsum dolor sit. Lorem ipsum dolor sit amet consect adipisicing elit lorem ipsum dolor sit.",
    //     price: 69.9,
    //     sizes: ["s", "m", "l"],
    //     colors: ["green", "blue", "black"],
    //     images: {
    //     green: "/products/3gr.png",
    //     blue: "/products/3b.png",
    //     black: "/products/3bl.png",
    //     },
    //     quantity: 1,
    //     selectedSize: "l",
    //     selectedColor: "black",
    // },
    // ];

    function CartContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const activeStep = Number(searchParams.get("step") || "1");
    const [shippingForm, setShippingForm] = useState<ShippingInputs>();
    const {cart, removeFromCart} = useCartStore();

    return (
    <div className="flex flex-col gap-8 items-center justify-center mt-12 px-4">
        <h1 className="text-2xl font-medium"> Your Shopping Cart</h1>

        
        <div className="flex flex-col lg:flex-row items-center gap-8 lg:gap-16">
        {steps.map((step) => ( <div className={`flex items-center gap-2 border-b-2 pb-4 ${ step.id === activeStep ? "border-gray-800": "border-gray-200" }`}  key={step.id} >

            <div className={`w-6 h-6 rounded-full text-white p-4 flex items-center justify-center 
            ${step.id === activeStep ? "bg-gray-800" : "bg-gray-200"}`} > {step.id}
            </div>

            <p className={`text-sm font-medium ${step.id === activeStep ? "text-gray-800": "text-gray-400" }`} >  {step.title} </p>
            </div>
        ))}
        </div>

        
        <div className="w-full flex flex-col lg:flex-row gap-16">
        <div className="w-full lg:w-7/12 shadow-lg border border-gray-100 p-8 rounded-lg flex flex-col gap-8">
            {activeStep === 1 ? (  cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-12 gap-4">
            <ShoppingCart className="w-16 h-16 text-gray-300" />
            <h2 className="text-2xl font-semibold">  Your cart is empty</h2>
            <p className="text-sm text-gray-500 max-w-sm">
                Looks like you haven&apos;t added anything to your cart yet.
                Explore our products and find something you&apos;ll love!
            </p>
            <Link  href="/products" className="bg-gray-800 hover:bg-gray-900 transition-all duration-300 text-white px-6 py-3 rounded-lg">  Continue Shopping </Link>
            </div>  
            ) : (cart.map((item) => (
                <div className="flex items-center gap-4 justify-between" key={`${item.id}-${item.selectedSize}-${item.selectedColor}`} >
                <div className="flex gap-8">

                    <div className="relative w-32 h-32 bg-gray-50 rounded-lg overflow-hidden">
                    <Image src={item.images[item.selectedColor]}  alt={item.name}  fill sizes="128px" className="object-contain" unoptimized/>
                    </div>

                    <div className="flex flex-col justify-between">
                        <div className="flex flex-col justify-between">
                            <p className=" text-sm font-medium"> {item.name} </p>
                            <p className="text-sm text-gray-500">Quantity: {item.quantity}</p>
                            <p className="text-sm text-gray-500"> Size: {item.selectedSize} </p>
                            <p className="text-sm text-gray-500"> Color: {item.selectedColor} </p>
                        </div>
                    
                    <p className="text-sm text-gray-500"> ${item.price.toFixed(2)}</p>
                    
                    </div>

                </div>

                <button onClick={()=>removeFromCart(item)}  type="button" className="text-red-500 hover:text-red-700 w-8 h-8 rounded-full flex items-center justify-center cursor-pointer" >
                    <Trash2 className="w-3 h-3" />
                </button>
            </div>
            )))
            ) : activeStep === 2 ? (
            <ShippingForm setShippingForm={setShippingForm} />
            ) : activeStep === 3 && shippingForm ? (
            <PaymentForm shippingData={shippingForm} />
            ) : (
            <p className="text-sm text-gray-500">Please complete the shipping information. </p>
            )}

        </div>

        
        <div className="w-full lg:w-5/12 shadow-lg border border-gray-100 p-8 rounded-lg flex flex-col gap-8 h-max">

        <h2 className="font-semibold"> Shipping Information</h2>
            <div className="flex flex-col gap-4">
            <div className="flex justify-between">
                <p className="text-sm text-gray-500"> Subtotal</p>

                <p className="text-sm font-medium">
                ${cart.reduce((acc, item) => acc + (item.price * item.quantity), 0).toFixed(2)}
                </p>
            </div>

            <div className="flex justify-between">
                <p className="text-sm text-gray-500"> Discount(10%) </p>
                <p className="text-sm font-medium">
                -${(cart.reduce((acc, item) => acc + (item.price * item.quantity), 0) * 0.1).toFixed(2)}
                </p>
            </div>

            <div className="flex justify-between">
            <p className="text-sm text-gray-500"> Shipping Free </p>
            <p className="text-sm font-medium"> $0.00</p>
            </div>

            <hr className="border-gray-200" />

            <div className="flex justify-between">
            <p className="text-sm text-gray-500"> Total </p>
                <p className="text-sm font-medium">
                ${(cart.reduce((acc, item) => acc + (item.price * item.quantity), 0) - (cart.reduce((acc, item) => acc + (item.price * item.quantity), 0) * 0.1)).toFixed(2)}
                </p>
            </div>

            </div>

            {activeStep === 1 && (
            <button onClick={() => router.push("/cart?step=2", { scroll: false }) } className="w-full bg-gray-800 hover:bg-gray-900 transition-all duration-300 text-white p-2 rounded-lg cursor-pointer flex items-center justify-center gap-2" >
                Continue
                <ArrowRight className="w-3 h-3" />
            </button>
            )}

        </div>
        </div>
    </div>
    );
}

export default function Cartpage() {
    return (
        <Suspense
            fallback={
                <div className="flex items-center justify-center mt-12">
                    Loading cart...
                </div>
            } >
            <CartContent />
        </Suspense>
    );
}