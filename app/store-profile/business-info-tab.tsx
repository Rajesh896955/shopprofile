"use client"

import React from "react"
import {
    Building2,
    MapPin,
    Tag,
    Globe,
    Phone,
    Mail,
    Store,
    Loader2,
    ArrowRight,
    X
} from "lucide-react"
import { SocialLinks, TEXTS } from "./types"

// ── Social Media Icons ──
export const InstagramIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
)

export const FacebookIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
)

export const YouTubeIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
)

export const LinkedInIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 8.76a1.64 1.64 0 1 0 0-3.28 1.64 1.64 0 0 0 0 3.28M7.86 18.5V10.13H5.06V18.5h2.8z" />
    </svg>
)

export interface BusinessInfoTabProps {
    lang: "en" | "de"
    t: (typeof TEXTS)["en"]
    businessName: string
    setBusinessName: (val: string) => void
    isStoreNameDuplicate?: boolean
    businessAddress: string
    setBusinessAddress: (val: string) => void
    postalCode: string
    setPostalCode: (val: string) => void
    city: string
    setCity: (val: string) => void
    country: string
    setCountry: (val: string) => void
    businessPhone: string
    setBusinessPhone: (val: string) => void
    businessEmail: string
    setBusinessEmail: (val: string) => void
    socialMedia: SocialLinks
    setSocialMedia: React.Dispatch<React.SetStateAction<SocialLinks>>
    activeSocialTab: string | null
    setActiveSocialTab: (tab: string | null) => void
    websiteUrl: string
    setWebsiteUrl: (val: string) => void
    isSavingProfile: boolean
    onBusinessInfoSubmit: (e: React.FormEvent) => Promise<void>
}

export const BusinessInfoTab: React.FC<BusinessInfoTabProps> = ({
    lang,
    t,
    businessName,
    setBusinessName,
    isStoreNameDuplicate = false,
    businessAddress,
    setBusinessAddress,
    postalCode,
    setPostalCode,
    city,
    setCity,
    country,
    setCountry,
    businessPhone,
    setBusinessPhone,
    businessEmail,
    setBusinessEmail,
    socialMedia,
    setSocialMedia,
    activeSocialTab,
    setActiveSocialTab,
    websiteUrl,
    setWebsiteUrl,
    isSavingProfile,
    onBusinessInfoSubmit
}) => {
    return (
        <form onSubmit={onBusinessInfoSubmit} className="bg-white border border-slate-200/90 lg:border-2 lg:border-[#155DF0] rounded-3xl p-4 sm:p-7 lg:p-8 shadow-2xs space-y-3.5 sm:space-y-5">
            {/* Business Name */}
            <div>
                <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-bold text-slate-800">
                        Business Name <span className="text-red-500">*</span>
                    </label>
                    {isStoreNameDuplicate && (
                        <span className="text-[11px] font-bold text-rose-500 animate-in fade-in">
                            Already in use
                        </span>
                    )}
                </div>
                <div className="relative">
                    <Building2 className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${isStoreNameDuplicate ? "text-rose-400" : "text-blue-500"}`} />
                    <input
                        type="text"
                        required
                        value={businessName}
                        onChange={(e) => setBusinessName(e.target.value)}
                        placeholder="e.g. Sharma Sweets & Cafe"
                        className={`w-full pl-10 pr-4 py-3 sm:py-3.5 text-xs sm:text-sm font-semibold text-slate-800 bg-[#EEF4FF] hover:bg-[#E5ECF6] focus:bg-white border rounded-2xl outline-none transition-all placeholder:text-slate-400 placeholder:font-normal ${isStoreNameDuplicate
                            ? "border-rose-400 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/10 bg-rose-50/20"
                            : "border-[#DCE6F8] focus:border-[#0052FF]"
                            }`}
                    />
                </div>
            </div>

            {/* Street & House Number */}
            <div>
                <label className="block text-xs font-bold text-slate-800 mb-1.5">
                    Street & House Number <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                    <MapPin className="w-4 h-4 text-blue-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                        type="text"
                        required
                        value={businessAddress}
                        onChange={(e) => setBusinessAddress(e.target.value)}
                        placeholder="e.g. Shop No. 12, MG Road, Near City Mall"
                        className="w-full pl-10 pr-4 py-3 sm:py-3.5 text-xs sm:text-sm font-semibold text-slate-800 bg-[#EEF4FF] hover:bg-[#E5ECF6] focus:bg-white border border-[#DCE6F8] focus:border-[#0052FF] rounded-2xl outline-none transition-all placeholder:text-slate-400 placeholder:font-normal"
                    />
                </div>
            </div>

            {/* Postal Code, City, Country (3 columns on tablet & desktop, 1 on mobile) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4">
                {/* Postal Code */}
                <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1.5">
                        Postal Code <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                        <Tag className="w-4 h-4 text-blue-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            required
                            value={postalCode}
                            onChange={(e) => setPostalCode(e.target.value)}
                            placeholder="e.g. 110001"
                            className="w-full pl-10 pr-4 py-3 sm:py-3.5 text-xs sm:text-sm font-semibold text-slate-800 bg-[#EEF4FF] hover:bg-[#E5ECF6] focus:bg-white border border-[#DCE6F8] focus:border-[#0052FF] rounded-2xl outline-none transition-all placeholder:text-slate-400 placeholder:font-normal"
                        />
                    </div>
                </div>

                {/* City */}
                <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1.5">
                        City <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                        <Store className="w-4 h-4 text-blue-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            required
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            placeholder="e.g. New Delhi"
                            className="w-full pl-10 pr-4 py-3 sm:py-3.5 text-xs sm:text-sm font-semibold text-slate-800 bg-[#EEF4FF] hover:bg-[#E5ECF6] focus:bg-white border border-[#DCE6F8] focus:border-[#0052FF] rounded-2xl outline-none transition-all placeholder:text-slate-400 placeholder:font-normal"
                        />
                    </div>
                </div>

                {/* Country */}
                <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1.5">
                        Country <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                        <Globe className="w-4 h-4 text-blue-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            required
                            value={country}
                            onChange={(e) => setCountry(e.target.value)}
                            placeholder="e.g. India"
                            className="w-full pl-10 pr-4 py-3 sm:py-3.5 text-xs sm:text-sm font-semibold text-slate-800 bg-[#EEF4FF] hover:bg-[#E5ECF6] focus:bg-white border border-[#DCE6F8] focus:border-[#0052FF] rounded-2xl outline-none transition-all placeholder:text-slate-400 placeholder:font-normal"
                        />
                    </div>
                </div>
            </div>

            {/* Business Phone Number & Business Email (2 columns on tablet & desktop, 1 on mobile) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
                {/* Business Phone Number */}
                <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1.5">
                        Business Phone Number <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                        <Phone className="w-4 h-4 text-blue-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            value={businessPhone}
                            onChange={(e) => setBusinessPhone(e.target.value)}
                            placeholder="e.g. +91 98765 43210"
                            className="w-full pl-10 pr-4 py-3 sm:py-3.5 text-xs sm:text-sm font-semibold text-slate-800 bg-[#EEF4FF] hover:bg-[#E5ECF6] focus:bg-white border border-[#DCE6F8] focus:border-[#0052FF] rounded-2xl outline-none transition-all placeholder:text-slate-400 placeholder:font-normal"
                        />
                    </div>
                </div>

                {/* Business Email */}
                <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1.5">
                        Business Email <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                        <Mail className="w-4 h-4 text-blue-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                            type="email"
                            value={businessEmail}
                            onChange={(e) => setBusinessEmail(e.target.value)}
                            placeholder="e.g. sharmasweets@gmail.com"
                            className="w-full pl-10 pr-4 py-3 sm:py-3.5 text-xs sm:text-sm font-semibold text-slate-800 bg-[#EEF4FF] hover:bg-[#E5ECF6] focus:bg-white border border-[#DCE6F8] focus:border-[#0052FF] rounded-2xl outline-none transition-all placeholder:text-slate-400 placeholder:font-normal"
                        />
                    </div>
                </div>
            </div>

            {/* Social Media (Optional) */}
            <div>
                <label className="block text-xs font-bold text-slate-800 mb-2">
                    Social Media (Optional)
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 md:flex md:flex-wrap md:items-center gap-2 sm:gap-3">
                    {/* Instagram */}
                    <button
                        type="button"
                        onClick={() => setActiveSocialTab(activeSocialTab === "instagram" ? null : "instagram")}
                        className="py-2.5 px-3.5 md:px-4 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 sm:gap-2 bg-[#EEF4FF] hover:bg-[#E0ECFC] text-slate-800 border border-transparent"
                    >
                        <InstagramIcon className="w-3.5 h-3.5 text-pink-500 shrink-0" />
                        <span>Instagram</span>
                    </button>

                    {/* Facebook */}
                    <button
                        type="button"
                        onClick={() => setActiveSocialTab(activeSocialTab === "facebook" ? null : "facebook")}
                        className="py-2.5 px-3.5 md:px-4 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 sm:gap-2 bg-[#EEF4FF] hover:bg-[#E0ECFC] text-slate-800 border border-transparent"
                    >
                        <FacebookIcon className="w-3.5 h-3.5 text-[#1877F2] shrink-0" />
                        <span>Facebook</span>
                    </button>

                    {/* YouTube */}
                    <button
                        type="button"
                        onClick={() => setActiveSocialTab(activeSocialTab === "youtube" ? null : "youtube")}
                        className="py-2.5 px-3.5 md:px-4 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 sm:gap-2 bg-[#EEF4FF] hover:bg-[#E0ECFC] text-slate-800 border border-transparent"
                    >
                        <YouTubeIcon className="w-3.5 h-3.5 text-[#FF0000] shrink-0" />
                        <span>YouTube</span>
                    </button>

                    {/* LinkedIn */}
                    <button
                        type="button"
                        onClick={() => setActiveSocialTab(activeSocialTab === "linkedin" ? null : "linkedin")}
                        className="py-2.5 px-3.5 md:px-4 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 sm:gap-2 bg-[#EEF4FF] hover:bg-[#E0ECFC] text-slate-800 border border-transparent"
                    >
                        <LinkedInIcon className="w-3.5 h-3.5 text-[#0A66C2] shrink-0" />
                        <span>LinkedIn</span>
                    </button>
                </div>

                {/* Inline input for selected social media platform */}
                {activeSocialTab && (
                    <div className="mt-3 p-3.5 rounded-2xl bg-[#F8FAFC] border border-slate-200 space-y-2 animate-in fade-in duration-200">
                        <div className="flex items-center justify-between">
                            <label className="text-xs font-bold text-slate-700 capitalize">
                                {activeSocialTab} URL:
                            </label>
                            <button
                                type="button"
                                onClick={() => setActiveSocialTab(null)}
                                className="text-[11px] font-semibold text-slate-400 hover:text-slate-700 cursor-pointer"
                            >
                                Close
                            </button>
                        </div>
                        <div className="relative">
                            <input
                                type="text"
                                value={(socialMedia as any)[activeSocialTab] || ""}
                                onChange={(e) =>
                                    setSocialMedia({
                                        ...socialMedia,
                                        [activeSocialTab]: e.target.value
                                    })
                                }
                                placeholder={`https://${activeSocialTab}.com/yourstore`}
                                className="w-full pl-3.5 pr-8 py-2.5 text-xs sm:text-sm font-semibold bg-white border border-slate-200 rounded-xl outline-none focus:border-[#0052FF]"
                            />
                            {(socialMedia as any)[activeSocialTab] && (
                                <button
                                    type="button"
                                    onClick={() =>
                                        setSocialMedia({
                                            ...socialMedia,
                                            [activeSocialTab]: ""
                                        })
                                    }
                                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-rose-500 rounded-md cursor-pointer"
                                    title="Clear URL"
                                >
                                    <X className="w-3.5 h-3.5" />
                                </button>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* Website URL */}
            <div>
                <label className="block text-xs font-bold text-slate-800 mb-1.5">
                    Website URL
                </label>
                <div className="relative">
                    <Globe className="w-4 h-4 text-blue-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                        type="url"
                        value={websiteUrl}
                        onChange={(e) => setWebsiteUrl(e.target.value)}
                        placeholder="e.g. https://www.myshop.in"
                        className="w-full pl-10 pr-4 py-3 sm:py-3.5 text-xs sm:text-sm font-semibold text-slate-800 bg-[#EEF4FF] hover:bg-[#E5ECF6] focus:bg-white border border-[#DCE6F8] focus:border-[#0052FF] rounded-2xl outline-none transition-all placeholder:text-slate-400 placeholder:font-normal"
                    />
                </div>
            </div>

            {/* Save & Continue Blue Pill Button */}
            <div className="pt-3 sm:pt-4 flex justify-end">
                <button
                    type="submit"
                    disabled={isSavingProfile}
                    className="w-full md:w-auto px-8 py-3.5 rounded-full bg-[#2563EB] hover:bg-blue-600 active:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99] disabled:opacity-50"
                >
                    {isSavingProfile ? (
                        <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>{t.saving}</span>
                        </>
                    ) : (
                        <>
                            <span>Save & Continue</span>
                            <ArrowRight className="w-4 h-4" />
                        </>
                    )}
                </button>
            </div>
        </form>
    )
}

export default BusinessInfoTab
