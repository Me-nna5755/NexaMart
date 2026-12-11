"use client";

    import { useState } from "react";
    import Image from "next/image";
    import Link from "next/link";
    import { useRouter } from "next/navigation";
    import { signOut } from "firebase/auth";
    import { ArrowRight, Bell, Home, LogOut, UserRound, ChevronDown, Package, Tag, Gift, PackagePlus, CheckCheck, } from "lucide-react";
    import { toast } from "react-toastify";
    import SearchBar from "./SearchBar";
    import ShoppingCarticon from "./ShoppingCarticon";
    import { useAuth } from "@/providers/AuthProvider";
    import { auth } from "@/lib/firebase";

    type Notification = {
    id: number;
    title: string;
    message: string;
    time: string;
    type: "discount" | "product" | "offer";
    read: boolean;
    };

    const initialNotifications: Notification[] = [
    {
        id: 1,
        title: "Special Discount!",
        message: "Enjoy 20% OFF on selected products. Don't miss out!",
        time: "Just now",
        type: "discount",
        read: false,
    },
    {
        id: 2,
        title: "New Arrivals!",
        message: "Discover our latest products. Fresh styles are waiting for you!",
        time: "1 hour ago",
        type: "product",
        read: false,
    },
    {
        id: 3,
        title: "Exclusive Offer",
        message: "Special deals are waiting for you at NexaMart.",
        time: "Yesterday",
        type: "offer",
        read: false,
    },
    ];

    export default function Navbar() {
    const { user, loading } = useAuth();
    const router = useRouter();

    const [profileOpen, setProfileOpen] = useState(false);
    const [notificationsOpen, setNotificationsOpen] = useState(false);
    const [notifications, setNotifications] =
        useState<Notification[]>(initialNotifications);

    const unreadCount = notifications.filter(
        (notification) => !notification.read
    ).length;

    const handleLogout = async () => {
        try {
        await signOut(auth);
        setProfileOpen(false);
        toast.success("Logged out successfully!");
        router.push("/");
        router.refresh();
        } catch (error) {
        console.error("Logout error:", error);
        toast.error("Unable to log out. Please try again.");
        }
    };

    const markAsRead = (id: number) => {
        setNotifications((prev) =>
        prev.map((notification) =>
            notification.id === id
            ? { ...notification, read: true }
            : notification
        )
        );
    };

    const markAllAsRead = () => {
        setNotifications((prev) =>
        prev.map((notification) => ({
            ...notification,
            read: true,
        }))
        );
    };

    const handleNotificationClick = (id: number) => {
        markAsRead(id);
        setNotificationsOpen(false);
        router.push("/");
    };

    const displayName =
        user?.displayName?.trim() ||
        user?.email?.split("@")[0] ||
        "My Account";

    const initial = displayName.charAt(0).toUpperCase();

    const getNotificationIcon = (type: Notification["type"]) => {
        switch (type) {
        case "discount":
            return <Tag className="h-5 w-5" />;
        case "product":
            return <PackagePlus className="h-5 w-5" />;
        case "offer":
            return <Gift className="h-5 w-5" />;
        }
    };

    const getNotificationStyle = (type: Notification["type"]) => {
        switch (type) {
        case "discount":
            return "bg-[#FFF3C4] text-[#142B4A]";
        case "product":
            return "bg-[#E8EDF5] text-[#142B4A]";
        case "offer":
            return "bg-[#FFF3C4] text-[#142B4A]";
        }
    };

    return (
        <div className="relative z-40 w-full">
        <nav className="flex w-full flex-wrap items-center justify-between gap-4 border-b border-[#E5E9EF] bg-white px-3 py-3 md:flex-nowrap md:px-6 md:py-4">

            {/* Logo */}
            <Link href="/" className="flex shrink-0 items-center gap-2">
            <Image  src="/logo.png"   alt="NexaMart"  width={50}  height={50}  className="h-8 w-8 object-contain md:h-10 md:w-10"  />
            <span className="text-lg font-bold tracking-tight text-[#142B4A]">  NexaMart  </span>
            </Link>

            {/* Search */}
            <div className="order-3 w-full min-w-0 md:order-none md:w-auto md:flex-1 md:px-8">  <SearchBar />  </div>

            {/* Navigation Actions */}
            <div className="flex shrink-0 items-center gap-3 md:gap-5">

            {/* Home */}
            <Link  href="/" aria-label="Home" className="rounded-xl p-2 text-[#142B4A] transition-colors hover:bg-[#FFF5D6] hover:text-[#B78316]"  >
                <Home className="h-5 w-5" />
            </Link>

            {/* Notifications */}
            <div className="relative">
                <button  type="button"  aria-label="Notifications" aria-expanded={notificationsOpen}
                onClick={() => {
                    setNotificationsOpen((prev) => !prev);
                    setProfileOpen(false);
                }}
                className={`relative rounded-xl p-2 transition-colors ${
                    notificationsOpen
                    ? "bg-[#FFF5D6] text-[#142B4A]"
                    : "text-[#142B4A] hover:bg-[#FFF5D6]"
                }`}  >
                <Bell className="h-5 w-5" />

                {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#F4C542] px-1 text-[10px] font-bold text-[#142B4A] ring-2 ring-white">
                    {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                )}
                </button>

                {notificationsOpen && (  <>   <button  type="button"  aria-label="Close notifications"  onClick={() => setNotificationsOpen(false)}  className="fixed inset-0 z-40 cursor-default"  />

                    <div className="absolute right-0 top-full z-50 mt-3 w-[min(350px,calc(100vw-24px))] overflow-hidden rounded-2xl border border-[#E5E9EF] bg-white shadow-[0_12px_40px_rgba(20,43,74,0.15)]">

                    {/* Header */}
                    <div className="flex items-center justify-between border-b border-[#E9EDF2] bg-[#142B4A] px-4 py-4">
                        <div>
                        <h3 className="text-base font-bold text-white">   Notifications  </h3>
                        <p className="mt-1 text-xs text-[#D6DFEB]">
                            {unreadCount > 0 ? `${unreadCount} unread notifications` : "You're all caught up!"}
                        </p>
                        </div>

                        {unreadCount > 0 && (
                        <button  type="button"  onClick={markAllAsRead}  className="flex items-center gap-1 rounded-lg bg-[#F4C542] px-2 py-2 text-xs font-bold text-[#142B4A] transition-colors hover:bg-[#FFDA68]"  >
                            <CheckCheck className="h-4 w-4" />
                            Mark all read
                        </button>
                        )}
                    </div>

                    {/* Notification List */}
                    <div className="max-h-[380px] overflow-y-auto">
                        {notifications.length > 0 ? (
                        notifications.map((notification) => (
                            <button key={notification.id} type="button"  onClick={() =>   handleNotificationClick(notification.id) }
                            className={`flex w-full gap-3 border-b border-[#EDF0F4] px-4 py-4 text-left transition-colors hover:bg-[#FFF9E8] ${
                                !notification.read  ? "bg-[#FFFCF2]"  : "bg-white"
                            }`}  >
                            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${getNotificationStyle( notification.type
                                )}`}  >
                                {getNotificationIcon(notification.type)}
                            </span>

                            <span className="min-w-0 flex-1">
                                <span className="flex items-center justify-between gap-2">
                                <span className="text-sm font-bold text-[#142B4A]">  {notification.title}  </span>

                                {!notification.read && (
                                    <span className="h-2 w-2 shrink-0 rounded-full bg-[#F4C542]" />
                                )}
                                </span>

                                <span className="mt-1 block text-xs leading-5 text-[#68778B]">  {notification.message} </span>
                                <span className="mt-2 block text-[11px] text-[#929DAD]"> {notification.time}  </span>
                            </span>
                            </button>
                        ))
                        ) : (
                        <div className="px-5 py-10 text-center">
                            <Bell className="mx-auto h-8 w-8 text-[#F4C542]" />
                            <p className="mt-3 text-sm font-semibold text-[#142B4A]"> No notifications yet </p>
                            <p className="mt-1 text-xs text-[#68778B]">  We&apos;ll let you know when something happens.  </p>
                        </div>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="border-t border-[#E9EDF2] bg-[#F7F8FA] px-4 py-3 text-center">
                        <button  type="button"
                            onClick={() => {
                            setNotificationsOpen(false);
                            router.push("/");
                        }}
                        className="text-xs font-bold text-[#142B4A] transition-colors hover:text-[#B78316]" > Explore NexaMart </button>
                    </div>
                    </div>
                </>
                )}
            </div>

            
            <ShoppingCarticon />

            {/* Profile */}
            {!loading &&
                (user ? (
                <div className="relative">
                    <button type="button"  onClick={() => {
                        setProfileOpen((prev) => !prev);
                        setNotificationsOpen(false);
                    }}
                    aria-expanded={profileOpen}
                    aria-haspopup="true"
                    aria-label="Open profile menu"
                    className={`flex items-center gap-2 rounded-full border px-2 py-1.5 transition-all duration-200 ${
                        profileOpen
                        ? "border-[#142B4A] bg-[#F2F5FA] shadow-sm"
                        : "border-[#E5E9EF] bg-white hover:border-[#F4C542] hover:bg-[#FFFCF2]"
                    }`}
                    >
                    
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#142B4A] text-sm font-semibold text-white ring-2 ring-[#F4C542]">  {initial}  </span>
                    <span className="hidden max-w-28 truncate text-sm font-semibold text-[#142B4A] sm:block">  {displayName}  </span>

                    <ChevronDown  className={`mr-1 h-4 w-4 text-[#142B4A] transition-transform duration-200 ${ profileOpen ? "rotate-180" : "" }`}   />
                    </button>

                    {/* Profile Dropdown */}
                    {profileOpen && (
                    <>
                        <button type="button"  aria-label="Close profile menu"  onClick={() => setProfileOpen(false)}  className="fixed inset-0 z-40 cursor-default"  />

                        <div className="absolute right-0 top-full z-50 mt-3 w-72 overflow-hidden rounded-2xl border border-[#E5E9EF] bg-white shadow-[0_12px_40px_rgba(20,43,74,0.15)]">

                        {/* User Information */}
                        <div className="border-b border-[#E9EDF2] bg-[#142B4A] px-5 py-5">
                            <div className="flex items-center gap-3">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#F4C542] text-lg font-semibold text-[#142B4A] ring-4 ring-[#304966]">  {initial}  </div>

                            <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-bold text-white"> {displayName}  </p>
                                <p className="mt-1 truncate text-xs text-[#D6DFEB]"> {user.email || "No email available"} </p>
                            </div>
                            </div>
                        </div>

                        {/* Menu Items */}
                        <div className="space-y-1 p-3">
                            <Link  href="/profile"   onClick={() => setProfileOpen(false)} className="group flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-[#142B4A] transition-colors hover:bg-[#FFF5D6]" >
                            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FFF3C4] text-[#142B4A]">  <UserRound className="h-[18px] w-[18px]" />  </span>
                            <span className="flex-1">My Profile</span>
                            <ArrowRight className="h-4 w-4 text-[#929DAD]" />
                            </Link>

                            <Link  href="/my-orders"  onClick={() => setProfileOpen(false)} className="group flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-[#142B4A] transition-colors hover:bg-[#EEF2F8]" >
                            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E8EDF5] text-[#142B4A]">  <Package className="h-[18px] w-[18px]" />  </span>

                            <span className="flex-1">My Orders</span>
                            <ArrowRight className="h-4 w-4 text-[#929DAD]" />
                            </Link>

                            <div className="my-2 border-t border-[#E9EDF2]" />

                            <button type="button"  onClick={handleLogout}  className="group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-[#A23F4D] transition-colors hover:bg-[#FFF0F0]" >
                            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FCE8E8] text-[#A23F4D]">
                                <LogOut className="h-[18px] w-[18px]" />
                            </span>

                            Logout
                            </button>
                        </div>
                        </div>
                    </>
                    )}
                </div>
                ) : (
                <Link   href="/login" className="flex items-center gap-2 rounded-xl bg-[#142B4A] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#203D60] hover:shadow-md" >
                    Sign In
                    <ArrowRight className="h-4 w-4 text-[#F4C542]" />
                </Link>
                ))}
            </div>
        </nav>
        </div>
    );
    }

