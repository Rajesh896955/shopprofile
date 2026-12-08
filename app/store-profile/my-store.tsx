"use client"

import React, { useState, useMemo, useRef, useEffect } from "react"
import { createPortal } from "react-dom"
import { motion, AnimatePresence } from "framer-motion"
import {
    Camera,
    Edit3,
    ScanLine,
    Clock,
    AlertTriangle,
    Sparkles
} from "lucide-react"
import {
    ShopProfile,
    ProductItem,
    OpeningHourItem,
    INITIAL_OPENING_HOURS,
    checkTrialStatus,
    getLocalShopProfile,
    TEXTS
} from "./types"
import { DownloadScanner } from "./download-scanner"

export interface MyStoreViewProps {
    shopProfile: ShopProfile | null
    storeImage?: string
    handleStoreImageUpload?: (e: React.ChangeEvent<HTMLInputElement>) => void
    businessName: string
    businessAddress: string
    postalCode: string
    city: string
    country: string
    openingHours: OpeningHourItem[]
    onEditInfo: () => void
    products?: ProductItem[]
    lang?: "en" | "de"
    t?: any
    showUpgradeModal?: boolean
    setShowUpgradeModal?: (show: boolean) => void
}

export const MyStoreView: React.FC<MyStoreViewProps> = ({
    shopProfile,
    storeImage,
    handleStoreImageUpload,
    businessName,
    businessAddress,
    postalCode,
    city,
    country,
    openingHours,
    onEditInfo,
    products = [],
    lang = "en",
    t = TEXTS[lang],
    showUpgradeModal = false,
    setShowUpgradeModal = () => {}
}) => {
    const [mounted, setMounted] = useState(false)
    const [showHoursDropdown, setShowHoursDropdown] = useState(false)
    const [showScannerDropdown, setShowScannerDropdown] = useState(false)
    const bannerFileInputRef = useRef<HTMLInputElement | null>(null)

    useEffect(() => {
        setMounted(true)
    }, [])

    const trial = checkTrialStatus(shopProfile)

    const todayId = useMemo(() => {
        const dayMap = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"]
        return dayMap[new Date().getDay()]
    }, [])

    const fullOpeningHours = useMemo(() => {
        if (Array.isArray(openingHours) && openingHours.length > 0) {
            return openingHours
        }
        return INITIAL_OPENING_HOURS
    }, [openingHours])

    const isStoreOpen = useMemo(() => {
        const todayHour = fullOpeningHours.find((h) => h.id?.toLowerCase() === todayId)
        if (todayHour && todayHour.status === "open") return true
        const openDays = fullOpeningHours.filter((h) => h.status === "open")
        return openDays.length > 0
    }, [fullOpeningHours, todayId])

    const closingTime = useMemo(() => {
        const todayHour = fullOpeningHours.find((h) => h.id?.toLowerCase() === todayId)
        if (todayHour && todayHour.status === "open") return todayHour.to || "20:00"
        const openDays = fullOpeningHours.filter((h) => h.status === "open")
        return openDays[0]?.to || "20:00"
    }, [fullOpeningHours, todayId])

    const storeThumbnail = useMemo(() => {
        if (storeImage && typeof storeImage === "string" && storeImage.trim()) {
            return storeImage.trim()
        }
        if (Array.isArray(shopProfile?.image) && shopProfile.image.length > 0 && typeof shopProfile.image[0] === "string" && shopProfile.image[0].trim()) {
            return shopProfile.image[0].trim()
        }
        if (Array.isArray((shopProfile as any)?.images) && (shopProfile as any).images.length > 0 && typeof (shopProfile as any).images[0] === "string" && (shopProfile as any).images[0].trim()) {
            return (shopProfile as any).images[0].trim()
        }
        if (typeof (shopProfile as any)?.image === "string" && (shopProfile as any).image.trim()) {
            return (shopProfile as any).image.trim()
        }
        if (typeof window !== "undefined") {
            try {
                const local = getLocalShopProfile()
                if (local?.image && local.image.length > 0 && typeof local.image[0] === "string" && local.image[0].trim()) {
                    return local.image[0].trim()
                }
            } catch { }
        }
        return ""
    }, [storeImage, shopProfile])

    const storeLogo = useMemo(() => {
        if (shopProfile?.logo && typeof shopProfile.logo === "string" && shopProfile.logo.trim()) {
            return shopProfile.logo.trim()
        }
        return ""
    }, [shopProfile])

    const storeInitials = useMemo(() => {
        const name = (businessName || shopProfile?.businessName || "Sharma Sweets").trim()
        const parts = name.split(/\s+/).filter(Boolean)
        if (parts.length >= 2) {
            return (parts[0][0] + parts[1][0]).toUpperCase()
        }
        return name.slice(0, 2).toUpperCase() || "GB"
    }, [businessName, shopProfile?.businessName])

    const renderHoursDropdown = (alignRight = false) => (
        <div>
            <div
                className="fixed inset-0 z-40 bg-transparent"
                onClick={() => setShowHoursDropdown(false)}
            />
            <div
                className={`absolute ${alignRight ? "right-0" : "left-0"} top-full mt-2.5 z-50 w-72 sm:w-80 bg-white rounded-2xl shadow-2xl border border-slate-200/90 p-4 text-slate-800 animate-in fade-in zoom-in-95 duration-150`}
            >
                {/* Dropdown Header */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-blue-50 text-[#0052FF] flex items-center justify-center font-bold">
                            <Clock className="w-4 h-4" />
                        </div>
                        <div>
                            <h4 className="text-xs sm:text-sm font-black text-[#0A2540]">
                                Opening Hours
                            </h4>
                            <p className="text-[11px] text-slate-500 font-medium">
                                Weekly store schedule
                            </p>
                        </div>
                    </div>

                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-black">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        <span>Open now</span>
                    </span>
                </div>

                {/* 7 Days Schedule List */}
                <div className="space-y-1 py-2.5">
                    {fullOpeningHours.map((item) => {
                        const isToday = item.id?.toLowerCase() === todayId
                        const isOpen = item.status === "open"
                        const dayLabel = item.day

                        return (
                            <div
                                key={item.id}
                                className={`flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs transition-colors ${isToday
                                    ? "bg-blue-50/90 border border-blue-200/80 text-[#0052FF] font-bold shadow-2xs"
                                    : "hover:bg-slate-50 text-slate-700 font-medium"
                                    }`}
                            >
                                <div className="flex items-center gap-2">
                                    <span className="text-slate-900 font-bold">{dayLabel}</span>
                                    {isToday && (
                                        <span className="px-1.5 py-0.5 rounded-md bg-[#0052FF] text-white text-[9px] font-black uppercase tracking-wider">
                                            Today
                                        </span>
                                    )}
                                </div>

                                <div className="flex items-center gap-1.5">
                                    {isOpen ? (
                                        <div className="flex items-center gap-1.5">
                                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                            <span className="font-extrabold text-slate-800">
                                                {item.from} – {item.to}
                                            </span>
                                        </div>
                                    ) : (
                                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-400 font-bold text-[10px]">
                                            Closed
                                        </span>
                                    )}
                                </div>
                            </div>
                        )
                    })}
                </div>

                {/* Dropdown Footer with edit shortcut */}
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                    <span className="font-medium">
                        Manage in store setup
                    </span>
                    <button
                        type="button"
                        onClick={() => {
                            setShowHoursDropdown(false)
                            onEditInfo()
                        }}
                        className="text-[#0052FF] hover:text-blue-700 font-black cursor-pointer hover:underline"
                    >
                        Edit Hours →
                    </button>
                </div>
            </div>
        </div>
    )

    return (
        <div className="space-y-4">
            {/* ── 14-DAY TRIAL EXPIRATION ALERT BANNER ── */}
            {trial.isExpired ? (
                <div className="bg-gradient-to-r from-rose-500/10 via-rose-50 to-orange-50 border-2 border-rose-400 rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-in fade-in duration-200">
                    <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-xl bg-rose-500 text-white flex items-center justify-center shrink-0 shadow-sm">
                            <AlertTriangle className="w-5 h-5" />
                        </div>
                        <div>
                            <h3 className="text-sm sm:text-base font-black text-rose-900">
                                {t.trialExpiredBannerTitle || "Free Trial Expired"}
                            </h3>
                            <p className="text-xs text-rose-700 font-medium mt-0.5">
                                {t.trialExpiredBannerDesc || "Upgrade to Pro to restore public store access."}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={() => setShowUpgradeModal(true)}
                        className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black transition-all shrink-0 flex items-center gap-1.5 shadow-md shadow-rose-500/20 cursor-pointer active:scale-95"
                    >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>{t.upgradeToProBtn || "Upgrade to Pro"}</span>
                    </button>
                </div>
            ) : trial.isTrial && trial.daysLeft <= 3 ? (
                <div className="bg-amber-50 border border-amber-300 rounded-2xl p-3.5 sm:p-4 shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                        <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                        <span className="text-xs font-bold text-amber-900">
                            {t.trialEndingSoon || "Trial ending soon"}: <span className="underline">{trial.daysLeft} {trial.daysLeft === 1 ? "day" : "days"}</span>.
                        </span>
                    </div>

                    <button
                        type="button"
                        onClick={() => setShowUpgradeModal(true)}
                        className="px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-black transition-all shrink-0 flex items-center gap-1 cursor-pointer"
                    >
                        <span>{t.upgrade || "Upgrade"}</span>
                    </button>
                </div>
            ) : null}

            {/* ── DESKTOP STORE PROFILE HEADER (MATCHING USER SCREENSHOT: md:block) ── */}
            <div className="hidden md:block bg-white rounded-3xl border border-slate-200/80 px-3 pt-2 pb-2 lg:px-4 lg:pt-2.5 lg:pb-2.5 shadow-sm space-y-2">
                {/* 1. Wide Banner Image */}
                <div className="relative w-full h-56 md:h-64 lg:h-72 xl:h-80 rounded-2xl overflow-hidden bg-slate-900/95 group shadow-2xs flex items-center justify-center">
                    {storeThumbnail ? (
                        <>
                            {/* Ambient blurred backdrop to seamlessly fill edges */}
                            <img
                                src={storeThumbnail}
                                alt=""
                                aria-hidden="true"
                                className="absolute inset-0 w-full h-full object-cover object-center blur-2xl scale-110 opacity-40 pointer-events-none select-none"
                            />
                            {/* Full uncropped image, compressed/fitted to display completely */}
                            <img
                                src={storeThumbnail}
                                alt={businessName || shopProfile?.businessName || "Store banner"}
                                decoding="async"
                                className="relative z-10 w-full h-full object-contain object-center transition-transform duration-300 select-none drop-shadow-md"
                            />
                        </>
                    ) : (
                        <div
                            onClick={() => {
                                if (handleStoreImageUpload && bannerFileInputRef.current) {
                                    bannerFileInputRef.current.click()
                                } else {
                                    onEditInfo()
                                }
                            }}
                            className="w-full h-full bg-gradient-to-br from-slate-800 via-slate-900 to-[#0A2540] flex flex-col items-center justify-center text-white cursor-pointer group/placeholder transition-all hover:brightness-110 select-none p-4 text-center relative z-10"
                        >
                            <div className="w-13 h-13 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center mb-2.5 group-hover/placeholder:scale-110 transition-transform">
                                <Camera className="w-6 h-6 text-white/90" />
                            </div>
                            <span className="text-sm font-bold text-white/95 tracking-wide">
                                Store Banner Image (Click to Upload)
                            </span>
                            <span className="text-xs text-white/60 mt-0.5">
                                {businessName || shopProfile?.businessName || "Store"}
                            </span>
                        </div>
                    )}

                    {/* Hidden file input for uploading banner directly to store profile in database */}
                    {handleStoreImageUpload && (
                        <input
                            type="file"
                            ref={bannerFileInputRef}
                            accept="image/*"
                            onChange={handleStoreImageUpload}
                            className="hidden"
                        />
                    )}

                    {/* Top-Right Round White Pencil Edit Button */}
                    <button
                        type="button"
                        onClick={() => {
                            if (handleStoreImageUpload && bannerFileInputRef.current) {
                                bannerFileInputRef.current.click()
                            } else {
                                onEditInfo()
                            }
                        }}
                        className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-white/95 hover:bg-white text-slate-700 shadow-md flex items-center justify-center cursor-pointer transition-all active:scale-95 group/btn z-20"
                        title="Change Store Image"
                    >
                        <Edit3 className="w-4 h-4 text-slate-700 group-hover/btn:scale-110 transition-transform" />
                    </button>
                </div>

                {/* 2. Bottom Row: Avatar Overlapping Banner + Store Title & Open Pill + Action Buttons */}
                <div className="flex items-center justify-between gap-4 px-2 pt-0 pb-0.5">
                    <div className="flex items-center gap-4 min-w-0">
                        {/* Circular Avatar / Logo Overlapping Banner */}
                        <div className="relative -mt-14 lg:-mt-16 shrink-0 z-10">
                            <div className="w-24 h-24 lg:w-28 lg:h-28 rounded-full border-4 border-white shadow-lg bg-[#0F172A] text-white flex items-center justify-center overflow-hidden">
                                {storeLogo ? (
                                    <img src={storeLogo} alt={businessName} className="w-full h-full object-cover" />
                                ) : (
                                    <span className="text-2xl lg:text-3xl font-black tracking-tight text-white select-none">
                                        {storeInitials}
                                    </span>
                                )}
                            </div>

                            {/* Small Circular Blue Pencil Edit Badge */}
                            <button
                                type="button"
                                onClick={onEditInfo}
                                className="absolute bottom-1 right-1 w-7 h-7 rounded-full bg-[#0052FF] hover:bg-blue-600 text-white flex items-center justify-center border-2 border-white shadow-xs cursor-pointer transition-transform active:scale-95"
                                title="Edit Logo"
                            >
                                <Edit3 className="w-3.5 h-3.5 text-white" />
                            </button>
                        </div>

                        {/* Title and Green Open Status Pill */}
                        <div className="space-y-1.5 min-w-0">
                            <h2
                                className="text-2xl lg:text-3xl font-black text-[#0A2540] tracking-tight truncate"
                                title={businessName || shopProfile?.businessName}
                            >
                                {businessName || shopProfile?.businessName || "Sharma Sweets & Cafe"}
                            </h2>

                            {/* Soft Green Status Pill: ● Open now · until 20:00 */}
                            <div className="relative inline-block">
                                <button
                                    type="button"
                                    onClick={() => setShowHoursDropdown(!showHoursDropdown)}
                                    className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#E6F9F0] border border-emerald-200/80 text-emerald-800 text-xs font-bold shadow-2xs hover:bg-emerald-100/70 transition-all cursor-pointer"
                                    title="Click to view full schedule"
                                >
                                    <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                                    <span>
                                        {isStoreOpen
                                            ? `Open now · until ${closingTime}`
                                            : "Closed"}
                                    </span>
                                </button>

                                {showHoursDropdown && renderHoursDropdown(false)}
                            </div>
                        </div>
                    </div>

                    {/* Far Right Action Buttons: View Scanner (Solid Blue) + Edit Info (White/Blue Outline) */}
                    <div className="flex items-center gap-3 shrink-0">
                        {/* View Scanner Button (Solid Blue Pill) */}
                        <button
                            type="button"
                            onClick={() => setShowScannerDropdown(true)}
                            className="px-6 py-2.5 rounded-full bg-[#0052FF] hover:bg-blue-600 active:bg-blue-700 text-white text-xs lg:text-sm font-bold flex items-center gap-2 shadow-md shadow-blue-500/20 active:scale-95 cursor-pointer transition-all"
                        >
                            <ScanLine className="w-4 h-4 text-white" />
                            <span>View Scanner</span>
                        </button>

                        {/* Edit Info Button (White Pill with Blue Border) */}
                        <button
                            type="button"
                            onClick={onEditInfo}
                            className="px-6 py-2.5 rounded-full border border-blue-200 hover:border-[#0052FF] bg-white hover:bg-blue-50/50 text-[#0052FF] text-xs lg:text-sm font-bold flex items-center gap-2 transition-all active:scale-95 cursor-pointer shadow-2xs"
                        >
                            <Edit3 className="w-4 h-4 text-[#0052FF]" />
                            <span>{t?.editInfo || "Edit Info"}</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* ── MOBILE STORE PROFILE CARD (MATCHING USER SCREENSHOT: md:hidden) ── */}
            <div className="md:hidden bg-white rounded-3xl border border-slate-200/80 p-2 sm:p-2.5 shadow-sm space-y-1.5 relative">
                {/* 1. Wide Banner Image */}
                <div className="relative w-full aspect-[16/10] sm:aspect-[16/9] max-h-56 sm:max-h-64 rounded-2xl overflow-hidden bg-slate-100 group shadow-2xs">
                    {storeThumbnail ? (
                        <img
                            src={storeThumbnail}
                            alt={businessName || shopProfile?.businessName || "Store banner"}
                            decoding="async"
                            className="w-full h-full object-cover object-top transition-transform duration-300"
                        />
                    ) : (
                        <div
                            onClick={() => {
                                if (handleStoreImageUpload && bannerFileInputRef.current) {
                                    bannerFileInputRef.current.click()
                                } else {
                                    onEditInfo()
                                }
                            }}
                            className="w-full h-full bg-gradient-to-br from-slate-800 via-slate-900 to-[#0A2540] flex flex-col items-center justify-center text-white cursor-pointer group/placeholder transition-all hover:brightness-110 select-none p-4 text-center"
                        >
                            <div className="w-10 h-10 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center mb-1.5">
                                <Camera className="w-5 h-5 text-white/90" />
                            </div>
                            <span className="text-xs font-bold text-white/95 tracking-wide">
                                Upload Banner Image
                            </span>
                        </div>
                    )}
                </div>

                {/* 2. Avatar on left + Business Name & Status Pill to its RIGHT */}
                <div className="flex items-center gap-3 px-1 min-w-0">
                    {/* Circular Avatar / Logo Overlapping Banner */}
                    <div className="relative -mt-8 sm:-mt-9 ml-1 shrink-0 z-10 w-15 h-15 sm:w-16 sm:h-16">
                        <div className="w-15 h-15 sm:w-16 sm:h-16 rounded-full border-[3px] border-white shadow-md bg-[#0F172A] text-white flex items-center justify-center overflow-hidden">
                            {storeLogo ? (
                                <img src={storeLogo} alt={businessName} className="w-full h-full object-cover" />
                            ) : (
                                <span className="text-lg sm:text-xl font-black tracking-tight text-white select-none">
                                    {storeInitials}
                                </span>
                            )}
                        </div>

                        {/* Small Circular Blue Pencil Edit Badge */}
                        <button
                            type="button"
                            onClick={onEditInfo}
                            className="absolute bottom-0 right-0 w-5.5 h-5.5 rounded-full bg-[#0052FF] hover:bg-blue-600 text-white flex items-center justify-center border-2 border-white shadow-xs cursor-pointer transition-transform active:scale-95"
                            title="Edit Logo"
                        >
                            <Edit3 className="w-2.5 h-2.5 text-white" />
                        </button>
                    </div>

                    {/* Business Name to the right of icon + Green Open Status Pill */}
                    <div className="space-y-1 min-w-0 flex-1">
                        <h2
                            className="text-lg sm:text-xl font-black text-[#0A2540] tracking-tight leading-snug truncate"
                            title={businessName || shopProfile?.businessName}
                        >
                            {businessName || shopProfile?.businessName || "Sharma Sweets & Cafe"}
                        </h2>

                        {/* Soft Green Status Pill: ● Open now · until 20:00 */}
                        <div className="relative inline-block">
                            <button
                                type="button"
                                onClick={() => setShowHoursDropdown(!showHoursDropdown)}
                                className="inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full bg-[#E6F9F0] border border-emerald-200/80 text-emerald-800 text-[11px] sm:text-xs font-bold shadow-2xs hover:bg-emerald-100/70 transition-all cursor-pointer"
                                title="Click to view full schedule"
                            >
                                <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-[#10B981]" />
                                <span>
                                    {isStoreOpen
                                        ? `Open now · until ${closingTime}`
                                        : "Closed"}
                                </span>
                            </button>

                            {showHoursDropdown && renderHoursDropdown(false)}
                        </div>
                    </div>
                </div>

                {/* 3. Action Buttons Row: View Scanner (Solid Blue) + Edit (White/Blue Outline) */}
                <div className="flex items-center gap-2.5 w-full pt-1 px-0.5">
                    {/* View Scanner Button (Solid Blue Pill) */}
                    <button
                        type="button"
                        onClick={() => setShowScannerDropdown(!showScannerDropdown)}
                        className="flex-1 py-2.5 px-3 rounded-full bg-[#0052FF] hover:bg-blue-600 active:bg-blue-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-md shadow-blue-500/20 active:scale-95 cursor-pointer transition-all whitespace-nowrap"
                    >
                        <ScanLine className="w-4 h-4 text-white" />
                        <span>View Scanner</span>
                    </button>

                    {/* Edit Info Button (White Pill with Blue Outline) */}
                    <button
                        type="button"
                        onClick={onEditInfo}
                        className="flex-1 py-2.5 px-3 rounded-full border border-blue-200 hover:border-[#0052FF] bg-white hover:bg-blue-50/50 text-[#0052FF] text-xs font-bold flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer shadow-2xs whitespace-nowrap"
                    >
                        <Edit3 className="w-4 h-4 text-[#0052FF]" />
                        <span>Edit Info</span>
                    </button>
                </div>
            </div>

            {/* ── MODAL: VIEW / DOWNLOAD SCANNER MODAL (PORTALED) ── */}
            {mounted &&
                createPortal(
                    <AnimatePresence>
                        {showScannerDropdown && (
                            <div className="fixed inset-0 z-[99999] flex items-center justify-center p-3.5 sm:p-4 overflow-y-auto">
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ duration: 0.15 }}
                                    onClick={() => setShowScannerDropdown(false)}
                                    className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs z-0"
                                />

                                <motion.div
                                    initial={{ opacity: 0, scale: 0.95, y: 15 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.95, y: 15 }}
                                    transition={{ type: "spring", damping: 28, stiffness: 350 }}
                                    className="relative z-10 w-full max-w-[340px] sm:max-w-sm my-auto"
                                >
                                    <DownloadScanner
                                        isOpen={true}
                                        onClose={() => setShowScannerDropdown(false)}
                                        shopProfile={shopProfile}
                                        products={products}
                                        userId={shopProfile?.userId}
                                        userEmail={shopProfile?.userEmail}
                                        onUpgradeClick={() => {
                                            setShowScannerDropdown(false)
                                            setShowUpgradeModal(true)
                                        }}
                                    />
                                </motion.div>
                            </div>
                        )}
                    </AnimatePresence>,
                    document.body
                )}
        </div>
    )
}

export default MyStoreView
