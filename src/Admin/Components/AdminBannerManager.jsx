import React, { useState, useEffect } from "react";
import api from "../../api/axios";

const CLOUDINARY_CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const CLOUDINARY_UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

// 🎨 ডিফাইন করা ব্যানার ডিজাইন থিমসমূহ (অ্যাডমিন সহজেই এখান থেকে সুইচ বা নতুন ডিজাইন যুক্ত করতে পারবেন)
const BANNER_THEMES = [
    {
        id: "editorial",
        name: "১. এডিটোরিয়াল ডার্ক এমারেল্ড (Editorial Dark)",
        desc: "ডার্ক ব্যাকগ্রাউন্ড, ৩D ভাসমান বই কাভার এবং ২ কলাম ফিচার গ্রিড।",
        previewBg: "bg-emerald-950 border-emerald-700",
    },
    {
        id: "fullbleed-offer",
        name: "২. ফুল-উইডথ ফ্রি অফার প্যাক (Full-Bleed Free Offer)",
        desc: "ফুল উইডথ কাভার ব্যাকগ্রাউন্ড উইথ গ্লাস-মরফিজম ফ্রি অফার ব্যাজ কার্ড।",
        previewBg: "bg-amber-950 border-amber-700",
    },
    {
        id: "classic-split",
        name: "৩. ওয়ার্ম ক্লাসিক স্প্লিট (Classic Warm Split)",
        desc: "ক্লিন মিনিমালিস্ট গোল্ডেন অ্যাকসেন্ট ও সরাসরি অফার ট্যাগ হাইলাইটার।",
        previewBg: "bg-slate-950 border-slate-700",
    },
];

const AdminBannerManager = () => {
    const [formData, setFormData] = useState({
        theme: "editorial",
        tag: "",
        offerTag: "",
        title: "",
        author: "",
        description: "",
        bookCover: "",
        ctaText: "",
        ctaLink: "",
        discountBadgeText: "",
        giftBadgeText: "",
    });

    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);
    const [message, setMessage] = useState({ type: "", text: "" });
    const [imageType, setImageType] = useState("upload");
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState("");
    const [uploadingImage, setUploadingImage] = useState(false);

    useEffect(() => {
        const fetchBanner = async () => {
            try {
                const { data } = await api.get("/banners/preorder");
                if (data.success && data.banner) {
                    setFormData((prev) => ({
                        ...prev,
                        ...data.banner,
                    }));
                }
            } catch (error) {
                console.error("❌ Failed to fetch banner data:", error);
            } finally {
                setFetching(false);
            }
        };
        fetchBanner();
    }, []);

    // ⚡ থিম সুইচ / টগল হ্যান্ডলার (সরাসরি একটিভ থিম হিসেবে সেট করবে)
    const handleThemeToggle = async (themeId) => {
        const updatedFormData = { ...formData, theme: themeId };
        setFormData(updatedFormData);

        try {
            const { data } = await api.put("/banners/preorder", updatedFormData);
            if (data.success) {
                setMessage({
                    type: "success",
                    text: `✅ ব্যানার থিম সফলভাবে পরিবর্তন হয়েছে! ফ্রন্টএন্ডে এখন '${themeId}' ডিজাইন লাইভ।`,
                });
            }
        } catch (error) {
            console.error("❌ Failed to change theme:", error);
            setMessage({ type: "error", text: "❌ থিম পরিবর্তন করতে সমস্যা হয়েছে।" });
        }
    };

    const handleChange = (e) => {
        setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleImageChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!file.type.startsWith("image/")) {
            setMessage({ type: "error", text: "❌ অনুগ্রহ করে একটি সঠিক ছবি নির্বাচন করুন।" });
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setMessage({ type: "error", text: "❌ ছবির সাইজ ৫MB-এর কম হতে হবে।" });
            return;
        }

        setMessage({ type: "", text: "" });
        setImageFile(file);
        setImagePreview(URL.createObjectURL(file));
    };

    const uploadToCloudinary = async (file) => {
        if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_UPLOAD_PRESET) {
            throw new Error("Cloudinary variables are missing");
        }

        const cloudData = new FormData();
        cloudData.append("file", file);
        cloudData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);

        const res = await fetch(
            `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
            {
                method: "POST",
                body: cloudData,
            }
        );

        const data = await res.json();
        if (!res.ok || !data.secure_url) {
            throw new Error(data.error?.message || "Cloudinary upload failed");
        }
        return data.secure_url;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage({ type: "", text: "" });

        try {
            let finalBookCover = formData.bookCover;

            if (imageType === "upload" && imageFile) {
                setUploadingImage(true);
                finalBookCover = await uploadToCloudinary(imageFile);
                setUploadingImage(false);
            }

            const payload = {
                ...formData,
                bookCover: finalBookCover,
            };

            const { data } = await api.put("/banners/preorder", payload);
            if (data.success) {
                const savedBanner = data.banner || payload;
                setFormData((prev) => ({
                    ...prev,
                    ...savedBanner,
                    bookCover: finalBookCover,
                }));
                setImageFile(null);
                setImagePreview("");
                setMessage({ type: "success", text: "✅ প্রি-অর্ডার ব্যানারের তথ্য সফলভাবে আপডেট হয়েছে!" });
            }
        } catch (error) {
            console.error("❌ Banner update error:", error);
            setMessage({ type: "error", text: "❌ ব্যানার ডাটা সেভ করতে সমস্যা হয়েছে।" });
        } finally {
            setUploadingImage(false);
            setLoading(false);
        }
    };

    if (fetching) {
        return <div className="p-8 text-center text-slate-400 font-bengali">লোড হচ্ছে...</div>;
    }

    return (
        <div className="max-w-5xl mx-auto bg-slate-900 border border-slate-800 p-6 md:p-8 rounded-2xl text-slate-100 font-bengali shadow-xl my-8 space-y-8">
            <div>
                <h2 className="text-xl md:text-2xl font-bold text-amber-400 border-b border-slate-800 pb-3">
                    প্রি-অর্ডার ব্যানার ফুল ম্যানেজমেন্ট (Admin Panel)
                </h2>
                <p className="text-xs text-slate-400 mt-1.5">
                    ফ্রন্টএন্ডের জন্য একটি একটিভ ডিজাইন থিম সিলেক্ট করুন এবং ব্যানারের টেক্সট/ছবি কাস্টমাইজ করুন।
                </p>
            </div>

            {message.text && (
                <div
                    className={`p-4 rounded-xl text-sm font-semibold border ${message.type === "success"
                            ? "bg-emerald-950/80 border-emerald-500 text-emerald-300"
                            : "bg-red-950/80 border-red-500 text-red-300"
                        }`}
                >
                    {message.text}
                </div>
            )}

            {/* 🎛️ 1. SELECT ACTIVE BANNER DESIGN THEME (TOGGLE SECTION) */}
            <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
                        🎯 ফ্রন্টএন্ড লাইভ ডিজাইন থিম টগল (Active Theme)
                    </h3>
                    <span className="text-xs text-emerald-400 bg-emerald-950 px-3 py-1 rounded-full border border-emerald-800 font-semibold">
                        বর্তমান একটিভ: {formData.theme || "editorial"}
                    </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {BANNER_THEMES.map((themeItem) => {
                        const isActive = (formData.theme || "editorial") === themeItem.id;
                        return (
                            <div
                                key={themeItem.id}
                                className={`p-4 rounded-xl border flex flex-col justify-between transition-all ${isActive
                                        ? "border-emerald-500 bg-emerald-950/40 ring-1 ring-emerald-500/50"
                                        : "border-slate-800 bg-slate-900/60 hover:border-slate-700"
                                    }`}
                            >
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <h4 className="text-xs font-bold text-amber-300">
                                            {themeItem.name}
                                        </h4>
                                        {isActive && (
                                            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
                                        )}
                                    </div>
                                    <p className="text-[11px] text-slate-400 leading-relaxed">
                                        {themeItem.desc}
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => handleThemeToggle(themeItem.id)}
                                    className={`mt-4 w-full py-2 px-3 rounded-lg text-xs font-bold transition-all ${isActive
                                            ? "bg-emerald-600 text-white cursor-default"
                                            : "bg-slate-800 hover:bg-slate-700 text-slate-200"
                                        }`}
                                >
                                    {isActive ? "✓ বর্তমানে একটিভ আছে" : "একটিভ করুন (Set Active)"}
                                </button>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* 📝 2. CONTENT EDIT FORM */}
            <form onSubmit={handleSubmit} className="space-y-5 border-t border-slate-800 pt-6">
                <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider">
                    ✏️ ব্যানার কন্টেন্ট ও ইমেজ সেটআপ
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-semibold text-slate-400 mb-1">স্ট্যাটাস ট্যাগ (Top Tag)</label>
                        <input
                            type="text"
                            name="tag"
                            value={formData.tag || ""}
                            onChange={handleChange}
                            placeholder="যেমন: নতুন প্রি-অর্ডার চলছে"
                            className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-sm focus:border-emerald-500 outline-none"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-400 mb-1">অফার ট্যাগ (Offer Badge Tag)</label>
                        <input
                            type="text"
                            name="offerTag"
                            value={formData.offerTag || ""}
                            onChange={handleChange}
                            placeholder="যেমন: ৫৫% ছাড়"
                            className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-sm focus:border-emerald-500 outline-none"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-semibold text-slate-400 mb-1">বইয়ের নাম (Title)</label>
                        <input
                            type="text"
                            name="title"
                            value={formData.title || ""}
                            onChange={handleChange}
                            required
                            className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-sm focus:border-emerald-500 outline-none"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-400 mb-1">লেখকের নাম (Author)</label>
                        <input
                            type="text"
                            name="author"
                            value={formData.author || ""}
                            onChange={handleChange}
                            className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-sm focus:border-emerald-500 outline-none"
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">বইয়ের বিবরণ (Description)</label>
                    <textarea
                        name="description"
                        rows="3"
                        value={formData.description || ""}
                        onChange={handleChange}
                        className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-sm focus:border-emerald-500 outline-none resize-none"
                    />
                </div>

                {/* Cover Image Upload Section */}
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-4">
                    <label className="block text-xs font-semibold text-slate-400">
                        ব্যানার বইয়ের কাভার ছবি (Book Cover) *
                    </label>

                    <div className="flex gap-2">
                        <button
                            type="button"
                            onClick={() => {
                                setImageType("upload");
                                setImageFile(null);
                                setImagePreview("");
                            }}
                            className={`px-4 py-2 rounded-lg text-xs font-semibold transition ${imageType === "upload"
                                    ? "bg-emerald-600 text-white"
                                    : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                                }`}
                        >
                            Upload Image
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setImageType("url");
                                setImageFile(null);
                                setImagePreview("");
                            }}
                            className={`px-4 py-2 rounded-lg text-xs font-semibold transition ${imageType === "url"
                                    ? "bg-emerald-600 text-white"
                                    : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                                }`}
                        >
                            Image URL
                        </button>
                    </div>

                    {imageType === "upload" && (
                        <div>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleImageChange}
                                className="w-full text-xs text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-emerald-600 file:text-white hover:file:bg-emerald-500 cursor-pointer"
                            />
                            <p className="mt-1.5 text-xs text-slate-400">
                                JPG, PNG, WEBP — সর্বোচ্চ 5MB
                            </p>
                            {uploadingImage && (
                                <p className="mt-1.5 text-xs text-amber-400 animate-pulse">
                                    ⏳ ছবি আপলোড হচ্ছে...
                                </p>
                            )}
                        </div>
                    )}

                    {imageType === "url" && (
                        <input
                            type="url"
                            name="bookCover"
                            value={formData.bookCover || ""}
                            onChange={(e) => {
                                handleChange(e);
                                setImagePreview(e.target.value);
                            }}
                            placeholder="https://example.com/book-cover.jpg"
                            className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-100 focus:border-emerald-500 outline-none"
                        />
                    )}

                    {(imagePreview || formData.bookCover) && (
                        <div className="pt-2">
                            <p className="text-xs font-semibold text-slate-400 mb-2">Image Preview</p>
                            <img
                                src={imagePreview || formData.bookCover}
                                alt="Banner cover preview"
                                className="w-32 h-44 object-cover rounded-lg border border-slate-700 shadow-sm"
                            />
                        </div>
                    )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-semibold text-slate-400 mb-1">১ম হাইলাইট ব্যাজ টেক্সট</label>
                        <input
                            type="text"
                            name="discountBadgeText"
                            value={formData.discountBadgeText || ""}
                            onChange={handleChange}
                            className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-sm focus:border-emerald-500 outline-none"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-400 mb-1">২য় হাইলাইট ব্যাজ টেক্সট</label>
                        <input
                            type="text"
                            name="giftBadgeText"
                            value={formData.giftBadgeText || ""}
                            onChange={handleChange}
                            className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-sm focus:border-emerald-500 outline-none"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-semibold text-slate-400 mb-1">বাটনের লেখা (CTA Text)</label>
                        <input
                            type="text"
                            name="ctaText"
                            value={formData.ctaText || ""}
                            onChange={handleChange}
                            className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-sm focus:border-emerald-500 outline-none"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-400 mb-1">বাটনের লিংক (CTA Link)</label>
                        <input
                            type="text"
                            name="ctaLink"
                            value={formData.ctaLink || ""}
                            onChange={handleChange}
                            className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-sm focus:border-emerald-500 outline-none"
                        />
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={loading || uploadingImage}
                    className="w-full mt-4 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 disabled:opacity-60 text-white font-bold py-3.5 rounded-xl shadow-lg transition-all"
                >
                    {uploadingImage
                        ? "ছবি আপলোড হচ্ছে..."
                        : loading
                            ? "আপডেট হচ্ছে..."
                            : "ব্যানার কন্টেন্ট সেভ করুন"}
                </button>
            </form>
        </div>
    );
};

export default AdminBannerManager;