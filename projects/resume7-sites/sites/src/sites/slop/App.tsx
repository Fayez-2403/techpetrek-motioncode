// The "before": one reflex AI landing page, re-skinned per niche (?site=slop&niche=portfolio). Every default on purpose:
// purple-blue gradient, centred hero, "Elevate/Unlock" copy, emoji tiles, three cards, lorem, rocket button.
import { useEffect } from 'react';
import { registerTour, markReady } from '@/lib/tour';

const COPY: Record<string, { brand: string; h: string; sub: string; cta: string; cards: [string, string][] }> = {
  portfolio: { brand: 'Kabir.dev', h: 'Passionate Developer Building the Future 👋', sub: 'I create stunning, cutting-edge digital experiences that elevate your brand to the next level.', cta: 'Hire Me 🚀', cards: [['💻', 'Web Development'], ['🎨', 'UI/UX Design'], ['⚡', 'Fast Delivery']] },
  blog: { brand: 'MyBlog', h: 'Unlock Insights That Elevate Your Journey ✨', sub: 'Discover inspiring stories, tips and ideas to help you live your best life.', cta: 'Start Reading 📖', cards: [['✈️', 'Travel'], ['🍜', 'Food'], ['💡', 'Ideas']] },
  hotel: { brand: 'LuxeStay', h: 'Experience Luxury Like Never Before 🌟', sub: 'Indulge in world-class comfort and unforgettable moments at our premium resort.', cta: 'Book Now 🏨', cards: [['🛏️', 'Premium Rooms'], ['🍽️', 'Fine Dining'], ['💆', 'Relaxing Spa']] },
  saas: { brand: 'AIFlow', h: 'Supercharge Your Workflow with AI 🚀', sub: 'Revolutionize the way you work with cutting-edge AI-powered solutions that scale.', cta: 'Get Started Free 🚀', cards: [['⚡', 'Lightning Fast'], ['🔒', 'Secure'], ['📈', 'Scalable']] },
  product: { brand: 'KeyPro', h: 'The Future of Typing is Here ⌨️', sub: 'Experience the next generation of keyboards with innovative features you will love.', cta: 'Shop Now 🛒', cards: [['⚡', 'Fast Response'], ['🌈', 'RGB Lighting'], ['🔋', 'Long Battery']] },
  travel: { brand: 'WanderLust', h: 'Unleash Your Inner Adventurer 🌍', sub: 'Explore breathtaking destinations and create memories that last a lifetime.', cta: 'Explore Now ✈️', cards: [['🏔️', 'Mountains'], ['🏍️', 'Road Trips'], ['📸', 'Memories']] },
  cafe: { brand: 'BrewBliss', h: 'Your Perfect Cup Awaits You ☕', sub: 'Discover handcrafted beverages made with love and passion for the ultimate coffee experience.', cta: 'Order Now ☕', cards: [['☕', 'Premium Coffee'], ['🍰', 'Fresh Bakes'], ['🛋️', 'Cozy Vibes']] },
  event: { brand: 'HackFest', h: 'Join the Ultimate Hackathon Experience 🔥', sub: 'Innovate, collaborate and build the future with the brightest minds in tech.', cta: 'Register Now 🎉', cards: [['💡', 'Innovate'], ['🤝', 'Collaborate'], ['🏆', 'Win Prizes']] },
};

export default function App() {
  const niche = new URLSearchParams(location.search).get('niche') || 'saas';
  const c = COPY[niche] || COPY.saas;
  useEffect(() => {
    registerTour({ duration: 4, keys: [{ t: 0, y: 0, mx: 0.62, my: 0.7 }, { t: 1.6, mx: 0.5, my: 0.56 }, { t: 4, y: 260, mx: 0.52, my: 0.6 }] });
    document.fonts.ready.then(() => markReady());
  }, []);
  return (
    <div style={{ fontFamily: 'Inter, "Segoe UI", system-ui, sans-serif' }} className="min-h-[200vh] bg-gradient-to-br from-purple-600 via-violet-600 to-blue-500 text-white">
      <nav className="flex items-center justify-between px-12 py-6">
        <div className="text-2xl font-bold">✨ {c.brand}</div>
        <div className="flex gap-8 text-sm opacity-90"><span>Home</span><span>Features</span><span>Pricing</span><span>About</span><span>Contact</span></div>
        <button className="rounded-full bg-white px-5 py-2 text-sm font-semibold text-purple-700 shadow-lg">Sign Up</button>
      </nav>
      <section className="mx-auto max-w-4xl px-8 pt-24 text-center">
        <div className="mx-auto mb-6 inline-block rounded-full bg-white/20 px-4 py-1 text-sm backdrop-blur">🚀 Powered by AI</div>
        <h1 className="text-6xl font-extrabold leading-tight">{c.h}</h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg opacity-90">{c.sub}</p>
        <div className="mt-10 flex justify-center gap-4">
          <button className="rounded-full bg-white px-8 py-4 font-semibold text-purple-700 shadow-xl transition hover:scale-105">{c.cta}</button>
          <button className="rounded-full border border-white/60 px-8 py-4 font-semibold">Learn More →</button>
        </div>
      </section>
      <section className="mx-auto mt-24 grid max-w-5xl grid-cols-3 gap-6 px-8">
        {c.cards.map(([e, t]) => (
          <div key={t} className="rounded-2xl bg-white/15 p-8 shadow-xl backdrop-blur">
            <div className="mb-4 text-4xl">{e}</div><div className="text-xl font-bold">{t}</div>
            <p className="mt-2 text-sm opacity-80">Lorem ipsum dolor sit amet, consectetur adipiscing elit sed do eiusmod tempor.</p>
          </div>
        ))}
      </section>
    </div>
  );
}
