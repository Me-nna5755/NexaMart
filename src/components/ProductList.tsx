import Categories from "./Categories";
import ProductCard from "./ProductCard";
import Link from "next/link";
import Filter from "./Filter";
import { getProducts } from "@/data/products";

    type ProductListProps = {
    category?: string;
    params: "Homepage" | "products";
    sort?: string;
    search?: string;
    };

export default async function ProductList({category,params , sort ,search}:ProductListProps) {
        const allProducts = await getProducts(category ?? "all", sort ,search);
        const products = params === "Homepage" ? allProducts.slice(0, 8) : allProducts;
    return (
        <div className="w-full">
            <Categories/>
            { params === "products" && <Filter/>}  

        <div className="flex items-center justify-between mb-5 mt-6">
            <h2 className="text-xl font-semibold"> {params === "Homepage" ? "Featured Products" : "All Products"} </h2>
            <p className="text-sm text-gray-500"> {products.length} Products Available </p>
        </div>

        {products.length === 0 ? (
            <p className="text-center py-12"> No products found. </p> ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {products.map((product) => ( <ProductCard  key={product.id}  product={product} /> ))}
            </div>
        )}

        {params === "Homepage" && (
            <Link  href="/products" className="flex justify-end mt-4 underline text-sm text-gray-500">  View all products → </Link>
            )}
            </div>
            )

            
        }

