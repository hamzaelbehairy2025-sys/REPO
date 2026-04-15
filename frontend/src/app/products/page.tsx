import type { Metadata } from 'next';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import CartDrawer from '@/components/cart/CartDrawer';
import ProductsClient from './ProductsClient';

export const metadata: Metadata = {
  title: 'Products — Browse All Server Setups',
  description: 'Browse hundreds of premium Minecraft server setups, plugins, maps, and custom services.',
};

export default function ProductsPage() {
  return (
    <>
      <Navbar />
      <CartDrawer />
      <main className="pt-16 min-h-screen">
        <ProductsClient />
      </main>
      <Footer />
    </>
  );
}
