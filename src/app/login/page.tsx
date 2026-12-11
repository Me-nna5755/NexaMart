"use client";

    import { useState, type FormEvent } from "react";
    import Link from "next/link";
    import { useRouter } from "next/navigation";
    import {  Mail,  Lock,  ShoppingBag,  Globe, User,  } from "lucide-react";
    import {  createUserWithEmailAndPassword, signInWithEmailAndPassword, signInWithPopup, updateProfile, } from "firebase/auth";
    import { auth, googleProvider } from "@/lib/firebase";

    export default function LoginPage() {
    const router = useRouter();

    const [isRegister, setIsRegister] = useState(false);
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const getRedirectPath = () => {
        const redirect = new URLSearchParams(
        window.location.search
        ).get("redirect");

        if ( redirect &&redirect.startsWith("/") && !redirect.startsWith("//") ) {
        return redirect;
        }
        return "/";
    }   

    const handleEmailAuth = async (e: FormEvent<HTMLFormElement>) => { e.preventDefault();
        setError("");
        setLoading(true);

        try {
        if (isRegister) {
            const result = await createUserWithEmailAndPassword( auth,  email, password  );
            await updateProfile(result.user, { displayName: name.trim() });
        } else {
            await signInWithEmailAndPassword(auth, email, password);
        }

        router.replace(getRedirectPath());
        router.refresh();
        } catch (err) {
        const code = (err as { code?: string }).code;

        const messages: Record<string, string> = {
            "auth/email-already-in-use": "This email is already registered.",
            "auth/invalid-email": "Please enter a valid email address.",
            "auth/invalid-credential": "Incorrect email or password.",
            "auth/weak-password": "Password must be at least 6 characters.",
            "auth/user-disabled": "This account has been disabled.",
            "auth/too-many-requests": "Too many attempts. Please try again later.",
            "auth/network-request-failed": "Network error. Check your connection.",
        };

        setError(messages[code || ""] || "Something went wrong. Please try again.");
        } finally {
        setLoading(false);
        }
    };

    const handleGoogleSignIn = async () => {
        setError("");
        setLoading(true);

        try {
        await signInWithPopup(auth, googleProvider);
        router.replace(getRedirectPath());
        router.refresh();
        } catch (err) {
        const code = (err as { code?: string }).code;

        if (code === "auth/popup-closed-by-user") {
            setError("Google sign-in was cancelled.");
        } else {
            setError("Google sign-in failed. Please try again.");
        }
        } finally {
        setLoading(false);
        }
    };

    return (
        <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-white border border-gray-200 rounded-xl shadow-lg p-8">

            <div className="flex flex-col items-center gap-3 mb-8">
            <div className="bg-gray-900 text-white p-3 rounded-full">
                <ShoppingBag className="w-7 h-7" />
            </div>

            <h1 className="text-2xl font-semibold">
                {isRegister ? "Create Account" : "Welcome Back!"}
            </h1>

            <p className="text-sm text-gray-500 text-center">
                {isRegister  ? "Create your NexaMart account to start shopping."  : "Sign in to your account to continue shopping."}
            </p>
            </div>

            <form onSubmit={handleEmailAuth} className="flex flex-col gap-5">

            {isRegister && ( <div className="flex flex-col gap-2">
                <label htmlFor="name" className="text-sm font-medium"> Full Name  </label>

                <div className="flex items-center border border-gray-200 rounded-lg px-3">
                    <User className="w-4 h-4 text-gray-400" />

                    <input  type="text"  id="name"  value={name}  onChange={(e) => setName(e.target.value)} placeholder="Your full name" required
                    className="w-full p-3 text-sm outline-none" />
                </div>
                </div>
            )}

            <div className="flex flex-col gap-2">
                <label htmlFor="email" className="text-sm font-medium"> Email Address </label>

                <div className="flex items-center border border-gray-200 rounded-lg px-3">
                <Mail className="w-4 h-4 text-gray-400" />

                <input   type="email"  id="email"  value={email}  onChange={(e) => setEmail(e.target.value)}  placeholder="example@email.com"
                    required className="w-full p-3 text-sm outline-none" />
                </div>
            </div>

            <div className="flex flex-col gap-2">
                <label htmlFor="password" className="text-sm font-medium">  Password </label>

                <div className="flex items-center border border-gray-200 rounded-lg px-3">
                <Lock className="w-4 h-4 text-gray-400" />

                <input  type="password"  id="password" value={password}   onChange={(e) => setPassword(e.target.value)}  placeholder="Enter your password"   minLength={6}
                    required className="w-full p-3 text-sm outline-none" />
                </div>
            </div>

            {error && (<p className="text-sm text-red-600" role="alert"> {error} </p>)}

            <button  type="submit"   disabled={loading}  className="w-full bg-gray-900 hover:bg-gray-800 disabled:opacity-60 transition-all text-white p-3 rounded-lg font-medium cursor-pointer" >
                {loading ? "Please wait..."  : isRegister  ? "Create Account"  : "Sign In"}
            </button>
            </form>

            <div className="flex items-center gap-3 my-6">
            <div className="h-px bg-gray-200 flex-1" />
            <span className="text-xs text-gray-400">OR</span>
            <div className="h-px bg-gray-200 flex-1" />
            </div>

            <button type="button"   onClick={handleGoogleSignIn}  disabled={loading}
            className="w-full flex items-center justify-center gap-3 border border-gray-200 hover:bg-gray-50 disabled:opacity-60 p-3 rounded-lg text-sm font-medium transition-all"  >
            <svg className="w-5 h-5" viewBox="0 0 48 48">
                <path fill="#4285F4" d="M24 9.5c3.5 0 6.7 1.2 9.2 3.6l6.8-6.9C35.9 2.4 30.5 0 24 0 14.6 0 6.5 5.4 2.6 13.2l8 6.2C12.4 13.7 17.7 9.5 24 9.5Z"/>
                <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.1 1.5-4.9 2.3-8.2 2.3-6.3 0-11.6-4.2-13.5-9.9l-8 6.2C6.5 42.6 14.6 48 24 48Z"/>
                <path fill="#FBBC05" d="M10.5 28.6a14.4 14.4 0 0 1 0-9.2l-8-6.2a24 24 0 0 0 0 21.6l8-6.2Z"/>
                <path fill="#EA4335" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.27 5.48-4.76 7.18l7.73 6C44.42 37.94 46.98 31.73 46.98 24.55Z"/>
            </svg>
            Continue with Google
            </button>

            <div className="mt-6 text-center">
            <p className="text-sm text-gray-500">
                {isRegister  ? "Already have an account?"  : "Don't have an account?"}

                <button  type="button"  onClick={() => {setIsRegister(!isRegister); setError("") }} className="text-gray-900 font-semibold ml-1 hover:underline" >
                {isRegister ? "Sign In" : "Create Account"}
                </button>
            </p>

            <Link  href="/"  className="inline-block mt-4 text-sm text-gray-500 hover:text-gray-900 hover:underline" >
                Continue Shopping
            </Link>
            </div>

        </div>
        </div>
    );
    }

