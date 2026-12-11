    "use client";

    import Link from "next/link";
    import { useRouter } from "next/navigation";
    import { useEffect } from "react";
    import { signOut } from "firebase/auth";
    import {  UserRound,  Mail,  LogOut, ArrowRight, ShieldCheck,  ShoppingBag, } from "lucide-react";
    import { toast } from "react-toastify";
    import { useAuth } from "@/providers/AuthProvider";
    import { auth } from "@/lib/firebase";

    export default function ProfilePage() {
    const { user, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading && !user) {
        router.replace("/login");
        } },
        [loading, user, router]);

    const handleLogout = async () => {
        try {
        await signOut(auth);
        toast.success("Logged out successfully!");
        router.push("/");
        router.refresh();
        } catch (error) {
        console.error("Logout error:", error);
        toast.error("Unable to log out. Please try again.");
        }
    };

    if (loading || !user) {
        return (
        <main className="relative isolate z-0 flex min-h-[70vh] items-center justify-center bg-[#F7F8F5]">
            <div className="text-center">
            <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-[#E2E8E1] border-t-[#657D6A]" />
            <p className="mt-4 text-sm text-[#657D6A]">  Loading your profile... </p>
            </div>
        </main>
        );
    }

    const displayName =
        user.displayName || user.email?.split("@")[0] || "My Account";

    const initial = displayName.charAt(0).toUpperCase();

    return (
        <main className="relative isolate z-0 min-h-screen bg-[#F7F8F5] px-4 py-10 sm:px-6 lg:px-8">
        <div className="relative z-0 mx-auto max-w-5xl">

            {/* Page Heading */}
            <div className="relative z-0 mb-8">
            <p className="text-sm font-semibold tracking-wider text-[#657D6A]">   MY ACCOUNT  </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#142B4A]">  My Profile </h1>
            <p className="mt-2 text-sm text-gray-500">  Manage your personal information and account settings. </p>
            </div>

            <div className="grid gap-6 lg:grid-cols-[1fr_300px]">

            {/* Profile Card */}
            <section className="relative z-0 overflow-hidden rounded-2xl border border-[#E2E8E1] bg-white shadow-sm">

                {/* Profile Cover */}
                <div className="relative h-32 bg-gradient-to-r from-[#657D6A] via-[#78917D] to-[#142B4A]">
                <div className="absolute bottom-0 right-8 h-2 w-20 rounded-t-full bg-[#F4C542]" />
                </div>

                <div className="relative px-6 pb-7 sm:px-8">

                {/* Profile Image and Name */}
                <div className="relative z-10 -mt-12 flex flex-col gap-4 sm:flex-row sm:items-end">

                    {user.photoURL ? (
                    <img   src={user.photoURL}  alt={displayName}  referrerPolicy="no-referrer"  className="relative z-10 h-24 w-24 shrink-0 rounded-2xl border-4 border-white bg-white object-cover shadow-md" />
                    ) : (
                    <div className="relative z-10 flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl border-4 border-white bg-[#657D6A] text-3xl font-semibold text-white shadow-md">   {initial}  </div>
                    )}

                    <div className="relative z-10 min-w-0 pb-1">
                    <h2 className="truncate text-xl font-semibold text-[#142B4A]">  {displayName}  </h2>
                    <p className="mt-1 text-sm text-gray-500"> NexaMart Customer </p>
                    </div>

                    <div className="relative z-10 sm:ml-auto sm:pb-2">
                    <span className="inline-flex items-center gap-2 rounded-full bg-[#EEF3EE] px-3 py-1.5 text-xs font-medium text-[#657D6A]">
                        <ShieldCheck size={15} />
                        <span className="h-2 w-2 rounded-full bg-[#F4C542]" /> Active Account </span>
                    </div>

                </div>

                {/* Personal Information */}
                <div className="relative z-0 mt-9">
                    <h3 className="text-base font-semibold text-[#142B4A]">  Personal Information  </h3>

                    <div className="mt-5 space-y-4">

                    {/* Full Name */}
                    <div className="flex items-center gap-4 rounded-xl border border-[#E2E8E1] p-4 transition hover:border-[#78917D]">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EEF3EE] text-[#657D6A]">
                        <UserRound size={20} />
                        </div>

                        <div className="min-w-0">
                        <p className="text-xs text-gray-500">  Full Name  </p>
                        <p className="mt-1 truncate text-sm font-medium text-[#142B4A]"> {displayName}  </p>
                        </div>
                    </div>

                    {/* Email */}
                    <div className="flex items-center gap-4 rounded-xl border border-[#E2E8E1] p-4 transition hover:border-[#78917D]">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EEF3EE] text-[#657D6A]">
                        <Mail size={20} />
                        </div>

                        <div className="min-w-0">
                        <p className="text-xs text-gray-500"> Email Address </p>
                        <p className="mt-1 truncate text-sm font-medium text-[#142B4A]"> {user.email || "No email available"} </p>
                        </div>
                    </div>

                    </div>
                </div>

                {/* Account Security */}
                <div className="relative z-0 mt-8 border-t border-[#E2E8E1] pt-6">
                    <h3 className="text-base font-semibold text-[#142B4A]"> Account Security  </h3>
                    <p className="mt-2 text-sm leading-6 text-gray-500">
                    Your account is managed securely through Firebase
                    Authentication.  </p>
                    <div className="mt-4 h-1 w-16 rounded-full bg-[#F4C542]" />
                </div>
                </div>
            </section>

            {/* Sidebar */}
            <aside className="relative z-0 space-y-4">

                {/* Orders Card */}
                <div className="rounded-2xl border border-[#E2E8E1] bg-white p-5 shadow-sm">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EEF3EE] text-[#657D6A]">
                    <ShoppingBag size={21} />
                </div>
                <h3 className="mt-4 font-semibold text-[#142B4A]"> Your Orders  </h3>
                <p className="mt-2 text-sm leading-6 text-gray-500"> View your purchases and track your orders. </p>

                <Link href="/my-orders" className="mt-5 flex items-center justify-between rounded-lg bg-[#657D6A] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#526A58]" >
                    My Orders
                    <ArrowRight size={17} className="text-[#F4C542]" />
                </Link>
                </div>

                {/* Logout Card */}
                <div className="rounded-2xl border border-[#E2E8E1] bg-white p-5 shadow-sm">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FDF6DF] text-[#142B4A]">
                    <LogOut size={20} />
                </div>

                <h3 className="mt-4 font-semibold text-[#142B4A]">  Sign Out  </h3>
                <p className="mt-2 text-sm leading-6 text-gray-500">  Sign out of your NexaMart account securely. </p>

                <button type="button"  onClick={handleLogout}  className="mt-5 w-full rounded-lg border border-[#E2E8E1] px-4 py-3 text-sm font-medium text-[#142B4A] transition hover:border-[#F4C542] hover:bg-[#FDF6DF]" >   Logout  </button>
                </div>

            </aside>
            </div>

            {/* Continue Shopping */}
            <div className="relative z-0 mt-8 text-center">
            <Link  href="/" className="inline-flex items-center gap-2 text-sm font-medium text-[#657D6A] transition hover:text-[#142B4A]"   >
                <ArrowRight className="rotate-180" size={16} />
                Continue Shopping
            </Link>
            </div>

        </div>
        </main>
    );
    }
