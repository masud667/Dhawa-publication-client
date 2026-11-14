import React, { useState, useEffect } from "react";
import api from "../../api/axios"; // 👈 আপনার প্রজেক্টের সেন্ট্রালাইজড এক্সিওস ইনস্ট্যান্স ইমপোর্ট করা হলো

const AdminBannerManager = () => {
    const [formData, setFormData] = useState({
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

    // ডাটাবেস থেকে বর্তমান প্রি-অর্ডার ব্যানার ডাটা ফেচ করা
    useEffect(() => {
        const fetchBanner = async () => {
            try {
                // যেহেতু api.js-এ baseURL কনফিগার করা আছে, তাই শুধু /banners/preorder দিলেই হবে
                const { data } = await api.get("/banners/preorder");
                if (data.success && data.banner) {
                    setFormData(data.banner);
                }
            } catch (error) {
                console.error("❌ Failed to fetch banner data:", error);
            } finally {
                setFetching(false);
            }
        };
        fetchBanner();
    }, []);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    // ইমেজ আপলোড হ্যান্ডলার (Base64 conversion)
    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData({ ...formData, bookCover: reader.result });
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage({ type: "", text: "" });

        try {
            const { data } = await api.put("/banners/preorder", formData);
            if (data.success) {
                setMessage({ type: "success", text: "✅ প্রি-অর্ডার ব্যানার সফলভাবে আপডেট হয়েছে!" });
            }
        } catch (error) {
            console.error("❌ Banner update error:", error);
            setMessage({ type: "error", text: "❌ ব্যানার আপডেট করতে সমস্যা হয়েছে।" });
        } finally {
            setLoading(false);
        }
    };

    if (fetching) {
        return <div className="p-8 text-center text-slate-400 font-bengali">লোড হচ্ছে...</div>;
    }

    return (
        <div className="max-w-4xl mx-auto bg-slate-900 border border-slate-800 p-6 md:p-8 rounded-2xl text-slate-100 font-bengali shadow-xl my-8">
            <h2 className="text-xl md:text-2xl font-bold text-amber-400 mb-6 border-b border-slate-800 pb-3">
                প্রি-অর্ডার ব্যানার ফুল ম্যানেজমেন্ট (Admin Panel)
            </h2>

            {message.text && (
                <div
                    className={`p-4 rounded-xl mb-6 text-sm font-semibold border ${message.type === "success"
                            ? "bg-emerald-950/80 border-emerald-500 text-emerald-300"
                            : "bg-red-950/80 border-red-500 text-red-300"
                        }`}
                >
                    {message.text}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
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

                {/* Book Cover Image Upload & URL Section */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center bg-slate-950 p-4 rounded-xl border border-slate-800">
                    <div>
                        <label className="block text-xs font-semibold text-slate-400 mb-1">বইয়ের কাভার ছবি আপলোড করুন (File Upload)</label>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageUpload}
                            className="w-full text-xs text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-emerald-600 file:text-white hover:file:bg-emerald-500 cursor-pointer"
                        />
                    </div>
                    <div>
                        অথবা ছবির সরাসরি URL দিন:
                        <input
                            type="url"
                            name="bookCover"
                            value={formData.bookCover || ""}
                            onChange={handleChange}
                            placeholder="https://example.com/cover.jpg"
                            className="w-full mt-1 bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-xs focus:border-emerald-500 outline-none"
                        />
                    </div>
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
                    disabled={loading}
                    className="w-full mt-4 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-bold py-3.5 rounded-xl shadow-lg transition-all"
                >
                    {loading ? "আপডেট হচ্ছে..." : "ব্যানার ডাটা সেভ করুন"}
                </button>
            </form>
        </div>
    );
};

export default AdminBannerManager;