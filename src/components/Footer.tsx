
import Image from 'next/image'
import Link from 'next/link'
import React from 'react'


export default function Footer() {
    return (
    <footer className='mt-16 flex flex-col items-center gap-8 md:flex-row md:items-start md:justify-between md:gap-0 bg-gray-800 p-8 rounded-lg '>

        
        <div className='flex flex-col gap-4 items-center md:items-start'>
            <Link href='/' className='flex items-center' >
                <Image src='/logo.png' alt='websitelogo' width={50}  height={50}  className='w-6 h-6 md:w-9 md:h-9'/>
                <p className='md:block text-md font-medium tracking-wider text-white'> NexaMart </p>
            </Link>
            <p className='text-sm text-gray-400'> © 2026 E-commerce-Trending  </p>
            <p className='text-sm text-gray-400'> All rights reserved </p>
        </div>

        <div className='flex flex-col gap-4 text-sm text-gray-400 items-center md:items-start'>
            <p className='text-sm text-amber-50'>Links</p>
            <Link className='hover:text-white transition-colors duration-200'  href='/'>Homepage</Link>
            <Link className='hover:text-white transition-colors duration-200' href='/'>Contact </Link>
            <Link className='hover:text-white transition-colors duration-200' href='/'>Terms of Service</Link>
            <Link className='hover:text-white transition-colors duration-200' href='/'>Privacy Policy</Link>
        </div>

        <div className='flex flex-col gap-4 text-sm text-gray-400 items-center md:items-start'>
            <p className='text-amber-50 font-semibold'>Shop</p>
                <Link className='hover:text-white transition-colors duration-200'  href='/products'>All Products</Link>
                <Link className='hover:text-white transition-colors duration-200' href='/categories'>Categories</Link>
                <Link className='hover:text-white transition-colors duration-200' href='/new-arrivals'>New Arrivals</Link>
                <Link className='hover:text-white transition-colors duration-200' href='/cart'>Shopping Cart</Link>
        </div>

        <div className='flex flex-col gap-4 text-sm text-gray-400 items-center md:items-start'>
            <p className='text-amber-50 font-semibold'>Support</p>
                <Link className='hover:text-white transition-colors duration-200' href='/help'>Help Center</Link>
                <Link className='hover:text-white transition-colors duration-200' href='/faq'>FAQs</Link>
                <Link className='hover:text-white transition-colors duration-200' href='/shipping'>Shipping Information</Link>
                <Link className='hover:text-white transition-colors duration-200' href='/returns'>Returns & Refunds</Link>
        </div>

    </footer>

    )
}
