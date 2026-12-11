    "use client";

    import type { PaymentFormInputs, ShippingInputs } from "@/types";
    import { paymentFormSchema } from "@/types";
    import { zodResolver } from "@hookform/resolvers/zod";
    import { CheckCircle, ShoppingCart, Banknote, CreditCard } from "lucide-react";
    import Image from "next/image";
    import { useRouter } from "next/navigation";
    import { useForm, type SubmitHandler, } from "react-hook-form";
    import { useState } from "react";
    import useCartStore from "@/stores/cartStore";
    import { toast } from "react-toastify";
    import { auth, db } from "@/lib/firebase";
    import { addDoc, collection, serverTimestamp, } from "firebase/firestore";

    type PaymentFormProps = {
    shippingData: ShippingInputs;
    };

    type PaymentMethod = "card_mock" | "cash_on_delivery";

    export default function PaymentForm({
    shippingData,
    }: PaymentFormProps) {
    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<PaymentFormInputs>({
        resolver: zodResolver(paymentFormSchema),
    });

    const router = useRouter();

    const [isSuccess, setIsSuccess] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [paymentMethod, setPaymentMethod] =
        useState<PaymentMethod>("card_mock");
    const { cart, clearCart } = useCartStore();
    const placeOrder = async (method: PaymentMethod) => {
        try {
        setIsProcessing(true);
        const currentUser = auth.currentUser;
        if (!currentUser) {
            throw new Error("Please sign in before placing an order.");
        }
        if (cart.length === 0) {
            throw new Error("Your cart is empty.");
        }

        const subtotal = cart.reduce(  (acc, item) => acc + item.price * item.quantity, 0 );

        const discount = subtotal * 0.1;
        const shippingCost = 0;
        const total = subtotal - discount + shippingCost;

        const orderData = {
            userId: currentUser.uid,

            items: cart.map((item) => ({
            id: String(item.id),
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            selectedSize: item.selectedSize,
            selectedColor: item.selectedColor,
            image: item.images[item.selectedColor] ?? "",
            })),

            shippingAddress: {
            name: shippingData.name,
            email: shippingData.email,
            phone: shippingData.phone,
            address: shippingData.address,
            city: shippingData.city,
            state: shippingData.state,
            zipCode: shippingData.zipCode,
            },
            subtotal,
            discount,
            shippingCost,
            total,
            paymentMethod: method,
            paymentStatus:
            method === "cash_on_delivery" ? "pending" : "mock",
            orderStatus: "placed",
            createdAt: serverTimestamp(),
        };

        const orderRef = await addDoc(
            collection(db, "orders"),
            orderData
        );

        console.log("Order created:", orderRef.id);

        try {
            await clearCart();
        } catch (cartError) {
            console.error("Cart clearing error:", cartError);
            toast.warning(
            "Your order was placed, but the cart could not be cleared."
            );
        }

        setIsSuccess(true);
        } catch (error) {
        console.error("Checkout error:", error);

        toast.error(  error instanceof Error ? error.message : "Unable to place your order. Please try again."  );
        } finally {
        setIsProcessing(false);
        }
    };

    const handleCardPayment: SubmitHandler<PaymentFormInputs> =
        async (_data) => {
        await placeOrder("card_mock");
        };

    const handleCashPayment = async () => {
        await placeOrder("cash_on_delivery");
    };

    if (isSuccess) {
        return (
        <div className="flex flex-col items-center justify-center text-center py-10 gap-4">
            <CheckCircle className="w-16 h-16 text-green-500" />
            <h2 className="text-2xl font-semibold"> Order Placed Successfully!  </h2>

            <p className="text-sm text-gray-500 max-w-sm">
            {paymentMethod === "cash_on_delivery"
                ? "Your order has been confirmed. You will pay cash when your order is delivered."
                : "Thank you for your purchase. Your order has been saved successfully. Payment is currently in demo mode."}
            </p>

            <button  type="button"  onClick={() => router.push("/my-orders")}   className="bg-gray-800 hover:bg-gray-900 transition-all duration-300 text-white px-6 py-3 rounded-lg cursor-pointer"  >  View My Orders  </button>
            <button type="button"  onClick={() => router.push("/products")}  className="text-sm text-gray-500 hover:text-gray-800"  > Continue Shopping  </button>
        </div>
        );
    }

    return (
        <form className="flex flex-col gap-5"  onSubmit={   paymentMethod === "card_mock"  ? handleSubmit(handleCardPayment) : (event) => { event.preventDefault();  void handleCashPayment();   }  }  >
        <div className="flex flex-col gap-3">
            <h2 className="text-sm font-semibold"> Select Payment Method</h2>
            <label  className={`flex items-center gap-3 border rounded-lg p-4 cursor-pointer transition-all ${   paymentMethod === "card_mock"   ? "border-gray-800 bg-gray-50"  : "border-gray-200" }`} >
            <input  type="radio"   name="paymentMethod"  value="card_mock"  checked={paymentMethod === "card_mock"}   onChange={() => setPaymentMethod("card_mock")}   disabled={isProcessing}   className="accent-gray-800"   />
            <CreditCard className="w-5 h-5" />
            <div className="flex flex-col">
                <span className="text-sm font-medium"> Credit / Debit Card </span>
                <span className="text-xs text-gray-500"> Demo payment  </span>
            </div>
            </label>

            <label className={`flex items-center gap-3 border rounded-lg p-4 cursor-pointer transition-all ${ paymentMethod === "cash_on_delivery"  ? "border-gray-800 bg-gray-50"   : "border-gray-200"  }`}  >
            <input  type="radio"   name="paymentMethod"   value="cash_on_delivery"   checked={paymentMethod === "cash_on_delivery"}   onChange={() => setPaymentMethod("cash_on_delivery")} disabled={isProcessing}  className="accent-gray-800" />
            <Banknote className="w-5 h-5" />
            <div className="flex flex-col">
                <span className="text-sm font-medium"> Cash on Delivery </span>
                <span className="text-xs text-gray-500"> Pay when your order arrives </span>
            </div>
            </label>
        </div>

        {paymentMethod === "card_mock" && (
            <>
            <div className="flex flex-col gap-1">
                <label  htmlFor="cardHolder"  className="text-xs text-gray-500 font-medium"  >  Name on card  </label>
                <input className="border-b border-gray-200 py-2 outline-none text-sm"  type="text"  id="cardHolder"   placeholder="John Doe"  {...register("cardHolder")}  />
                {errors.cardHolder && ( <p className="text-xs text-red-500">  {errors.cardHolder.message}</p> )}
            </div>

            <div className="flex flex-col gap-1">
                <label  htmlFor="cardNumber"  className="text-xs text-gray-500 font-medium"  > Card Number  </label>
                <input className="border-b border-gray-200 py-2 outline-none text-sm"   type="text"   id="cardNumber"  placeholder="1234567891234567"  {...register("cardNumber")}  />
                {errors.cardNumber && (  <p className="text-xs text-red-500">  {errors.cardNumber.message}  </p> )}
            </div>

            <div className="flex flex-col gap-1">
                <label  htmlFor="expirationDate"  className="text-xs text-gray-500 font-medium" > Expiration Date </label>
                <input className="border-b border-gray-200 py-2 outline-none text-sm"  type="text"  id="expirationDate" placeholder="01/32" {...register("expirationDate")}  />
                {errors.expirationDate && ( <p className="text-xs text-red-500">  {errors.expirationDate.message} </p>  )}
            </div>

            <div className="flex flex-col gap-1">
                <label  htmlFor="cvv"  className="text-xs text-gray-500 font-medium" > CVV </label>
                <input className="border-b border-gray-200 py-2 outline-none text-sm" type="text" id="cvv"  placeholder="123"  {...register("cvv")}  />
                {errors.cvv && (  <p className="text-xs text-red-500">{errors.cvv.message} </p> )}
            </div>

            <div className="flex items-center gap-2 mt-2">
                <Image  src="/klarna.png"   alt="klarna"   width={50}   height={25}   className="rounded-md" />
                <Image  src="/cards.png" alt="cards"  width={50} height={25} className="rounded-md" />
                <Image src="/stripe.png"  alt="stripe"  width={50}  height={25}  className="rounded-md"  />
            </div>
            </>
        )}

        {paymentMethod === "cash_on_delivery" && (
            <div className="rounded-lg border border-green-200 bg-green-50 p-4">
            <p className="text-sm font-medium text-green-800">  Cash on Delivery   </p>
            <p className="mt-1 text-xs text-green-700">
                You will pay the total amount in cash when your order is delivered.
                No card details are required.
            </p>
            </div>
        )}

        <button  type="submit"  disabled={isProcessing}  className="w-full bg-gray-800 hover:bg-gray-900 transition-all duration-300 text-white p-2 rounded-lg cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed" >
            {isProcessing  ? "Processing..."  : paymentMethod === "cash_on_delivery"   ? "Confirm Cash Order"  : "Checkout"}
            <ShoppingCart className="w-3 h-3" />
        </button>
        </form>
    );
    }
