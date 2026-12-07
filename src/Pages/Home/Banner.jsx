import React, { useEffect, useState, useCallback } from "react";
import { Link } from "react-router";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { ChevronLeft, ChevronRight, Sparkles, BookOpen, Tag, ArrowRight } from "lucide-react";
import api from "../../api/axios";

const initialBanners = [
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
  {
    id: 2,
    type: "preorder",
    theme: "editorial", // Default theme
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
                  ...dbBanner,
                  id: slide.id,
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
      <div ref={emblaRef} className="overflow-hidden">
        <div className="flex">
          {bannersList.map((banner) => (
            <div
              key={banner.id}
              className="relative min-w-full min-h-[400px] md:min-h-[450px] flex items-center overflow-hidden"
            >
              {/* SLIDE 1: Static Hero Slide */}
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

              {/* SLIDE 2: Dynamic Preorder Slide (Switches Layout based on active banner.theme) */}
              {banner.type === "preorder" && (
                <>
                  {/* 🎨 THEME 1: EDITORIAL SHOWCASE */}
                  {(banner.theme === "editorial" || !banner.theme) && (
                    <div className="relative w-full min-h-[520px] md:min-h-[600px] bg-[#030d08] py-12 md:py-16 overflow-hidden flex items-center">
                      <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[800px] h-[350px] bg-gradient-to-b from-emerald-500/20 via-amber-500/10 to-transparent blur-[120px] rounded-full pointer-events-none" />
                      <div className="relative z-10 mx-auto max-w-7xl w-full px-6">
                        <div className="flex flex-col lg:flex-row items-center justify-between gap-12 lg:gap-8">
                          <div className="w-full lg:w-7/12 space-y-6 text-left order-2 lg:order-1">
                            <div className="flex flex-wrap items-center gap-3">
                              {banner.tag && (
                                <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-md bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 font-bold text-xs">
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
                            <div className="space-y-3">
                              <h1 className="text-3xl sm:text-5xl xl:text-6xl font-black text-slate-100 leading-[1.1]">
                                {banner.title}
                              </h1>
                              {banner.author && (
                                <p className="text-base sm:text-xl font-bold text-amber-400/90 pl-3 border-l-2 border-amber-400">
                                  <span className="text-slate-400 font-normal text-sm mr-2">রচনায়:</span>
                                  {banner.author}
                                </p>
                              )}
                            </div>
                            {banner.description && (
                              <p className="text-slate-300/80 text-sm md:text-base leading-relaxed max-w-xl">
                                {banner.description}
                              </p>
                            )}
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
                            <div className="pt-4 flex items-center gap-5">
                              <Link
                                to={banner.ctaLink || "#"}
                                className="inline-flex items-center gap-3 px-8 py-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-700 text-white font-extrabold shadow-xl"
                              >
                                <span>{banner.ctaText || "প্রি-অর্ডার করুন"}</span>
                                <ArrowRight size={18} />
                              </Link>
                            </div>
                          </div>
                          <div className="w-full lg:w-5/12 flex justify-center order-1 lg:order-2">
                            <div className="relative p-6 rounded-3xl bg-slate-950/80 border border-white/10 shadow-2xl backdrop-blur-xl transform -rotate-1">
                              <img
                                src={banner.bookCover}
                                alt={banner.title}
                                className="w-full max-h-[380px] object-contain rounded-lg"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 🎨 THEME 2: FULL-BLEED FREE OFFER */}
                  {banner.theme === "fullbleed-offer" && (
                    <div className="relative w-full min-h-[540px] md:min-h-[600px] flex items-center overflow-hidden bg-[#07130e]">
                      {banner.bookCover && (
                        <img
                          src={banner.bookCover}
                          alt={banner.title}
                          className="absolute inset-0 h-full w-full object-cover object-center scale-105 opacity-40 blur-[2px] md:blur-0"
                        />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-r from-[#050d09]/95 via-[#07150f]/80 to-[#050d09]/55" />
                      <div className="relative z-10 mx-auto max-w-7xl w-full px-6 py-12">
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                          <div className="lg:col-span-7 space-y-5 text-left">
                            <div className="flex items-center gap-2.5">
                              {banner.tag && (
                                <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-3.5 py-1 text-xs font-semibold text-emerald-200">
                                  <span className="h-2 w-2 rounded-full bg-amber-300 animate-pulse" />
                                  {banner.tag}
                                </span>
                              )}
                              {banner.offerTag && (
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 border border-amber-300/40 px-3.5 py-1 text-xs font-bold text-amber-200">
                                  <Tag size={13} />
                                  {banner.offerTag}
                                </span>
                              )}
                            </div>
                            <h1 className="text-3xl sm:text-5xl font-extrabold text-white">
                              {banner.title}
                            </h1>
                            {banner.author && (
                              <p className="text-base sm:text-lg font-semibold text-amber-300 flex items-center gap-2">
                                <span className="h-[2px] w-6 bg-amber-400 inline-block rounded-full" />
                                <span>{banner.author}</span>
                              </p>
                            )}
                            {banner.description && (
                              <p className="max-w-xl text-sm sm:text-base text-slate-200/90">
                                {banner.description}
                              </p>
                            )}
                            <div className="pt-2 flex items-center gap-5">
                              <Link
                                to={banner.ctaLink || "#"}
                                className="inline-flex items-center gap-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold px-7 py-3.5 text-sm"
                              >
                                <span>{banner.ctaText || "প্রি-অর্ডার করুন"}</span>
                                <ArrowRight size={18} />
                              </Link>
                            </div>
                          </div>
                          <div className="lg:col-span-5 flex justify-center lg:justify-end">
                            <div className="w-full max-w-sm rounded-3xl border border-amber-300/25 bg-slate-950/80 p-6 backdrop-blur-xl shadow-2xl">
                              <div className="mb-4 flex items-center justify-between rounded-2xl bg-amber-400/20 border border-amber-300/30 px-4 py-2.5">
                                <span className="text-xs font-bold text-amber-200">প্রি-অর্ডার ফ্রি অফার প্যাক</span>
                                <span className="bg-amber-400 px-2 py-0.5 text-[11px] font-extrabold text-slate-950 rounded">FREE</span>
                              </div>
                              <div className="bg-slate-900/80 p-3 rounded-2xl flex justify-center">
                                <img src={banner.bookCover} alt={banner.title} className="h-56 object-contain rounded-lg" />
                              </div>
                              <div className="mt-4 space-y-2">
                                <div className="flex justify-between rounded-xl bg-white/[0.04] p-3 text-xs font-semibold text-amber-200 border border-white/10">
                                  <span>{banner.discountBadgeText || "🔥 বিশেষ মূল্যছাড়"}</span>
                                  <span className="text-emerald-300">সংরক্ষিত</span>
                                </div>
                                <div className="flex justify-between rounded-xl bg-emerald-500/10 p-3 text-xs font-semibold text-emerald-200 border border-emerald-400/25">
                                  <span>{banner.giftBadgeText || "🎁 ফ্রি গিফট বুক"}</span>
                                  <span className="text-amber-300">বিনামূল্যে</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 🎨 THEME 3: CLASSIC WARM SPLIT */}
                  {banner.theme === "classic-split" && (
                    <div className="relative w-full min-h-[520px] md:min-h-[580px] bg-gradient-to-r from-slate-950 via-[#0a1811] to-slate-950 py-12 flex items-center">
                      <div className="mx-auto max-w-7xl w-full px-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center bg-slate-900/70 border border-emerald-800/40 p-8 rounded-3xl backdrop-blur-md">
                          <div className="space-y-4">
                            <span className="px-3 py-1 rounded-md bg-amber-400/20 border border-amber-400/40 text-amber-300 font-bold text-xs inline-block">
                              {banner.tag || "প্রি-অর্ডার চলছে"}
                            </span>
                            <h1 className="text-4xl font-extrabold text-white">{banner.title}</h1>
                            <p className="text-amber-400 font-semibold">{banner.author}</p>
                            <p className="text-slate-300 text-sm leading-relaxed">{banner.description}</p>
                            <div className="pt-2">
                              <Link
                                to={banner.ctaLink || "#"}
                                className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-6 py-3 rounded-xl shadow-lg"
                              >
                                {banner.ctaText || "প্রি-অর্ডার করুন"}
                                <ArrowRight size={16} />
                              </Link>
                            </div>
                          </div>
                          <div className="flex justify-center">
                            <img src={banner.bookCover} alt={banner.title} className="h-72 object-contain rounded-xl shadow-2xl border border-white/10" />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          ))}
        </div>
      </div>

      <button
        onClick={() => emblaApi?.scrollPrev()}
        className="absolute left-4 top-1/2 -translate-y-1/2 z-20 rounded-full bg-slate-950/60 text-white p-2.5 backdrop-blur-md border border-white/10"
      >
        <ChevronLeft size={22} />
      </button>

      <button
        onClick={() => emblaApi?.scrollNext()}
        className="absolute right-4 top-1/2 -translate-y-1/2 z-20 rounded-full bg-slate-950/60 text-white p-2.5 backdrop-blur-md border border-white/10"
      >
        <ChevronRight size={22} />
      </button>

      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex gap-2">
        {bannersList.map((_, index) => (
          <button
            key={index}
            onClick={() => emblaApi?.scrollTo(index)}
            className={`h-2.5 rounded-full transition-all ${selectedIndex === index ? "w-8 bg-amber-400" : "w-2.5 bg-white/40"
              }`}
          />
        ))}
      </div>
    </section>
  );
}

export default Banner; 