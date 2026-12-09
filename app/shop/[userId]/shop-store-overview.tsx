"use client"

import React from "react"
import Link from "next/link"
import {
    Store,
    MapPin,
    Phone,
    Globe,
    Clock,
    ShoppingBag,
    ChevronRight,
    ChevronLeft,
    ChevronDown,
    Share2,
    ShoppingCart,
    Navigation,
    Check
} from "lucide-react"
import { InstagramIcon, FacebookIcon, YouTubeIcon, LinkedInIcon } from "@/app/store-profile/contact_info"
import { ShopData } from "./shop-data"

interface ShopStoreOverviewProps {
    data: ShopData
}

export function ShopStoreOverview({ data }: ShopStoreOverviewProps) {
    const {
        lang,
        setLang,
        shopProfile,
        products,
        isProductsLoading,
        setSearchQuery,
        setSelectedCategory,
        setSelectedSubCategory,
        setShowCategorySearch,
        showHoursDropdown,
        setShowHoursDropdown,
        setShowCartModal,
        showLangDropdown,
        setShowLangDropdown,
        activeShopImgIdx,
        setActiveShopImgIdx,
        setSelectedShopImageModal,
        t,
        totalCartCount,
        categoryMetadata,
        businessName,
        businessAddress,
        city,
        postalCode,
        businessPhone,
        websiteUrl,
        openingHoursList,
        shopImages,
        fullAddress,
        mapUrl,
        instagram,
        todayStatus,
        handleShare,
        phoneHref,
        websiteHref,
        instagramHref,
        facebookHref,
        youtubeHref,
        linkedinHref
    } = data

    return (
        <div className="pb-2">
            {/* ── 1. HERO STORE IMAGE BANNER WITH STORE NAME DIRECTLY ON BACKGROUND ── */}
            <div className="w-full max-w-5xl mx-auto md:px-6 md:pt-4">
                <div className="relative w-full aspect-[16/9] md:aspect-auto md:h-[460px] lg:h-[520px] bg-slate-950 overflow-hidden md:rounded-3xl shadow-sm md:border md:border-slate-200/50 flex items-center justify-center">
                    {shopImages && shopImages.length > 0 ? (
                        (() => {
                            const validIdx = activeShopImgIdx >= 0 && activeShopImgIdx < shopImages.length ? activeShopImgIdx : 0
                            const currentHeroImg = shopImages[validIdx] || ""
                            return (
                                <>
                                    {/* Blurred Ambient Backdrop for seamless edge filling */}
                                    <img
                                        src={currentHeroImg}
                                        alt=""
                                        aria-hidden="true"
                                        loading="eager"
                                        decoding="async"
                                        className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-40 pointer-events-none"
                                    />

                                    {/* Main Store Image: Fits cleanly without cropping */}
                                    <img
                                        src={currentHeroImg}
                                        alt={businessName}
                                        loading="eager"
                                        decoding="async"
                                        className="relative z-0 w-full h-full object-cover object-center transition-transform duration-500 cursor-pointer"
                                        onClick={() => {
                                            if (currentHeroImg) {
                                                setSelectedShopImageModal(currentHeroImg)
                                            }
                                        }}
                                    />
                                </>
                            )
                        })()
                    ) : (
                        /* Clean branded banner when no custom image is uploaded — NO DEMO IMAGE */
                        <div className="absolute inset-0 bg-gradient-to-br from-[#0A2540] via-[#0F3254] to-[#0052FF] flex flex-col items-center justify-center p-6 text-center select-none overflow-hidden">
                            <div className="absolute top-0 right-1/4 w-80 h-80 bg-blue-400/15 rounded-full blur-3xl pointer-events-none" />
                            <div className="absolute bottom-0 left-1/3 w-64 h-64 bg-indigo-500/15 rounded-full blur-2xl pointer-events-none" />

                            <div className="relative z-10 w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 p-2 shadow-xl flex items-center justify-center mb-2.5">
                                {shopProfile?.logo ? (
                                    <img src={shopProfile.logo} alt={businessName} className="w-full h-full object-cover rounded-xl" />
                                ) : (
                                    <Store className="w-8 h-8 sm:w-10 sm:h-10 text-white stroke-[2]" />
                                )}
                            </div>
                            <h2 className="relative z-10 text-lg sm:text-2xl font-black text-white tracking-tight drop-shadow-sm max-w-md truncate">
                                {businessName}
                            </h2>
                        </div>
                    )}

                    {/* Subtle Gradient Overlay for Badge Legibility */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/25 pointer-events-none z-1" />

                    {/* Top Floating Nav - Right: Cart Button (Only on sm: and up; on mobile it is next to Business Name) */}
                    <div className="hidden sm:block absolute sm:top-4 sm:right-4 z-20">
                        <button
                            type="button"
                            onClick={() => setShowCartModal(true)}
                            className="relative sm:w-11 sm:h-11 rounded-full bg-black/55 hover:bg-black/70 active:bg-black/80 backdrop-blur-md border border-white/20 text-white flex items-center justify-center transition-all cursor-pointer select-none shadow-lg active:scale-95 group"
                            title={t.cartTitle}
                        >
                            <ShoppingCart className="w-4 h-4 sm:w-5 sm:h-5 text-white group-hover:scale-110 transition-transform" />
                            {totalCartCount > 0 && (
                                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[8.5px] sm:text-[10px] font-black w-3.5 h-3.5 sm:w-4.5 sm:h-4.5 rounded-full flex items-center justify-center shadow-md animate-in zoom-in-50">
                                    {totalCartCount}
                                </span>
                            )}
                        </button>
                    </div>

                    {/* Bottom Floating Badge: Verified Store (Green Capsule Matching Reference UI) */}
                    <div className="absolute bottom-2.5 right-2.5 sm:bottom-4 sm:right-4 z-10">
                        <div className="inline-flex items-center gap-1 sm:gap-1.5 px-2 py-0.5 sm:px-3.5 sm:py-1.5 rounded-full bg-[#00A86B] text-white shadow-lg border border-white/20 select-none">
                            <div className="w-3 h-3 sm:w-5 sm:h-5 rounded-full bg-white flex items-center justify-center shrink-0 shadow-2xs">
                                <Check className="w-2 h-2 sm:w-3.5 sm:h-3.5 text-[#00A86B] stroke-[3.5]" />
                            </div>
                            <span className="text-[9px] sm:text-sm font-bold tracking-wider text-white leading-none">
                                {t.verifiedStore?.trim() || "Verified"}
                            </span>
                        </div>
                    </div>

                    {/* Next/Prev Navigation on Image (if multiple photos) */}
                    {shopImages.length > 1 && (
                        <>
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation()
                                    setActiveShopImgIdx((prev) => (prev === 0 ? shopImages.length - 1 : prev - 1))
                                }}
                                className="absolute left-3 md:left-4 top-1/2 -translate-y-1/2 z-10 w-7.5 h-7.5 sm:w-8 sm:h-8 md:w-10 md:h-10 rounded-full bg-black/40 hover:bg-black/70 backdrop-blur-md text-white flex items-center justify-center transition-all cursor-pointer shadow-md"
                            >
                                <ChevronLeft className="w-3.5 h-3.5 md:w-5 md:h-5" />
                            </button>
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation()
                                    setActiveShopImgIdx((prev) => (prev === shopImages.length - 1 ? 0 : prev + 1))
                                }}
                                className="absolute right-3 md:right-4 top-1/2 -translate-y-1/2 z-10 w-7.5 h-7.5 sm:w-8 sm:h-8 md:w-10 md:h-10 rounded-full bg-black/40 hover:bg-black/70 backdrop-blur-md text-white flex items-center justify-center transition-all cursor-pointer shadow-md"
                            >
                                <ChevronRight className="w-3.5 h-3.5 md:w-5 md:h-5" />
                            </button>
                        </>
                    )}
                </div>
            </div>

            {/* ── 2. STORE ACTIONS & 3-COLUMN INFO CARD (Location | Hours | Phone) ── */}
            <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-3 sm:pt-4 space-y-2 sm:space-y-3">
                {/* Store Business Name & Store Profile Icon directly below hero image */}
                <div className="flex items-start justify-between gap-3 pt-0.5 pb-0 px-0.5">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="hidden sm:flex sm:w-13 sm:h-13 md:w-14 md:h-14 rounded-2xl border-2 border-white bg-gradient-to-br from-[#0052FF] to-[#1E62F5] shadow-xs overflow-hidden items-center justify-center shrink-0">
                            {shopProfile?.logo ? (
                                <img
                                    src={shopProfile.logo}
                                    alt={businessName}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <Store className="w-5.5 h-5.5 sm:w-6.5 sm:h-6.5 text-white stroke-[2.2]" />
                            )}
                        </div>
                        <div className="min-w-0 flex-1">
                            <h1 className="text-[15px] sm:text-2xl md:text-3xl font-extrabold text-[#0A2540] tracking-tight leading-tight truncate">
                                {businessName}
                            </h1>
                            {shopProfile?.businessAddress && (
                                <p className="text-[10.5px] sm:text-xs text-slate-500 font-medium truncate mt-0.5">
                                    {[shopProfile.businessAddress, shopProfile.city].filter(Boolean).join(", ")}
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Mobile Only: Cart Button moved slightly toward top-right corner with matching UI styling */}
                    <div className="sm:hidden shrink-0 self-start -mt-1 -mr-0.5">
                        <button
                            type="button"
                            onClick={() => setShowCartModal(true)}
                            className="relative w-8.5 h-8.5 rounded-full bg-blue-50/90 hover:bg-blue-100 active:bg-blue-200 text-[#0052FF] flex items-center justify-center transition-all border border-blue-200/90 shadow-2xs active:scale-95 cursor-pointer select-none"
                            title={t.cartTitle}
                        >
                            <ShoppingCart className="w-4 h-4 text-[#0052FF]" />
                            {totalCartCount > 0 && (
                                <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[9px] font-black w-4.5 h-4.5 rounded-full flex items-center justify-center shadow-md animate-in zoom-in-50">
                                    {totalCartCount}
                                </span>
                            )}
                        </button>
                    </div>
                </div>

                {/* 3-Column Info Card */}
                <div className="bg-white rounded-2xl sm:rounded-3xl shadow-sm border border-slate-200/90 py-1.5 px-1.5 sm:pt-2.5 sm:pb-3 sm:px-3 grid grid-cols-3 divide-x divide-slate-100 relative">
                    {/* Col 1: Location */}
                    {fullAddress ? (
                        <a
                            href={mapUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="flex flex-col items-center justify-center text-center px-1 sm:px-2 group hover:opacity-85 transition-opacity"
                        >
                            <div className="w-7.5 h-7.5 sm:w-8.5 sm:h-8.5 rounded-full bg-blue-50/90 text-[#0052FF] flex items-center justify-center mb-1">
                                <MapPin className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-[#0052FF]" />
                            </div>
                            <p className="text-[11px] sm:text-xs font-extrabold text-[#0A2540] leading-tight line-clamp-1">
                                {businessAddress || t.location}
                            </p>
                            {(postalCode || city) && (
                                <p className="text-[10px] sm:text-[11px] font-medium text-slate-500 line-clamp-1 mt-0.5">
                                    {[postalCode, city].filter(Boolean).join(" ")}
                                </p>
                            )}
                        </a>
                    ) : (
                        <div className="flex flex-col items-center justify-center text-center px-1 sm:px-2 text-slate-400">
                            <div className="w-7.5 h-7.5 sm:w-8.5 sm:h-8.5 rounded-full bg-slate-50 flex items-center justify-center mb-1">
                                <MapPin className="w-4 h-4 text-slate-400" />
                            </div>
                            <p className="text-[11px] sm:text-xs font-bold text-slate-700">{t.location}</p>
                        </div>
                    )}

                    {/* Col 2: Opening Hours (Clickable for weekly dropdown) */}
                    <div
                        onClick={() => setShowHoursDropdown((prev) => !prev)}
                        className="flex flex-col items-center justify-center text-center px-1 sm:px-2 cursor-pointer group hover:opacity-85 transition-opacity"
                    >
                        <div className="w-7.5 h-7.5 sm:w-8.5 sm:h-8.5 rounded-full bg-blue-50/90 text-[#0052FF] flex items-center justify-center mb-1">
                            <Clock className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-[#0052FF]" />
                        </div>
                        <p className="text-[11px] sm:text-xs font-extrabold text-[#0A2540] leading-tight">
                            {t.openingHours}
                        </p>
                        <p className="text-[10px] sm:text-[11px] font-medium text-slate-500 mt-0.5">
                            {todayStatus.hoursText}
                        </p>
                    </div>

                    {/* Col 3: Phone */}
                    {businessPhone ? (
                        <a
                            href={phoneHref}
                            className="flex flex-col items-center justify-center text-center px-1 sm:px-2 group hover:opacity-85 transition-opacity"
                        >
                            <div className="w-7.5 h-7.5 sm:w-8.5 sm:h-8.5 rounded-full bg-blue-50/90 text-[#0052FF] flex items-center justify-center mb-1">
                                <Phone className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-[#0052FF]" />
                            </div>
                            <p className="text-[11px] sm:text-xs font-extrabold text-[#0A2540] leading-tight break-all line-clamp-2">
                                {businessPhone}
                            </p>
                        </a>
                    ) : (
                        <div className="flex flex-col items-center justify-center text-center px-1 sm:px-2 text-slate-400">
                            <div className="w-7.5 h-7.5 sm:w-8.5 sm:h-8.5 rounded-full bg-slate-50 flex items-center justify-center mb-1">
                                <Phone className="w-4 h-4 text-slate-400" />
                            </div>
                            <p className="text-[11px] sm:text-xs font-bold text-slate-700">{t.phone}</p>
                        </div>
                    )}

                    {/* Weekly Opening Hours Dropdown Menu */}
                    {showHoursDropdown && (
                        <>
                            <div
                                className="fixed inset-0 z-40"
                                onClick={() => setShowHoursDropdown(false)}
                            />
                            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-full sm:w-80 min-w-[280px] bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xl z-50 animate-in fade-in zoom-in-95 duration-150 space-y-2.5 text-left">
                                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                                    <span className="font-black text-xs text-[#0A2540] flex items-center gap-1.5">
                                        <Clock className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#0052FF]" />
                                        <span>{t.weeklyHours}</span>
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => setShowHoursDropdown(false)}
                                        className="p-1 rounded-md text-slate-400 hover:text-slate-700 text-xs font-bold cursor-pointer"
                                    >
                                        ✕
                                    </button>
                                </div>

                                <div className="space-y-1 text-xs">
                                    {openingHoursList.map((slot, sIdx) => {
                                        const isOpen = slot?.status === "open"
                                        const dayLabel =
                                            (slot?.id && (t.days as Record<string, string>)[slot.id]) || slot?.day || ""

                                        const isToday =
                                            Boolean(slot?.day && slot.day.toLowerCase() === todayStatus.todayName?.toLowerCase()) ||
                                            Boolean(slot?.id && slot.id.toLowerCase() === todayStatus.todayName?.substring(0, 3).toLowerCase())

                                        return (
                                            <div
                                                key={slot?.id || slot?.day || sIdx}
                                                className={`flex items-center justify-between py-1.5 px-2 rounded-lg transition-colors ${isToday
                                                    ? "bg-blue-50/90 font-black text-[#0052FF]"
                                                    : "text-slate-700 hover:bg-slate-50"
                                                    }`}
                                            >
                                                <span className="font-bold flex items-center gap-1.5">
                                                    {isToday && (
                                                        <span className="w-1.5 h-1.5 rounded-full bg-[#0052FF]" />
                                                    )}
                                                    {dayLabel}
                                                </span>
                                                <span
                                                    className={
                                                        isOpen
                                                            ? isToday
                                                                ? "font-black text-[#0052FF]"
                                                                : "font-semibold text-slate-800"
                                                            : "font-bold text-rose-500"
                                                    }
                                                >
                                                    {isOpen ? `${slot.from} - ${slot.to}` : t.closed}
                                                </span>
                                            </div>
                                        )
                                    })}
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>

            {/* ── MAIN CONTENT CONTAINER (Our Categories) ── */}
            <main id="catalog-content" className="max-w-5xl mx-auto px-3 sm:px-6 pt-3 sm:pt-5 space-y-3 sm:space-y-4">
                {isProductsLoading && products.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 text-center space-y-3">
                        <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#0052FF] border border-blue-100 flex items-center justify-center shadow-xs">
                            {shopProfile?.logo ? (
                                <img src={shopProfile.logo} alt="Store" className="w-full h-full object-cover rounded-2xl" />
                            ) : (
                                <Store className="w-6 h-6 text-[#0052FF]" />
                            )}
                        </div>
                        <div className="flex items-center justify-center gap-2">
                            <div className="w-2.5 h-2.5 rounded-full bg-[#0052FF] dot-slide-1" />
                            <div className="w-2.5 h-2.5 rounded-full bg-[#0052FF] dot-slide-2" />
                            <div className="w-2.5 h-2.5 rounded-full bg-[#0052FF] dot-slide-3" />
                            <div className="w-2.5 h-2.5 rounded-full bg-[#0052FF] dot-slide-4" />
                        </div>
                        <p className="text-xs font-bold text-slate-400">Loading...</p>
                    </div>
                ) : (
                    <div className="space-y-3 sm:space-y-4 animate-in fade-in duration-200">
                        {/* Section Heading: [Our Categories] with clean Action Buttons on the right */}
                        <div className="flex items-center justify-between gap-3 pb-0.5">
                            <h2 className="text-base sm:text-2xl md:text-3xl font-extrabold text-[#0A2540] tracking-tight">
                                {categoryMetadata.length > 0 ? t.ourCategories : "Our Products"}
                            </h2>

                            {/* Right: Direction & Social Actions cleanly aligned on same row without overlap */}
                            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                                {fullAddress && (
                                    <a
                                        href={mapUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-blue-50/90 hover:bg-blue-100 active:bg-blue-200 text-[#0052FF] flex items-center justify-center transition-all border border-blue-200/90 shadow-2xs active:scale-95 cursor-pointer shrink-0"
                                        title={t.directions}
                                    >
                                        <Navigation className="w-4 h-4 text-[#0052FF]" />
                                    </a>
                                )}
                                {websiteHref && (
                                    <a
                                        href={websiteHref}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-blue-50/90 hover:bg-blue-100 text-[#0052FF] flex items-center justify-center transition-all border border-blue-200/90 shadow-2xs active:scale-95 cursor-pointer shrink-0"
                                        title={`Website: ${websiteUrl}`}
                                    >
                                        <Globe className="w-4 h-4 text-[#0052FF]" />
                                    </a>
                                )}
                                {instagramHref && (
                                    <a
                                        href={instagramHref}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-pink-50 hover:bg-pink-100 text-pink-700 flex items-center justify-center transition-all border border-pink-200/80 shadow-2xs active:scale-95 cursor-pointer shrink-0"
                                        title={`Instagram: ${instagram}`}
                                    >
                                        <InstagramIcon className="w-4 h-4 text-pink-600" />
                                    </a>
                                )}
                                <button
                                    type="button"
                                    onClick={handleShare}
                                    className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-blue-50/90 hover:bg-blue-100 active:bg-blue-200 text-[#0052FF] flex items-center justify-center transition-all border border-blue-200/90 shadow-2xs active:scale-95 cursor-pointer shrink-0"
                                    title={t.share}
                                >
                                    <Share2 className="w-4 h-4 text-[#0052FF]" />
                                </button>
                                {facebookHref && (
                                    <a
                                        href={facebookHref}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-blue-50 hover:bg-blue-100 text-blue-700 flex items-center justify-center transition-all border border-blue-200 shadow-2xs active:scale-95 cursor-pointer shrink-0"
                                        title="Facebook"
                                    >
                                        <FacebookIcon className="w-4 h-4 text-blue-600" />
                                    </a>
                                )}
                                {youtubeHref && (
                                    <a
                                        href={youtubeHref}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-red-50 hover:bg-red-100 text-red-700 flex items-center justify-center transition-all border border-red-200 shadow-2xs active:scale-95 cursor-pointer shrink-0"
                                        title="YouTube"
                                    >
                                        <YouTubeIcon className="w-4 h-4 text-red-600" />
                                    </a>
                                )}
                                {linkedinHref && (
                                    <a
                                        href={linkedinHref}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-sky-50 hover:bg-sky-100 text-sky-700 flex items-center justify-center transition-all border border-sky-200 shadow-2xs active:scale-95 cursor-pointer shrink-0"
                                        title="LinkedIn"
                                    >
                                        <LinkedInIcon className="w-4 h-4 text-sky-600" />
                                    </a>
                                )}
                            </div>
                        </div>

                        {/* Category Cards 2-Column Grid (Matching reference UI) */}
                        {categoryMetadata.length === 0 && products.length === 0 ? (
                            <div className="text-center py-14 px-4 bg-slate-50/80 rounded-2xl sm:rounded-3xl border border-dashed border-slate-200 max-w-md mx-auto">
                                <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#0052FF] flex items-center justify-center mx-auto mb-2.5">
                                    <ShoppingBag className="w-6 h-6" />
                                </div>
                                <h3 className="text-sm font-bold text-[#0A2540] mb-0.5">
                                    No categories added yet
                                </h3>
                                <p className="text-xs text-slate-500">
                                    Once the merchant adds products to the database, categories will appear here.
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-8">
                                {categoryMetadata.length > 0 && (
                                    <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 md:gap-5">
                                        {categoryMetadata.map((cat) => {
                                            const coverImg = cat.images && cat.images.length > 0 ? cat.images[0] : ""

                                            return (
                                                <div
                                                    key={cat.name}
                                                    onClick={() => {
                                                        setSelectedCategory(cat.name)
                                                        setSelectedSubCategory(null)
                                                        setSearchQuery("")
                                                        setShowCategorySearch(false)
                                                    }}
                                                    className="bg-white border border-slate-200/90 hover:border-slate-300 rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xs hover:shadow-md transition-all cursor-pointer group flex flex-col active:scale-[0.98] select-none"
                                                >
                                                    {/* Image (Top of card): aspect-square with gentle padding & object-contain so product photos never crop awkwardly */}
                                                    <div className="relative w-full aspect-square bg-slate-50/60 p-2.5 sm:p-3 flex items-center justify-center overflow-hidden border-b border-slate-100/90">
                                                        {coverImg ? (
                                                            <img
                                                                src={coverImg}
                                                                alt={cat.name}
                                                                className="w-full h-full object-contain object-center group-hover:scale-105 transition-transform duration-300 drop-shadow-2xs"
                                                            />
                                                        ) : (
                                                            <div className="flex flex-col items-center justify-center text-slate-300 group-hover:text-slate-400">
                                                                <ShoppingBag className="w-10 h-10 stroke-1" />
                                                            </div>
                                                        )}
                                                    </div>

                                                    {/* Content Footer: Name on Left, ChevronRight on Right */}
                                                    <div className="p-3 sm:p-3.5 flex items-center justify-between gap-1.5 bg-white">
                                                        <h3 className="text-xs sm:text-sm md:text-base font-extrabold text-[#0A2540] group-hover:text-[#0052FF] transition-colors truncate">
                                                            {cat.name}
                                                        </h3>
                                                        <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#0052FF] group-hover:translate-x-0.5 transition-all shrink-0" />
                                                    </div>
                                                </div>
                                            )
                                        })}
                                    </div>
                                )}

                                {/* Products Grid */}
                                {products.length > 0 && (
                                    <div className="space-y-3 sm:space-y-4">
                                        {categoryMetadata.length > 0 && (
                                            <h3 className="text-base sm:text-xl font-extrabold text-[#0A2540] tracking-tight">
                                                Our Products
                                            </h3>
                                        )}
                                        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 md:gap-5">
                                            {products.map((product) => {
                                                const prodImg =
                                                    product.images && product.images.length > 0
                                                        ? product.images[0]
                                                        : ""

                                                return (
                                                    <div
                                                        key={product.id}
                                                        onClick={() => data.setSelectedProduct(product)}
                                                        className="bg-white border border-slate-200/90 hover:border-slate-300 rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xs hover:shadow-md transition-all cursor-pointer group flex flex-col active:scale-[0.98] select-none"
                                                    >
                                                        <div className="relative w-full aspect-square bg-slate-50/60 p-2.5 sm:p-3 flex items-center justify-center overflow-hidden border-b border-slate-100/90">
                                                            {prodImg ? (
                                                                <img
                                                                    src={prodImg}
                                                                    alt={product.name}
                                                                    className="w-full h-full object-contain object-center group-hover:scale-105 transition-transform duration-300 drop-shadow-2xs"
                                                                />
                                                            ) : (
                                                                <div className="flex flex-col items-center justify-center text-slate-300 group-hover:text-slate-400">
                                                                    <ShoppingBag className="w-10 h-10 stroke-1" />
                                                                </div>
                                                            )}
                                                        </div>

                                                        <div className="p-3 sm:p-3.5 flex flex-col gap-1 bg-white">
                                                            <h4 className="text-xs sm:text-sm md:text-base font-extrabold text-[#0A2540] group-hover:text-[#0052FF] transition-colors truncate">
                                                                {product.name}
                                                            </h4>
                                                            <div className="flex items-center justify-between gap-2">
                                                                {product.price !== undefined && product.price !== null && (
                                                                    <p className="text-xs sm:text-sm font-bold text-[#0052FF]">
                                                                        ₹{product.price}
                                                                    </p>
                                                                )}
                                                                {product.quantity && (
                                                                    <span className="text-[11px] sm:text-xs font-semibold text-slate-500 truncate">
                                                                        {product.quantity}
                                                                    </span>
                                                                )}
                                                            </div>
                                                            <button
                                                                type="button"
                                                                onClick={(e) => {
                                                                    e.stopPropagation()
                                                                    data.setSelectedProduct(product)
                                                                }}
                                                                className="mt-2 w-full py-2 px-3 rounded-xl bg-[#0052FF] hover:bg-blue-600 text-white text-xs sm:text-sm font-bold transition-all active:scale-[0.98] cursor-pointer text-center"
                                                            >
                                                                View Product
                                                            </button>
                                                        </div>
                                                    </div>
                                                )
                                            })}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </main>

            {/* ── STORE ADVERTISEMENT & FOOTER BANNER ── */}
            <footer className="mt-8 pt-6 border-t border-slate-200/80 bg-gradient-to-b from-transparent to-slate-50/70">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-6">
                    {/* Ad Promo Card */}
                    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0A2540] via-[#0F3254] to-[#0052FF] p-6 sm:p-8 text-white shadow-xl shadow-blue-900/10">
                        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-48 h-48 rounded-full bg-blue-400/20 blur-2xl pointer-events-none" />
                        <div className="absolute bottom-0 left-0 -mb-8 -ml-8 w-48 h-48 rounded-full bg-indigo-500/20 blur-2xl pointer-events-none" />

                        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                            <div className="space-y-2 max-w-xl">
                                <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight leading-tight">
                                    {t.adHeadline}
                                </h3>
                                <p className="text-xs sm:text-sm text-slate-300 font-medium leading-relaxed">
                                    {t.adSubtitle}
                                </p>
                            </div>

                            <div className="shrink-0">
                                <Link
                                    href="/store-profile"
                                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-white hover:bg-blue-50 text-[#0052FF] font-black text-xs sm:text-sm transition-all shadow-lg hover:shadow-xl active:scale-95 cursor-pointer"
                                >
                                    <span>{t.adCta}</span>
                                    <ChevronRight className="w-4 h-4 stroke-[2.5]" />
                                </Link>
                            </div>
                        </div>
                    </div>

                    {/* Footer Bottom Links & Copyright */}
                    <div className="pt-3 pb-1 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 font-medium border-t border-slate-200/60">
                        <div className="flex items-center gap-2">
                            <a
                                href="https://shopprofile.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 hover:bg-blue-50 active:bg-blue-100 text-slate-700 hover:text-[#0052FF] text-xs sm:text-sm font-bold transition-all border border-slate-200/80 shadow-2xs active:scale-95 cursor-pointer"
                            >
                                <span>{t.poweredBy}</span>
                                <ChevronRight className="w-3.5 h-3.5 text-[#0052FF]" />
                            </a>
                        </div>

                        <div className="flex flex-wrap items-center justify-center sm:justify-end gap-x-3.5 gap-y-1 text-xs">
                            <Link
                                href={shopProfile?.businessName ? `/b/${encodeURIComponent(shopProfile.businessName)}` : "/store-profile"}
                                className="hover:text-slate-900 transition-colors font-medium"
                            >
                                {t.businessProfile}
                            </Link>
                            <span>·</span>
                            <Link href="/imprint" className="hover:text-slate-900 transition-colors font-medium">
                                {t.imprint}
                            </Link>
                            <span>·</span>
                            <Link href="/privacy" className="hover:text-slate-900 transition-colors font-medium">
                                {t.privacy}
                            </Link>
                            <span>·</span>
                            <Link href="/terms" className="hover:text-slate-900 transition-colors font-medium">
                                {t.legal}
                            </Link>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    )
}
