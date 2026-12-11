    import { create } from "zustand";
    import { collection,  deleteDoc,  doc, getDocs, runTransaction, serverTimestamp, writeBatch, } from "firebase/firestore";
    import { auth, db } from "@/lib/firebase";
    import type { CartItemType, CartStoreActionsType, CartStoreStateType, } from "@/types";

    const getCartItemDocId = (product: CartItemType) =>
    encodeURIComponent( `${product.id}__${product.selectedSize}__${product.selectedColor}`   );

    const useCartStore = create< CartStoreStateType & CartStoreActionsType >()((set) => ({
    cart: [],
    hasHydrated: false,

    setCart: (cart) => set({ cart }),
    setHasHydrated: (value) => set({ hasHydrated: value }),
    addToCart: async (product) => {
        const user = auth.currentUser;
        if (!user) {
        throw new Error("Please sign in before adding products.");
        }

        const itemRef = doc( db,  "users", user.uid, "cart", getCartItemDocId(product)  );
        await runTransaction(db, async (transaction) => {
        const snapshot = await transaction.get(itemRef);
        const currentQuantity = snapshot.exists() ? Number(snapshot.data().quantity || 0)  : 0;

        transaction.set(itemRef, {  ...product, quantity: currentQuantity + (product.quantity || 1), updatedAt: serverTimestamp(),
        });
        });
    },

    removeFromCart: async (product) => {
        const user = auth.currentUser;
        if (!user) {
        throw new Error("Please sign in first.");
        }
    await deleteDoc(doc(  db,  "users",  user.uid,  "cart",  getCartItemDocId(product)));
    },
    
    clearCart: async () => {
        const user = auth.currentUser;

        if (!user) {
        throw new Error("Please sign in first.");
        }
        const cartRef = collection(db, "users", user.uid, "cart");
        const snapshot = await getDocs(cartRef);
        for (let i = 0; i < snapshot.docs.length; i += 450) {
        const batch = writeBatch(db);
        snapshot.docs.slice(i, i + 450).forEach((item) => {
            batch.delete(item.ref);
        });
        await batch.commit();
        }
    },
    }));

    export default useCartStore;
