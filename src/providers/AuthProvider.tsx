    "use client";

    import {  createContext, useContext, useEffect, useState, type ReactNode, } from "react";
    import { onAuthStateChanged, type User, } from "firebase/auth";
    import { collection, doc,  getDoc, onSnapshot, serverTimestamp, setDoc,  } from "firebase/firestore";
    import { auth, db } from "@/lib/firebase";
    import useCartStore from "@/stores/cartStore";

    type AuthContextType = {
    user: User | null;
    loading: boolean;
    };

    const AuthContext = createContext<AuthContextType>({
    user: null,
    loading: true,
    });

    export function AuthProvider({ children, }: {children: ReactNode; }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let unsubscribeCart: (() => void) | undefined;
        let isActive = true;

        const unsubscribeAuth = onAuthStateChanged(  auth,  (currentUser) => {
            unsubscribeCart?.();
            unsubscribeCart = undefined;
            isActive = true;
            setUser(currentUser);
            useCartStore.getState().setHasHydrated(false);
            useCartStore.getState().setCart([]);
            if (!currentUser) {
            useCartStore.getState().setHasHydrated(true);
            setLoading(false);
            return;
            }
            setLoading(true);
            const loadUser = async () => {
            try {
                const userRef = doc(db, "users", currentUser.uid);
                const userSnapshot = await getDoc(userRef);
                if (!isActive) return;
                const profileData = {
                uid: currentUser.uid,
                displayName: currentUser.displayName ?? "",
                email: currentUser.email ?? "",
                photoURL: currentUser.photoURL ?? "",
                updatedAt: serverTimestamp(),
                };

                if (!userSnapshot.exists()) {
                await setDoc(userRef, {  ...profileData,  createdAt: serverTimestamp(),
                });
                } else {
                await setDoc(userRef, profileData, {
                    merge: true,
                });
                }

                if (!isActive) return;
                const cartRef = collection(  db,  "users", currentUser.uid,  "cart" );
                unsubscribeCart = onSnapshot( cartRef,
                (snapshot) => {
                    if (!isActive) return;

                    const cart = snapshot.docs.map((item) => ({
                    ...item.data(),
                    })) as import("@/types").CartItemsType;
                    useCartStore.getState().setCart(cart);
                    useCartStore.getState().setHasHydrated(true);
                    setLoading(false);
                },
                (error) => {
                    if (!isActive) return;
                    console.error("Cart listener error:", error);
                    useCartStore.getState().setCart([]);
                    useCartStore.getState().setHasHydrated(true);
                    setLoading(false);
                }
                );
            } catch (error) {
                if (!isActive) return;
                console.error("User profile error:", error);
                useCartStore.getState().setCart([]);
                useCartStore.getState().setHasHydrated(true);
                setLoading(false);
            } };
            void loadUser();
        } )
        return () => {
        isActive = false;
        unsubscribeAuth();
        unsubscribeCart?.();
        };
    }, []);

    return (
        <AuthContext.Provider value={{ user, loading }}>
        {children}
        </AuthContext.Provider>
    );
    }

    export function useAuth() {
    return useContext(AuthContext);
    }

