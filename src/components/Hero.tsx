    "use client";

    import Image from "next/image";
    import { useEffect, useState } from "react";
    import { ChevronLeft, ChevronRight } from "lucide-react";

    const slides = [
    {
        image: "/hero/NexaMart Luxury Product Showcase.png",
        alt: "NexaMart premium product collection",
    },
    {
        image: "/hero/NexaMart Modern E-Commerce Showcase.png",
        alt: "NexaMart lifestyle products",
    },
    {
        image: "/hero/NexaMart Shop Smart Hero Mockup.png",
        alt: "NexaMart shopping collection",
    },
];

    export default function Hero() {
    const [active, setActive] = useState(0);

    const nextSlide = () => {
        setActive((current) => (current + 1) % slides.length);
    };

    const previousSlide = () => {
        setActive((current) => 
        (current - 1 + slides.length) % slides.length
        );
    };

    useEffect(() => {
        const interval = setInterval(nextSlide, 5000);
        return () => clearInterval(interval);
    }, []);

    return (
        <section className="relative w-full overflow-hidden rounded-2xl">
        <div className="relative aspect-[16/7] w-full bg-[#F7F5F0]">
            {slides.map((slide, index) => (
            <div  key={slide.image}   className={`absolute inset-0 transition-opacity duration-1000 ${   active === index ? "opacity-100" : "opacity-0"   }`} >
                <Image  src={slide.image}  alt={slide.alt} fill  priority={index === 0} sizes="100vw" className="object-cover"  />
            </div>
            ))}
        </div>

        <button onClick={previousSlide} aria-label="Previous slide"  className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 shadow-md transition hover:bg-white" >
            <ChevronLeft className="h-5 w-5 text-gray-800" />
        </button>

        <button  onClick={nextSlide}  aria-label="Next slide"   className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 shadow-md transition hover:bg-white" >
            <ChevronRight className="h-5 w-5 text-gray-800" />
        </button>

        <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
            {slides.map((slide, index) => (
            <button  key={slide.image}  onClick={() => setActive(index)}  aria-label={`Go to slide ${index + 1}`}  className={`h-2 rounded-full transition-all ${ active === index  ? "w-7 bg-[#55745D]"  : "w-2 bg-white/80"  }`} />
            ))}
        </div>
        </section>
    );
    }
