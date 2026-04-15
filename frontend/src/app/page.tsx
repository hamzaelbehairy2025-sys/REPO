import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import CartDrawer from '@/components/cart/CartDrawer';
import HeroSection from '@/components/home/HeroSection';
import FeaturedProducts from '@/components/home/FeaturedProducts';
import CategoryGrid from '@/components/home/CategoryGrid';
import StatsSection from '@/components/home/StatsSection';
import WhyChooseUs from '@/components/home/WhyChooseUs';
import CustomServiceCTA from '@/components/home/CustomServiceCTA';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('hero');
  return {
    title: 'MinecraftMarket — Premium Server Setups',
    description: t('subtitle'),
  };
}

export default function HomePage() {
  return (
    <>
      <Navbar />
      <CartDrawer />
      <main>
        <HeroSection />
        <StatsSection />
        <CategoryGrid />
        <FeaturedProducts />
        <WhyChooseUs />
        <CustomServiceCTA />
      </main>
      <Footer />
    </>
  );
}
