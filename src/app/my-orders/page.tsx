    "use client";
    import { useEffect, useState } from "react";
    import Link from "next/link";
    import {  collection,  getDocs, orderBy, query, where, } from "firebase/firestore";
    import { db } from "@/lib/firebase";
    import { useAuth } from "@/providers/AuthProvider";

    type OrderItem = {
    id: string;
    name: string;
    price: number;
    quantity: number;
    selectedSize: string;
    selectedColor: string;
    image: string;
    };

    type ShippingAddress = {
    name: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    zipCode: string;
    };

    type Order = {
    id: string;
    userId: string;
    items: OrderItem[];
    shippingAddress: ShippingAddress;
    subtotal: number;
    discount: number;
    shippingCost: number;
    total: number;
    paymentMethod: string;
    paymentStatus: string;
    orderStatus: string;
    createdAt?: {
        toDate: () => Date;
    };
    };

    const formatPrice = (price: number) =>
    new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
    }).format(price);

    const formatDate = (createdAt?: Order["createdAt"]) => {
    if (!createdAt) return "Date unavailable";

    return createdAt.toDate().toLocaleString("en-US", {  dateStyle: "medium",  timeStyle: "short" });
    };

    export default function MyOrdersPage() {
    const { user, loading: authLoading } = useAuth();

    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        if (authLoading) return;

        if (!user) {
        setOrders([]);
        setLoading(false);
        return;
        }

        let isActive = true;

        const fetchOrders = async () => {
        setLoading(true);
        setError("");

        try {
            const ordersQuery = query(
            collection(db, "orders"),
            where("userId", "==", user.uid),
            orderBy("createdAt", "desc")
            );

            const snapshot = await getDocs(ordersQuery);
            if (!isActive) return;
            const userOrders = snapshot.docs.map((orderDoc) => ({
                id: orderDoc.id,  ...orderDoc.data()
                })) as Order[];

            setOrders(userOrders);
        } catch (err) {
            console.error("Fetch orders error:", err);

            if (isActive) {
            setError(
                "We couldn't load your orders. Please try again."
            );
            }
        } finally {
            if (isActive) setLoading(false);
        }
        };

        void fetchOrders();

        return () => {
        isActive = false
        }},
        [user, authLoading]);

    if (authLoading || loading) {
        return (
        <main className="relative isolate z-0 flex min-h-[60vh] items-center justify-center bg-[#F7F8F5]">
            <div className="text-center">
            <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-[#E2E8E1] border-t-[#657D6A]" />
            <p className="mt-4 text-sm text-[#657D6A]">
                Loading your orders...
            </p>
            </div>
        </main>
        )
    }

    if (!user) {
        return (
        <main className="relative isolate z-0 flex min-h-[60vh] flex-col items-center justify-center gap-4 bg-[#F7F8F5] px-4">
            <h1 className="text-2xl font-semibold text-[#142B4A]">  My Orders</h1>
            <p className="text-gray-500"> Please log in to view your orders.</p>
            <Link href="/login" className="rounded-lg bg-[#657D6A] px-6 py-3 text-white transition hover:bg-[#526A58]" >  Login </Link>
        </main>
        );
    }

    return (
        <main className="relative isolate z-0 mx-auto min-h-screen max-w-5xl bg-[#F7F8F5] px-4 py-10">

        {/* Page Heading */}
        <div className="mb-8">
            <p className="text-sm font-semibold tracking-wider text-[#657D6A]">  YOUR PURCHASES  </p>
            <h1 className="mt-2 text-3xl font-bold text-[#142B4A]">  My Orders </h1>
            <p className="mt-2 text-gray-500"> Track and review your recent purchases. </p>
            <div className="mt-4 h-1 w-16 rounded-full bg-[#F4C542]" />
        </div>

        {/* Error Message */}
        {error && ( <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700"> {error}</div> )}

        {/* Empty Orders */}
        {!error && orders.length === 0 && (
            <div className="rounded-xl border border-[#E2E8E1] bg-white p-10 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#EEF3EE] text-[#657D6A]">
                <span className="text-2xl">🛍️</span>
            </div>

            <h2 className="mt-4 text-xl font-semibold text-[#142B4A]"> No orders yet </h2>
            <p className="mt-2 text-gray-500">  Your orders will appear here after checkout. </p>
            <Link  href="/"  className="mt-6 inline-block rounded-lg bg-[#657D6A] px-6 py-3 font-medium text-white transition hover:bg-[#526A58]" >
                Start Shopping
            </Link>
            </div>
        )}

        {/* Orders List */}
        <div className="space-y-6">
            {orders.map((order) => (
            <article   key={order.id}   className="overflow-hidden rounded-xl border border-[#E2E8E1] bg-white shadow-sm transition hover:shadow-md" >
                {/* Order Header */}
                <div className="flex flex-col gap-4 border-b border-[#E2E8E1] bg-[#F9FAF8] p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <p className="text-sm text-gray-500">  Order ID  </p>
                    <p className="break-all font-semibold text-[#142B4A]"> {order.id}  </p>
                    <p className="mt-1 text-sm text-gray-500"> {formatDate(order.createdAt)} </p>
                </div>

                <div className="flex flex-wrap gap-2">
                    <span className="rounded-full bg-[#EEF3EE] px-3 py-1 text-sm font-medium text-[#526A58]">  {order.orderStatus}  </span>
                    <span className="rounded-full bg-[#FDF6DF] px-3 py-1 text-sm font-medium text-[#142B4A]"> Payment: {order.paymentStatus} </span>
                </div>
                </div>

                {/* Order Items */}
                <div className="space-y-4 p-5">
                <h2 className="font-semibold text-[#142B4A]">  Items ({order.items.length}) </h2>

                {order.items.map((item, index) => (
                    <div key={`${item.id}-${index}`} className="flex items-center gap-4" >
                    <img  src={item.image}  alt={item.name}  className="h-20 w-20 rounded-lg bg-gray-100 object-cover"  />

                    <div className="min-w-0 flex-1">
                        <h3 className="font-medium text-[#142B4A]"> {item.name}  </h3>
                        <p className="mt-1 text-sm text-gray-500"> Size: {item.selectedSize} · Color:{" "}  {item.selectedColor}  </p>
                        <p className="text-sm text-gray-500"> Quantity: {item.quantity}</p>
                    </div>
                    <p className="font-semibold text-[#142B4A]">  {formatPrice(item.price * item.quantity)}  </p>
                    </div>
                ))}
                </div>

                <details className="border-t border-[#E2E8E1]">
                <summary className="cursor-pointer px-5 py-4 font-medium text-[#142B4A] transition hover:bg-[#F9FAF8]">
                    <span className="decoration-[#F4C542] underline-offset-4 hover:underline">  Order details </span>
                </summary>

                <div className="grid gap-6 px-5 pb-5 sm:grid-cols-2">
                    <div>
                    <h3 className="mb-2 font-semibold text-[#142B4A]">  Shipping address  </h3>

                    <p className="text-sm text-gray-600"> {order.shippingAddress?.name} </p>
                    <p className="text-sm text-gray-600 ">  {order.shippingAddress?.address} </p>
                    <p className="text-sm text-gray-600"> {order.shippingAddress?.city},{" "}   {order.shippingAddress?.state}  </p>
                    <p className="text-sm text-gray-600">  {order.shippingAddress?.zipCode}  </p>
                    <p className="text-sm text-gray-600">  {order.shippingAddress?.phone}   </p>
                    </div>

                    {/* Payment Summary */}
                    <div>
                    <h3 className="mb-2 font-semibold text-[#142B4A]">  Payment summary  </h3>
                    <div className="space-y-2 text-sm text-gray-600">
                        <div className="flex justify-between">
                        <span>Subtotal</span>
                        <span>{formatPrice(order.subtotal)}</span>
                        </div>

                        <div className="flex justify-between">
                        <span>Discount</span>
                        <span className="text-[#657D6A]">  -{formatPrice(order.discount)} </span>
                        </div>

                        <div className="flex justify-between">
                        <span>Shipping</span>
                        <span>{formatPrice(order.shippingCost)}</span>
                        </div>

                        <div className="flex justify-between border-t border-[#E2E8E1] pt-2 font-bold text-[#142B4A]">
                        <span>Total</span>
                        <span>{formatPrice(order.total)}</span>
                        </div>
                        
                        <p className="pt-1 text-gray-500">  Payment method: {order.paymentMethod} </p>
                    </div>
                    </div>
                </div>
                </details>
            </article>
            ))}
        </div>
        </main>
    );
    }
