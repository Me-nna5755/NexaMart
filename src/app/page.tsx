

import ProductList from "@/components/ProductList";
import Hero from "@/components/Hero";

type HomepageProps = {
  searchParams: Promise<{
    category?: string;
  }>;
};

const Homepage = async ({ searchParams }: HomepageProps) => {
  const { category } = await searchParams;

  return (
    <div className="w-full mb-12">
      <Hero />

      <ProductList
        category={category}
        params="Homepage"
      />
    </div>
  );
};

export default Homepage;
