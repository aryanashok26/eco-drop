import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  CalendarCheck2,
  CheckCircle2,
  Compass,
  Info,
  Leaf,
  Recycle,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import { Layout } from '../components/Layout';
import { FloatingLeaves } from '../components/FloatingLeaves';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { CategoryIllustration, HeroEcoIllustration } from '../components/CategoryIllustration';
import {
  BOOKINGS_UPDATED_EVENT,
  computeImpactStats,
  getAllBookings,
} from '../services/bookingService';
import type { EWasteCategory, ImpactStats } from '../types/booking';

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Book a Pickup',
    description: 'Submit your details and select a convenient collection slot.',
    icon: CalendarCheck2,
  },
  {
    step: '02',
    title: 'Doorstep Collection',
    description:
      'Our collection team visits your location and collects your electronic waste.',
    icon: Truck,
  },
  {
    step: '03',
    title: 'Responsible Recycling',
    description:
      'Collected items are directed towards appropriate authorised recycling and processing partners.',
    icon: Recycle,
  },
];

const CATEGORIES_INFO: {
  category: EWasteCategory;
  displayTitle: string;
  items: string;
}[] = [
  {
    category: 'Laptops & Computers',
    displayTitle: 'Laptops and Computers',
    items: 'Notebooks, desktops, CPUs, keyboards, and workstation hardware.',
  },
  {
    category: 'Mobile Phones',
    displayTitle: 'Mobile Phones',
    items: 'Old smartphones, feature phones, tablets, and handheld devices.',
  },
  {
    category: 'Printers',
    displayTitle: 'Printers',
    items: 'Inkjet, laser printers, scanners, and compact office multifunction units.',
  },
  {
    category: 'Batteries',
    displayTitle: 'Batteries',
    items: 'Laptop batteries, power banks, UPS cells, and rechargeable packs.',
  },
  {
    category: 'Cables & Chargers',
    displayTitle: 'Cables and Chargers',
    items: 'Power adapters, USB cords, HDMI cables, extension boards, and hubs.',
  },
  {
    category: 'Monitors & Electronics',
    displayTitle: 'Monitors and Electronics',
    items: 'LED/LCD displays, routers, audio gear, headphones, and small appliances.',
  },
];

const WHY_ECO_DROP = [
  {
    title: 'Convenient doorstep pickup',
    description:
      'Skip drop-off queues. Pick a time window that fits your home, office, or campus schedule.',
    icon: Truck,
  },
  {
    title: 'Simple online booking',
    description:
      'Select your e-waste categories, approximate volume, and address in under two minutes.',
    icon: Sparkles,
  },
  {
    title: 'Transparent request tracking',
    description:
      'Follow every milestone live from request submission to team dispatch and recycling.',
    icon: Compass,
  },
  {
    title: 'Responsible waste management',
    description:
      'Every collected batch is routed toward authorised e-waste processors to prevent landfill harm.',
    icon: ShieldCheck,
  },
];

export function HomePage() {
  const prefersReducedMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const heroVisualY = useTransform(scrollY, [0, 500], [0, prefersReducedMotion ? 0 : 28]);

  const [stats, setStats] = useState<ImpactStats>({
    totalBookings: 5,
    pendingRequests: 1,
    confirmedPickups: 2,
    completedCollections: 1,
    totalEWasteKg: 60,
    sampleCount: 5,
    liveCount: 0,
  });

  useEffect(() => {
    let active = true;
    const loadStats = async () => {
      const bookings = await getAllBookings();
      if (active) {
        setStats(computeImpactStats(bookings));
      }
    };
    loadStats();
    window.addEventListener(BOOKINGS_UPDATED_EVENT, loadStats);
    return () => {
      active = false;
      window.removeEventListener(BOOKINGS_UPDATED_EVENT, loadStats);
    };
  }, []);

  const scrollToHowItWorks = () => {
    const el = document.getElementById('how-it-works');
    if (el) {
      el.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    }
  };

  return (
    <Layout>
      <FloatingLeaves />

      {/* HERO SECTION */}
      <section className="relative overflow-hidden pt-10 pb-16 sm:pt-14 sm:pb-24 lg:pt-20 lg:pb-28">
        {/* Soft mint organic background accents */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -z-10 h-[520px] w-[760px] -translate-x-1/2 rounded-full bg-gradient-to-b from-[#E5F4E8] via-[#E5F4E8]/55 to-transparent blur-3xl"
        />

        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
          {/* Left Content */}
          <div className="lg:col-span-6">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="inline-flex items-center gap-2 rounded-full border border-[#208B52]/20 bg-[#E5F4E8]/80 px-3.5 py-1.5 text-xs font-semibold text-[#123D2A]"
            >
              <Leaf className="h-3.5 w-3.5 text-[#208B52]" />
              Drop Your E-Waste. Grow a Greener Tomorrow.
            </motion.div>

            <motion.h1
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08 }}
              className="mt-5 font-display text-4xl font-extrabold tracking-tight text-[#123D2A] sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08]"
            >
              Give Your E-Waste
              <span className="mt-1 block bg-gradient-to-r from-[#208B52] via-[#32A86B] to-[#123D2A] bg-clip-text text-transparent">
                A Greener Tomorrow.
              </span>
            </motion.h1>

            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.16 }}
              className="mt-5 max-w-xl text-base leading-relaxed text-[#17251D]/75 sm:text-lg"
            >
              Your old electronics deserve a better destination. Schedule a convenient
              doorstep pickup and let ECO DROP take care of responsible e-waste collection.
            </motion.p>

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.24 }}
              className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center"
            >
              <Link
                to="/book"
                className="group inline-flex items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-[#208B52] to-[#32A86B] px-7 py-4 text-base font-semibold text-white shadow-lg shadow-[#208B52]/25 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-[#208B52]/35 active:translate-y-0"
              >
                Schedule a Pickup
                <ArrowRight className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>

              <button
                type="button"
                onClick={scrollToHowItWorks}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-[#123D2A]/15 bg-white px-6 py-4 text-base font-semibold text-[#123D2A] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#208B52]/40 hover:bg-[#E5F4E8]/55 active:translate-y-0"
              >
                Explore How It Works
              </button>
            </motion.div>

            {/* Quick trust highlights */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.55, delay: 0.34 }}
              className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[#17251D]/70 sm:text-sm"
            >
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#208B52]" />
                Homes, Offices & Campuses
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#208B52]" />
                Live Request Tracking
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#208B52]" />
                Authorised Recycling
              </span>
            </motion.div>
          </div>

          {/* Right Visual */}
          <motion.div
            style={{ y: heroVisualY }}
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.14 }}
            className="lg:col-span-6"
          >
            <HeroEcoIllustration />
          </motion.div>
        </div>
      </section>

      {/* SECTION 2: HOW ECO DROP WORKS */}
      <section id="how-it-works" className="relative scroll-mt-20 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5 }}
            className="mx-auto max-w-2xl text-center"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E5F4E8] px-3.5 py-1 text-xs font-bold tracking-wider text-[#208B52] uppercase">
              Simple 3-Step Process
            </span>
            <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-[#123D2A] sm:text-4xl">
              How ECO DROP Works
            </h2>
            <p className="mt-3 text-base text-[#17251D]/70">
              From scheduling your doorstep pickup to verified recycling, every step is
              designed to be effortless and transparent.
            </p>
          </motion.div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {HOW_IT_WORKS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.step}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: idx * 0.1 }}
                  className="group relative overflow-hidden rounded-3xl border border-[#123D2A]/10 bg-white p-7 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-[#32A86B]/40 hover:shadow-xl hover:shadow-[#208B52]/10"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E5F4E8] text-[#208B52] transition-colors duration-300 group-hover:bg-[#208B52] group-hover:text-white">
                      <Icon className="h-6 w-6" />
                    </div>
                    <span className="font-display text-3xl font-extrabold text-[#123D2A]/12 transition-colors group-hover:text-[#32A86B]/30">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="mt-6 font-display text-xl font-bold text-[#123D2A]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#17251D]/72">
                    {item.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 3: ACCEPTED E-WASTE */}
      <section
        id="categories"
        className="relative scroll-mt-20 border-y border-[#123D2A]/8 bg-white/75 py-16 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end"
          >
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E5F4E8] px-3.5 py-1 text-xs font-bold tracking-wider text-[#208B52] uppercase">
                What We Collect
              </span>
              <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-[#123D2A] sm:text-4xl">
                Accepted E-Waste Categories
              </h2>
              <p className="mt-2 max-w-xl text-base text-[#17251D]/70">
                Select one or more categories when booking your pickup. Click any card to
                start a request with that item pre-selected.
              </p>
            </div>
            <Link
              to="/book"
              className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[#208B52] transition-colors hover:text-[#123D2A]"
            >
              Book pickup now
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </motion.div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {CATEGORIES_INFO.map((item, idx) => (
              <motion.div
                key={item.category}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.42, delay: idx * 0.06 }}
              >
                <Link
                  to={`/book?category=${encodeURIComponent(item.category)}`}
                  className="group flex h-full flex-col overflow-hidden rounded-3xl border border-[#123D2A]/10 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-[#32A86B]/45 hover:shadow-xl hover:shadow-[#208B52]/10"
                >
                  <div className="aspect-[3/2] w-full overflow-hidden rounded-2xl bg-[#E5F4E8]">
                    <div className="h-full w-full transition-transform duration-500 group-hover:scale-105">
                      <CategoryIllustration category={item.category} />
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-2 pt-4">
                    <div>
                      <h3 className="font-display text-lg font-bold text-[#123D2A] group-hover:text-[#208B52] transition-colors">
                        {item.displayTitle}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#17251D]/70">
                        {item.items}
                      </p>
                    </div>
                    <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#208B52]">
                      Include in pickup
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4: WHY ECO DROP? */}
      <section className="relative py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.5 }}
              className="lg:col-span-5"
            >
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E5F4E8] px-3.5 py-1 text-xs font-bold tracking-wider text-[#208B52] uppercase">
                Built For Sustainability
              </span>
              <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-[#123D2A] sm:text-4xl">
                Why Choose ECO DROP?
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#17251D]/75">
                Electronic waste is one of the fastest-growing waste streams. ECO DROP makes
                responsible disposal effortless for households, offices, and college
                campuses with end-to-end accountability.
              </p>
              <div className="mt-7">
                <Link
                  to="/track"
                  className="inline-flex items-center gap-2 rounded-2xl border border-[#123D2A]/15 bg-white px-5 py-3 text-sm font-semibold text-[#123D2A] shadow-sm transition-all hover:border-[#208B52] hover:bg-[#E5F4E8]/60"
                >
                  Track an Existing Request
                  <ArrowRight className="h-4 w-4 text-[#208B52]" />
                </Link>
              </div>
            </motion.div>

            <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
              {WHY_ECO_DROP.map((feature, idx) => {
                const Icon = feature.icon;
                return (
                  <motion.div
                    key={feature.title}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.42, delay: idx * 0.08 }}
                    className="rounded-3xl border border-[#123D2A]/10 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#32A86B]/40 hover:shadow-lg hover:shadow-[#208B52]/8"
                  >
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E5F4E8] text-[#208B52]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 font-display text-lg font-bold capitalize text-[#123D2A]">
                      {feature.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#17251D]/70">
                      {feature.description}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: IMPACT STATISTICS */}
      <section className="relative py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-[2.25rem] bg-gradient-to-br from-[#123D2A] via-[#174D35] to-[#208B52] p-8 text-white shadow-2xl shadow-[#123D2A]/20 sm:p-12">
            {/* Decorative organic circles */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full bg-[#B5E48C]/15 blur-2xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-[#32A86B]/25 blur-3xl"
            />

            <div className="relative z-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-[#B5E48C]">
                  Live Platform Impact
                </span>
                <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                  Measurable Environmental Progress
                </h2>
              </div>
              <div className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-3.5 py-2 text-xs text-[#E5F4E8]/90 backdrop-blur-sm">
                <Info className="h-4 w-4 shrink-0 text-[#B5E48C]" />
                <span>
                  Includes {stats.sampleCount} demo records &amp; {stats.liveCount} live{' '}
                  {stats.liveCount === 1 ? 'submission' : 'submissions'}
                </span>
              </div>
            </div>

            <div className="relative z-10 mt-10 grid gap-6 md:grid-cols-3">
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.45 }}
                className="rounded-3xl border border-white/15 bg-white/10 p-6 backdrop-blur-md"
              >
                <p className="text-sm font-medium text-[#E5F4E8]/80">Total Bookings</p>
                <p className="mt-2 font-display text-4xl font-extrabold text-white sm:text-5xl">
                  <AnimatedCounter value={stats.totalBookings} />
                </p>
                <p className="mt-2 text-xs text-[#B5E48C]">
                  Updates live whenever a pickup is scheduled
                </p>
              </motion.div>

              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.45, delay: 0.1 }}
                className="rounded-3xl border border-white/15 bg-white/10 p-6 backdrop-blur-md"
              >
                <p className="text-sm font-medium text-[#E5F4E8]/80">
                  Completed Collections
                </p>
                <p className="mt-2 font-display text-4xl font-extrabold text-white sm:text-5xl">
                  <AnimatedCounter value={stats.completedCollections} />
                </p>
                <p className="mt-2 text-xs text-[#B5E48C]">
                  Verified only after authorised processing completes
                </p>
              </motion.div>

              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.45, delay: 0.2 }}
                className="rounded-3xl border border-white/15 bg-white/10 p-6 backdrop-blur-md"
              >
                <p className="text-sm font-medium text-[#E5F4E8]/80">E-Waste Collected</p>
                <p className="mt-2 font-display text-4xl font-extrabold text-white sm:text-5xl">
                  <AnimatedCounter value={stats.totalEWasteKg} suffix=" kg" />
                </p>
                <p className="mt-2 text-xs text-[#B5E48C]">
                  Estimated weight across collected &amp; processed batches
                </p>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 6: FINAL CTA */}
      <section className="relative py-16 sm:py-24">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5 }}
            className="rounded-[2.25rem] border border-[#208B52]/20 bg-gradient-to-b from-white to-[#E5F4E8]/70 px-6 py-12 shadow-lg shadow-[#123D2A]/5 sm:px-12 sm:py-16"
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E5F4E8] text-[#208B52]">
              <Leaf className="h-7 w-7" />
            </div>
            <h2 className="mt-5 font-display text-3xl font-extrabold tracking-tight text-[#123D2A] sm:text-4xl">
              Your Small Drop Can Make A Big Difference.
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-base text-[#17251D]/72">
              Declutter responsibly today. Book a doorstep pickup and track your e-waste
              every step of the way.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                to="/book"
                className="group inline-flex items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-[#208B52] to-[#32A86B] px-8 py-4 text-base font-semibold text-white shadow-lg shadow-[#208B52]/25 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-[#208B52]/35"
              >
                Book Your First Pickup
                <ArrowRight className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </Layout>
  );
}
