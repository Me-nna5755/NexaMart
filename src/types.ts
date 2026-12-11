    import {z} from "zod"

export type ProductType ={
    id: string | number;
    name: string;
    shortDescription: string;
    description: string;
    price: number;
    category?: string;
    sizes: string[];
    colors: string[];
    images: Record<string, string>;
}

export type ProductsType = ProductType[]

export type CartItemType = ProductType & {
    quantity:number;
    selectedSize:string;
    selectedColor:string
}

export type CartItemsType=CartItemType[]


export const ShippingFromSchema=z.object({
    name: z.string().min(2,"Name must be at least 2 characters long").max(100),
    email: z.string().email("Please enter a valid email address"),
    phone: z.string()
    .min(10, "Phone number must be at least 10 characters long")
    .max(15, "Phone number must be at most 15 characters long")
    .regex( /^\+?[0-9\s\-()]+$/, "Invalid phone number format" ),
    address: z.string().min(5,"Address must be at least 5 characters long").max(200),
    city: z.string().min(2,"City must be at least 2 characters long").max(100),
    state: z.string().min(2,"State must be at least 2 characters long").max(100),
    zipCode: z.string().regex(/^\d{5}(-\d{4})?$/,"Please enter a valid ZIP code")
})

export type ShippingInputs = z.infer<typeof ShippingFromSchema>


    export const paymentFormSchema = z.object({
    cardHolder: z.string().min(1, "Card holder is required!"),
    cardNumber: z.string().min(16, "Card Number is required!").max(16, "Card Number is required!"),
    expirationDate: z.string().regex(/^(0[1-9]|1[0-2])\/\d{2}$/,"Expiration date must be in MM/YY format!"),
    cvv: z.string().min(3, "CVV is required!").max(3, "CVV is required!"),
    });

    export type PaymentFormInputs = z.infer<typeof paymentFormSchema>;

    
    export type CartStoreStateType = {
    cart: CartItemsType;
    hasHydrated: boolean;
    };

    export type CartStoreActionsType = {
    addToCart: (product: CartItemType) => Promise<void>;
    removeFromCart: (product: CartItemType) => Promise<void>;
    clearCart: () => Promise<void>;
    setCart: (cart: CartItemsType) => void;
    setHasHydrated: (value: boolean) => void;
    };
