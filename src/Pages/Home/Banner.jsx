import React, { useEffect, useState, useCallback } from "react";
import { Link } from "react-router";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { ChevronLeft, ChevronRight, Sparkles, BookOpen, Tag, ArrowRight } from "lucide-react";
import api from "../../api/axios"; // 👈 নিশ্চিত করুন পাথ ঠিক আছে

// ─── STATIC BANNERS (Fallback Data) ──────────────────────────────────────────
const initialBanners = [
  // SLIDE 1: Static Hero Slide
  {
    id: 1,
    type: "hero",
    tag: "স্বাগতম",
    title: "দাওয়া পাবলিকেশন",
    subtitle: "সুন্দর আগামীর জন্য",
    description: "জ্ঞান চর্চা ও আত্মশুদ্ধির পথ সুগম করতে নির্ভরযোগ্য ইসলামী সাহিত্য।",
    bgImage: "/banner-1.jpg",
    ctaText: "বইসমূহ দেখুন",
    ctaLink: "/books",
  },
  // SLIDE 2: Preorder Slide (Fallback)
  {
    id: 2,
    type: "preorder",
    tag: "আমাদের প্রকাশিত নতুন বইয়ের প্রি-অর্ডার চলছে",
    offerTag: "50% ছাড় ও বই উপহার",
    title: "আত তাবসিরাহ",
    author: "ইমাম ইবনুল জাওযী রহ.",
    description: "আত্মশুদ্ধি ও হৃদয়ের অনুভূতি জাগিয়ে তোলার এক অনন্য সৃষ্টি। সীমিত সময়ের জন্য বিশেষ অফারে সংগ্রাহকদের জন্য উন্মুক্ত!",
    bookCover: "/at-tabsirah.jpeg",
    ctaText: "এখনই প্রি-অর্ডার করুন",
    ctaLink: "/books/6ab7424f5a88664d7bc823eb",
    discountBadgeText: "🔥 50% স্পেশাল ডিসকাউন্ট",
    giftBadgeText: "🎁 ফ্রি স্পেশাল গিফট বুক",
  },
];

function Banner() {
  const [bannersList, setBannersList] = useState(initialBanners);

  // ─── FETCH PREORDER BANNER FROM DB ──────────────────────────────────────────
  useEffect(() => {
    const fetchPreorderBanner = async () => {
      try {
        const { data } = await api.get("/banners/preorder");
        if (data.success && data.banner) {
          const dbBanner = data.banner;

          setBannersList((prevBanners) =>
            prevBanners.map((slide) => {
              if (slide.type === "preorder") {
                return {
                  ...slide,
                  ...dbBanner, // Database values overwrite fallback values
                  id: slide.id, // Preserve layout ID
                };
              }
              return slide;
            })
          );
        }
      } catch (error) {
        console.error("❌ Preorder Banner fetch error:", error);
      }
    };

    fetchPreorderBanner();
  }, []);

  // Autoplay Plugin Setup
  const [emblaRef, emblaApi] = useEmblaCarousel(
    { loop: true, duration: 25 },
    [Autoplay({ delay: 5000, stopOnInteraction: false, stopOnMouseEnter: false })]
  );

  const [selectedIndex, setSelectedIndex] = useState(0);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);

    return () => {
      emblaApi.off("select", onSelect);
      emblaApi.off("reInit", onSelect);
    };
  }, [emblaApi, onSelect]);

  return (
    <section className="relative overflow-hidden bg-slate-950 text-white select-none">
      {/* Carousel Viewport */}
      <div ref={emblaRef} className="overflow-hidden">
        <div className="flex">
          {bannersList.map((banner) => (
            <div
              key={banner.id}
              className="relative min-w-full min-h-[400px] md:min-h-[450px] flex items-center overflow-hidden"
            >
              {/* ─────────────────────────────────────────────────────────────
                  SLIDE 1: Full Background Image
              ───────────────────────────────────────────────────────────── */}
              {banner.type === "hero" && (
                <>
                  <img
                    src={banner.bgImage}
                    alt={banner.title}
                    className="absolute inset-0 h-full w-full object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-emerald-950/90 via-black/60 to-transparent" />

                  <div className="relative z-10 mx-auto max-w-7xl w-full px-6 py-10 md:py-16">
                    <div className="max-w-xl text-white space-y-4">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-white/20 px-4 py-1.5 text-xs md:text-sm font-medium backdrop-blur-md">
                        <Sparkles size={14} className="text-amber-300" />
                        {banner.tag}
                      </span>

                      <h1 className="text-3xl md:text-5xl font-extrabold leading-tight text-white">
                        {banner.title}
                      </h1>

                      <p className="text-xl md:text-2xl font-bold text-amber-300">
                        {banner.subtitle}
                      </p>

                      <p className="text-sm md:text-base text-gray-200 leading-relaxed">
                        {banner.description}
                      </p>

                      <div className="pt-2">
                        <Link
                          to={banner.ctaLink}
                          className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 font-semibold text-sm md:text-base transition-all shadow-lg hover:shadow-emerald-900/50"
                        >
                          <BookOpen size={18} />
                          {banner.ctaText}
                        </Link>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* ─────────────────────────────────────────────────────────────
                  SLIDE 2: Editorial Showcase (Dynamic from MongoDB)
              ───────────────────────────────────────────────────────────── */}
              {banner.type === "preorder" && (
                <div className="relative w-full min-h-[520px] md:min-h-[600px] bg-[#030d08] py-12 md:py-16 overflow-hidden flex items-center">
                  {/* Ambient Glow Arc */}
                  <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[800px] h-[350px] bg-gradient-to-b from-emerald-500/20 via-amber-500/10 to-transparent blur-[120px] rounded-full pointer-events-none" />
                  <div className="absolute right-0 bottom-0 w-96 h-96 bg-emerald-900/20 blur-[130px] rounded-full pointer-events-none" />

                  <div className="relative z-10 mx-auto max-w-7xl w-full px-6">
                    <div className="flex flex-col lg:flex-row items-center justify-between gap-12 lg:gap-8">
                      {/* ── LEFT COLUMN: Text, Meta Badges & Action ── */}
                      <div className="w-full lg:w-7/12 space-y-6 text-left order-2 lg:order-1">
                        {/* Top Status & Offer Bar */}
                        <div className="flex flex-wrap items-center gap-3">
                          {banner.tag && (
                            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-md bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 font-bold text-xs uppercase tracking-widest backdrop-blur-md">
                              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                              {banner.tag}
                            </span>
                          )}
                          {banner.offerTag && (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-amber-500/20 border border-amber-400/40 text-amber-300 font-bold text-xs">
                              <Tag size={13} />
                              {banner.offerTag}
                            </span>
                          )}
                        </div>

                        {/* Book Title & Author Header */}
                        <div className="space-y-3">
                          <h1 className="text-3xl sm:text-5xl xl:text-6xl font-black text-slate-100 leading-[1.1] tracking-tight">
                            {banner.title}
                          </h1>

                          {banner.author && (
                            <div className="inline-block relative">
                              <p className="text-base sm:text-xl font-bold text-amber-400/90 pl-3 border-l-2 border-amber-400">
                                <span className="text-slate-400 font-normal text-sm mr-2">রচনায়:</span>
                                {banner.author}
                              </p>
                            </div>
                          )}
                        </div>

                        {/* Description */}
                        {banner.description && (
                          <p className="text-slate-300/80 text-sm md:text-base leading-relaxed max-w-xl font-light">
                            {banner.description}
                          </p>
                        )}

                        {/* Dynamic Feature Highlights Grid */}
                        <div className="grid grid-cols-2 gap-3 pt-2 max-w-lg">
                          <div className="p-3 rounded-xl bg-slate-900/60 border border-emerald-800/40 backdrop-blur-sm">
                            <span className="text-amber-400 font-bold text-xs block">বিশেষ মূল্যছাড়</span>
                            <span className="text-slate-200 text-xs font-semibold">
                              {banner.discountBadgeText || "🔥 50% স্পেশাল ডিসকাউন্ট"}
                            </span>
                          </div>
                          <div className="p-3 rounded-xl bg-slate-900/60 border border-emerald-800/40 backdrop-blur-sm">
                            <span className="text-emerald-400 font-bold text-xs block">উপহার প্যাকেজ</span>
                            <span className="text-slate-200 text-xs font-semibold">
                              {banner.giftBadgeText || "🎁 ফ্রি স্পেশাল গিফট বুক"}
                            </span>
                          </div>
                        </div>

                        {/* CTA & Delivery Guarantee */}
                        <div className="pt-4 flex flex-wrap items-center gap-5">
                          <Link
                            to={banner.ctaLink || "#"}
                            className="inline-flex items-center gap-3 px-8 py-4 rounded-xl bg-gradient-to-r from-emerald-500 via-emerald-600 to-teal-700 hover:from-emerald-400 hover:to-teal-600 text-white font-extrabold text-base shadow-xl shadow-emerald-950/50 hover:shadow-emerald-500/30 transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0"
                          >
                            <span>{banner.ctaText || "প্রি-অর্ডার করুন"}</span>
                            <ArrowRight size={18} />
                          </Link>

                          <div className="text-xs text-slate-400 flex flex-col">
                            <span className="text-emerald-400 font-semibold">✓ নিরাপদ অর্ডার</span>
                            <span>সারাদেশে ক্যাশ অন ডেলিভারি</span>
                          </div>
                        </div>
                      </div>

                      {/* ── RIGHT COLUMN: Overlapping Floating Card & Book Frame ── */}
                      <div className="w-full lg:w-5/12 flex justify-center order-1 lg:order-2">
                        <div className="relative w-full max-w-xs md:max-w-sm">
                          {/* Back Layer Decorative Panel */}
                          <div className="absolute inset-0 bg-gradient-to-br from-emerald-900/40 to-slate-900/80 rounded-3xl transform rotate-3 border border-emerald-500/20 backdrop-blur-md" />

                          {/* Main Front Card Frame */}
                          <div className="relative p-6 rounded-3xl bg-slate-950/80 border border-white/10 shadow-2xl backdrop-blur-xl transform -rotate-1 transition-transform duration-500 hover:rotate-0">
                            {/* Image Spotlight Glow */}
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />

                            <img
                              src={banner.bookCover}
                              alt={banner.title}
                              className="relative z-10 w-full max-h-[360px] md:max-h-[400px] object-contain rounded-lg drop-shadow-[0_20px_25px_rgba(0,0,0,0.85)]"
                            />

                            {/* Bottom Badge Tag */}
                            <div className="relative z-10 mt-5 pt-3 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
                              <span className="font-semibold text-emerald-400">দাওয়া পাবলিকেশন</span>
                              <span>প্রি-অর্ডার এডিশন</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Manual Controls */}
      <button
        onClick={() => emblaApi?.scrollPrev()}
        className="absolute left-4 top-1/2 -translate-y-1/2 z-20 rounded-full bg-slate-950/60 hover:bg-slate-900 text-white p-2.5 backdrop-blur-md border border-white/10 transition"
        aria-label="Previous Slide"
      >
        <ChevronLeft size={22} />
      </button>

      <button
        onClick={() => emblaApi?.scrollNext()}
        className="absolute right-4 top-1/2 -translate-y-1/2 z-20 rounded-full bg-slate-950/60 hover:bg-slate-900 text-white p-2.5 backdrop-blur-md border border-white/10 transition"
        aria-label="Next Slide"
      >
        <ChevronRight size={22} />
      </button>

      {/* Dots */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex gap-2">
        {bannersList.map((_, index) => (
          <button
            key={index}
            onClick={() => emblaApi?.scrollTo(index)}
            className={`h-2.5 rounded-full transition-all ${selectedIndex === index
                ? "w-8 bg-amber-400"
                : "w-2.5 bg-white/40 hover:bg-white/70"
              }`}
          />
        ))}
      </div>
    </section>
  );
}

export default Banner;