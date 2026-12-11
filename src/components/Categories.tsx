    "use client";

    import { useEffect, useState } from "react";
    import { ShoppingBasket, Tag } from "lucide-react";
    import { usePathname,  useRouter, useSearchParams, } from "next/navigation";

    export default function Categories() {
    const [categories, setCategories] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);

    const searchParams = useSearchParams();
    const router = useRouter();
    const pathName = usePathname();

    const selectedCategory = searchParams.get("category") || "all";

    useEffect(() => {
        async function fetchCategories() {
        try {
            const response = await fetch( "https://dummyjson.com/products/category-list" );

            if (!response.ok) {
            throw new Error("Failed to fetch categories");
            }

            const data: string[] = await response.json();
            setCategories(data);
        } catch (error) {
            console.error("Categories error:", error);
        } finally {
            setLoading(false);
        }
        }

        fetchCategories();
    }, []);

    const handleChange = (value: string) => {
        const params = new URLSearchParams(searchParams.toString());

        if (value === "all") {
        params.delete("category");
        } else {
        params.set("category", value);
        }

        router.push(`${pathName}?${params.toString()}`, {
        scroll: false,
        });
    };

    const formatCategory = (category: string) => category
        .split("-")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");

    const buttonClass = (active: boolean) =>
        `flex items-center justify-center gap-2 w-full min-h-[46px]
        px-2 py-3 rounded-xl border text-xs sm:text-sm font-medium
        transition-all duration-200
        ${
        active
            ? "bg-slate-900 text-white border-slate-900 shadow-md shadow-slate-900/15"
            : "bg-white text-slate-600 border-slate-200 hover:border-slate-400 hover:bg-slate-50 hover:text-slate-900"
        }`;

    return (
        <section className="w-full mb-8">
        <div className="flex items-center justify-between mb-4">
            <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900"> Shop by Category   </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">  Explore our product collections </p>
            </div>
            <Tag className="w-5 h-5 text-slate-400" />
        </div>

        {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
            {Array.from({ length: 10 }).map((_, index) => (
                <div  key={index}  className="h-12 rounded-xl bg-slate-100 animate-pulse" />
            ))}
            </div>
        ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3 p-3 sm:p-4 bg-slate-50 border border-slate-100 rounded-2xl">
            <button  type="button"  onClick={() => handleChange("all")} aria-pressed={selectedCategory === "all"}   className={buttonClass(selectedCategory === "all")} >
                <ShoppingBasket className="w-4 h-4 shrink-0" />
                <span>All Products</span>
            </button>

            {categories.map((category) => {
                const active = selectedCategory === category;

                return (
                <button  type="button"  key={category}  onClick={() => handleChange(category)}  aria-pressed={active}  className={buttonClass(active)}   title={formatCategory(category)}  >
                    <Tag className="w-4 h-4 shrink-0" />
                    <span className="truncate">  {formatCategory(category)} </span>
                </button>
                );
            })}
            </div>
        )}
        </section>
    );
    }
