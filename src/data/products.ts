

    import type { ProductType } from "@/types";

    type DummyProduct = {
    id: number;
    title: string;
    description: string;
    price: number;
    category: string;
    thumbnail: string;
    images: string[];
    };

    type DummyResponse = {
    products: DummyProduct[];
    total: number;
    };

    function getProductOptions(category: string) {
    const clothingCategories = [
        "mens-shirts",
        "tops",
        "womens-dresses",
    ];

    const shoeCategories = [
        "mens-shoes",
        "womens-shoes",
    ];

    if (shoeCategories.includes(category)) {
        return {
        sizes: ["36", "37", "38", "39", "40", "41", "42", "43", "44", "45"],
        colors: ["default"],
        };
    }

    if (clothingCategories.includes(category)) {
        return {
        sizes: ["XS", "S", "M", "L", "XL", "XXL"],
        colors: ["default"],
        };
    }

    return {
        sizes: ["One size"],
        colors: ["default"],
    };
    }

    export async function getProducts(
    category?: string,
    sort?: string,
    search?: string
    ): Promise<ProductType[]> {
    const response = await fetch(
        "https://dummyjson.com/products?limit=0",
        { next: { revalidate: 3600 } }
    );

    if (!response.ok) {
        throw new Error("Failed to fetch products");
    }

    const data: DummyResponse = await response.json();

    let items: DummyProduct[] = [...data.products];

    // Category filter
    if (category && category !== "all") {
        items = items.filter(
        (product) => product.category === category
        );
    }

    // Search by name or description
    if (search?.trim()) {
        const query = search.trim().toLowerCase();

        items = items.filter(
        (product) =>
            product.title.toLowerCase().includes(query) ||
            product.description.toLowerCase().includes(query)
        );
    }

    // Sorting
    if (sort === "asc") {
        items.sort((a, b) => a.price - b.price);
    } else if (sort === "desc" || sort === "dasc") {
        items.sort((a, b) => b.price - a.price);
    } else if (sort === "oldest") {
        items.sort((a, b) => a.id - b.id);
    } else {
        items.sort((a, b) => b.id - a.id);
    }

    return items.map((product) => {
        const options = getProductOptions(product.category);

        return {
            id: product.id,
            name: product.title,
            shortDescription: product.description,
            description: product.description,
            price: product.price,
            category: product.category,
            sizes: options.sizes,
            colors: options.colors,
            images: {
            default: product.thumbnail || product.images?.[0] || "",
    },
    };
    });
    }

    export async function getProductById(
    id: string | number
    ): Promise<ProductType | undefined> {
    const products = await getProducts();

    return products.find(
        (product) => String(product.id) === String(id)
    );
    }
