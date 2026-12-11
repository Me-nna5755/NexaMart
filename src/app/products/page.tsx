
    import ProductList from "@/components/ProductList";

    type Props = {
    searchParams: Promise<{
        category?: string;
        sort?: string;
        search?: string;
    }>;
    };

    export default async function ProductsPage({ searchParams, }: Props) {
    const { category, sort, search } = await searchParams;

    return (
        <div>
        <ProductList  category={category}  params="products"  sort={sort}  search={search}  />
        </div>
    );
    }
