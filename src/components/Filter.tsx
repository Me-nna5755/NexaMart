"use client"
import React from 'react'
import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

export default function Filter() {
        const searchParms =useSearchParams()
        const router = useRouter()
        const pathName = usePathname()

        const [search, setSearch] = useState(searchParms.get("search") || "");
        const currentSort = searchParms.get("sort") || "newest";

    const updateParams = (key: string, value: string) => {
        const params = new URLSearchParams(searchParms.toString());
        if (value) {
        params.set(key, value);
        } else {
        params.delete(key);
        }
        router.push(`${pathName}?${params.toString()}`, { scroll: false });
    };
    
        const handleSearch = (e: React.FormEvent<HTMLFormElement>) => { e.preventDefault();  updateParams("search", search.trim());};
    return (
            <div className="flex flex-col sm:flex-row gap-4 my-6">
        {/* Search */}
        <form  onSubmit={handleSearch}   className="flex flex-1 gap-2" >
            <input  type="search" placeholder="Search products..." value={search}   onChange={(e) => setSearch(e.target.value)} className="w-full border border-gray-300 rounded-md px-4 py-2 outline-none focus:border-black" />
            <button type="submit"  className="bg-black text-white px-5 py-2 rounded-md hover:bg-gray-800 transition"  > Search  </button>
        </form>

        {/* Sort By */}
        <select   value={currentSort}  onChange={(e) => updateParams("sort", e.target.value)}  className="border border-gray-300 rounded-md px-4 py-2 bg-white outline-none"  >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="asc">Price: Low to High</option>
            <option value="desc">Price: High to Low</option>
        </select>
        </div>
    )
}
