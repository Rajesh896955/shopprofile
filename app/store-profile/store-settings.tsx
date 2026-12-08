"use client"

import React, { useState } from "react"
import {
    Image as ImageIcon,
    Link2,
    Sparkles,
    ExternalLink,
    Copy,
    Check,
    Sliders,
    Plus,
    Trash2,
    QrCode,
    ShieldCheck
} from "lucide-react"
import { toast } from "sonner"
import {
    ShopProfile,
    ProductItem,
    TEXTS,
    checkTrialStatus,
    OpeningHourItem,
    SocialLinks
} from "./types"
import { DownloadScanner } from "./download-scanner"

export interface StoreSettingsViewProps {
    shopProfile: ShopProfile | null
    lang: "en" | "de"
    t: (typeof TEXTS)["en"]
    businessName: string
    setBusinessName?: (val: string) => void
    isStoreNameDuplicate?: boolean
    businessAddress?: string
    setBusinessAddress?: (val: string) => void
    postalCode?: string
    setPostalCode?: (val: string) => void
    city?: string
    setCity?: (val: string) => void
    country?: string
    setCountry?: (val: string) => void
    businessPhone?: string
    setBusinessPhone?: (val: string) => void
    businessEmail?: string
    setBusinessEmail?: (val: string) => void
    websiteUrl?: string
    setWebsiteUrl?: (val: string) => void
    socialMedia?: SocialLinks
    setSocialMedia?: React.Dispatch<React.SetStateAction<SocialLinks>>
    activeSocialTab?: string | null
    setActiveSocialTab?: (tab: string | null) => void
    openingHours?: OpeningHourItem[]
    handleToggleStatus?: (id: string) => void
    handleChangeTime?: (id: string, field: "from" | "to", value: string) => void
    handleDeleteOpeningHour?: (id: string) => void
    handleAddOpeningHourSlot?: () => void
    handleSaveBusinessInfo?: (e: React.FormEvent) => Promise<void>
    isSavingProfile?: boolean
    image: string[]
    handleStoreImageUpload: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void>
    handleRemoveStoreImage: (index?: number) => void
    storePhotos?: string[]
    handleStorePhotosUpload?: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void>
    handleRemoveStorePhoto?: (index: number) => void
    setOpeningHours?: React.Dispatch<React.SetStateAction<OpeningHourItem[]>>
    showUpgradeModal: boolean
    setShowUpgradeModal: (show: boolean) => void
    products: ProductItem[]
    onOpenLiveShop?: () => void
}

type SettingsTab = "branding" | "public-link" | "plan"

export const StoreSettingsView: React.FC<StoreSettingsViewProps> = ({
    shopProfile,
    lang,
    businessName,
    handleSaveBusinessInfo,
    isSavingProfile = false,
    image,
    handleStoreImageUpload,
    handleRemoveStoreImage,
    storePhotos = [],
    handleStorePhotosUpload,
    handleRemoveStorePhoto,
    setShowUpgradeModal,
    products,
    onOpenLiveShop
}) => {
    const [activeSettingsTab, setActiveSettingsTab] = useState<SettingsTab>("branding")
    const [isCopied, setIsCopied] = useState<boolean>(false)
    const [showScannerModal, setShowScannerModal] = useState<boolean>(false)

    const trial = checkTrialStatus(shopProfile)
    const storeTargetId = shopProfile?.userId || shopProfile?.id || ""
    const publicUrl = typeof window !== "undefined" && storeTargetId
        ? `${window.location.origin}/shop/${storeTargetId}`
        : ""

    const handleCopyLink = () => {
        if (!publicUrl) return
        navigator.clipboard.writeText(publicUrl)
        setIsCopied(true)
        toast.success("Shop link copied! ✅")
        setTimeout(() => setIsCopied(false), 2000)
    }

    return (
        <div className="w-full space-y-4 sm:space-y-5 animate-in fade-in duration-150">
            {/* ── TOP HEADER BANNER (SETTINGS HEADER) ── */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0A2540] via-[#0F3254] to-[#0052FF] p-6 sm:p-7 lg:p-8 text-white shadow-xl shadow-blue-950/15">
                <div className="absolute top-0 right-1/4 w-80 h-80 bg-blue-400/15 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute bottom-0 left-1/3 w-64 h-64 bg-indigo-500/15 rounded-full blur-2xl pointer-events-none" />

                <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-5">
                    <div className="space-y-2 max-w-xl">
                        <div className="flex items-center gap-2">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-white text-xs font-bold tracking-wide">
                                <Sliders className="w-3.5 h-3.5 text-blue-200" />
                                <span>Store Management</span>
                            </span>
                            {trial.isTrial ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-200 border border-emerald-400/30 text-[11px] font-bold">
                                    <ShieldCheck className="w-3 h-3 text-emerald-300" />
                                    <span>{trial.daysLeft}d Trial</span>
                                </span>
                            ) : (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-200 border border-blue-400/30 text-[11px] font-bold">
                                    <ShieldCheck className="w-3 h-3 text-blue-300" />
                                    <span>Pro Active</span>
                                </span>
                            )}
                        </div>

                        <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight leading-tight">
                            Store Settings
                        </h1>
                        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-normal">
                            Manage your store photos, public share link, QR stands, and subscription in one central place.
                        </p>
                    </div>

                    {/* Quick Action Buttons */}
                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                        {onOpenLiveShop && (
                            <button
                                type="button"
                                onClick={onOpenLiveShop}
                                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white hover:bg-slate-50 text-slate-900 font-bold text-xs shadow-md transition-all active:scale-95 cursor-pointer"
                            >
                                <ExternalLink className="w-4 h-4 text-[#0052FF]" />
                                <span>Open Live Shop</span>
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={() => setShowScannerModal(true)}
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white/15 hover:bg-white/25 active:bg-white/30 backdrop-blur-md border border-white/20 text-white font-bold text-xs transition-all active:scale-95 cursor-pointer"
                        >
                            <QrCode className="w-4 h-4" />
                            <span>QR Code</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setShowUpgradeModal(true)}
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-slate-950 font-black text-xs shadow-md shadow-amber-500/20 transition-all active:scale-95 cursor-pointer"
                        >
                            <Sparkles className="w-4 h-4" />
                            <span>Upgrade Plan</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* ── SETTINGS NAVIGATION PILLS TABS (General Info and Opening Hours removed as requested) ── */}
            <div className="bg-white rounded-2xl sm:rounded-3xl p-1.5 sm:p-2 border border-slate-200/80 shadow-2xs flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {/* 1. Photos & Branding */}
                <button
                    type="button"
                    onClick={() => setActiveSettingsTab("branding")}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl sm:rounded-2xl font-bold text-xs sm:text-sm whitespace-nowrap transition-all cursor-pointer ${activeSettingsTab === "branding"
                            ? "bg-[#0052FF] text-white shadow-sm shadow-blue-500/20"
                            : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                        }`}
                >
                    <ImageIcon className="w-4 h-4" />
                    <span>Photos & Media</span>
                </button>

                {/* 2. Public Link & QR */}
                <button
                    type="button"
                    onClick={() => setActiveSettingsTab("public-link")}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl sm:rounded-2xl font-bold text-xs sm:text-sm whitespace-nowrap transition-all cursor-pointer ${activeSettingsTab === "public-link"
                            ? "bg-[#0052FF] text-white shadow-sm shadow-blue-500/20"
                            : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                        }`}
                >
                    <Link2 className="w-4 h-4" />
                    <span>Shop Link & QR</span>
                </button>

                {/* 3. Plan & Subscription */}
                <button
                    type="button"
                    onClick={() => setActiveSettingsTab("plan")}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl sm:rounded-2xl font-bold text-xs sm:text-sm whitespace-nowrap transition-all cursor-pointer ${activeSettingsTab === "plan"
                            ? "bg-[#0052FF] text-white shadow-sm shadow-blue-500/20"
                            : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                        }`}
                >
                    <Sparkles className="w-4 h-4" />
                    <span>Subscription</span>
                </button>
            </div>

            {/* ── TAB CONTENT AREA ── */}
            <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200/80 shadow-2xs">
                {/* ── TAB 1: PHOTOS & MEDIA (STORE LOGO & PHOTOS) ── */}
                {activeSettingsTab === "branding" && (
                    <div className="space-y-6">
                        <div className="pb-3 border-b border-slate-100">
                            <h3 className="text-base sm:text-lg font-black text-[#0A2540]">
                                Photos, Logo & Banner
                            </h3>
                            <p className="text-xs text-slate-500 font-medium">
                                Upload your store logo and real store photos to showcase your shop.
                            </p>
                        </div>

                        {/* Store Cover / Header Photo */}
                        <div className="space-y-3">
                            <h4 className="text-xs sm:text-sm font-extrabold text-[#0A2540]">
                                Main Cover Photo / Banner
                            </h4>
                            <div className="flex flex-col sm:flex-row items-center gap-4">
                                <div className="w-full sm:w-64 h-36 rounded-2xl bg-slate-100 border-2 border-dashed border-slate-200 overflow-hidden relative flex items-center justify-center">
                                    {image && image[0] ? (
                                        <>
                                            <img
                                                src={image[0]}
                                                alt="Store Cover"
                                                className="w-full h-full object-cover"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveStoreImage(0)}
                                                className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/70 hover:bg-black text-white flex items-center justify-center transition-colors cursor-pointer"
                                                title="Remove"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        </>
                                    ) : (
                                        <div className="text-center p-3">
                                            <ImageIcon className="w-8 h-8 text-slate-300 mx-auto mb-1 stroke-1" />
                                            <p className="text-[11px] text-slate-400 font-medium">
                                                No cover photo uploaded
                                            </p>
                                        </div>
                                    )}
                                </div>

                                <div className="space-y-2 flex-1">
                                    <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0052FF] hover:bg-blue-600 active:bg-blue-700 text-white font-bold text-xs transition-colors cursor-pointer shadow-xs shadow-blue-500/20">
                                        <Plus className="w-4 h-4" />
                                        <span>Upload Cover Photo</span>
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleStoreImageUpload}
                                            className="hidden"
                                        />
                                    </label>
                                    <p className="text-[11px] text-slate-400 leading-relaxed">
                                        Recommended: 1200 x 675 pixels (16:9). PNG or JPG.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Additional Store Gallery Photos */}
                        <div className="space-y-3 pt-4 border-t border-slate-100">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h4 className="text-xs sm:text-sm font-extrabold text-[#0A2540]">
                                        Store Gallery / Additional Photos
                                    </h4>
                                    <p className="text-[11px] text-slate-400 font-medium">
                                        Show your storefront, aisles, and store interior.
                                    </p>
                                </div>

                                {handleStorePhotosUpload && (
                                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors cursor-pointer">
                                        <Plus className="w-3.5 h-3.5 text-[#0052FF]" />
                                        <span>Add Photo</span>
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleStorePhotosUpload}
                                            className="hidden"
                                        />
                                    </label>
                                )}
                            </div>

                            {storePhotos && storePhotos.length > 0 ? (
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                    {storePhotos.map((photo, index) => (
                                        <div
                                            key={index}
                                            className="relative aspect-video rounded-2xl bg-slate-100 overflow-hidden border border-slate-200/80 group shadow-2xs"
                                        >
                                            <img
                                                src={photo}
                                                alt={`Store photo ${index + 1}`}
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                                            />
                                            {handleRemoveStorePhoto && (
                                                <button
                                                    type="button"
                                                    onClick={() => handleRemoveStorePhoto(index)}
                                                    className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/70 hover:bg-rose-600 text-white flex items-center justify-center transition-colors cursor-pointer"
                                                    title="Delete photo"
                                                >
                                                    <Trash2 className="w-3 h-3" />
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="p-6 text-center rounded-2xl bg-slate-50 border border-dashed border-slate-200">
                                    <p className="text-xs text-slate-400 font-medium">
                                        No additional gallery photos added yet.
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Save confirmation button */}
                        {handleSaveBusinessInfo && (
                            <div className="pt-2">
                                <button
                                    type="button"
                                    onClick={handleSaveBusinessInfo}
                                    disabled={isSavingProfile}
                                    className="px-5 py-2.5 rounded-2xl bg-[#0052FF] hover:bg-blue-600 active:bg-blue-700 text-white font-black text-xs transition-all shadow-md shadow-blue-500/20 active:scale-95 cursor-pointer disabled:opacity-60"
                                >
                                    {isSavingProfile
                                        ? "Saving..."
                                        : "Save Media"}
                                </button>
                            </div>
                        )}
                    </div>
                )}

                {/* ── TAB 2: PUBLIC SHOP LINK & QR CODE ── */}
                {activeSettingsTab === "public-link" && (
                    <div className="space-y-6">
                        <div className="pb-3 border-b border-slate-100">
                            <h3 className="text-base sm:text-lg font-black text-[#0A2540]">
                                Public Shop Link & QR Code
                            </h3>
                            <p className="text-xs text-slate-500 font-medium">
                                Your shop is accessible directly via this unique public link and QR code.
                            </p>
                        </div>

                        {/* Live URL Card */}
                        <div className="p-4 sm:p-5 rounded-2xl bg-blue-50/60 border border-blue-200/80 space-y-3">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-black text-[#0052FF] uppercase tracking-wider">
                                    Public Shop URL
                                </span>
                                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                                    Online & Active
                                </span>
                            </div>

                            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                                <div className="flex-1 bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 font-mono text-xs sm:text-sm text-slate-800 truncate select-all">
                                    {publicUrl || `https://shopprofile.com/shop/${businessName || "demo"}`}
                                </div>
                                <button
                                    type="button"
                                    onClick={handleCopyLink}
                                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold text-xs shadow-2xs transition-all active:scale-95 cursor-pointer shrink-0"
                                >
                                    {isCopied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4 text-slate-500" />}
                                    <span>{isCopied ? "Copied!" : "Copy Link"}</span>
                                </button>
                                {onOpenLiveShop && (
                                    <button
                                        type="button"
                                        onClick={onOpenLiveShop}
                                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0052FF] hover:bg-blue-600 text-white font-bold text-xs shadow-xs transition-all active:scale-95 cursor-pointer shrink-0"
                                    >
                                        <ExternalLink className="w-4 h-4" />
                                        <span>View Shop</span>
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* QR Code Card */}
                        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 rounded-2xl bg-[#0A2540] text-white flex items-center justify-center shrink-0 shadow-sm">
                                    <QrCode className="w-8 h-8" />
                                </div>
                                <div>
                                    <h4 className="text-sm font-black text-[#0A2540]">
                                        Digital QR Code Scanner
                                    </h4>
                                    <p className="text-xs text-slate-500 font-medium">
                                        Download high-resolution QR stands for your store counter or display window.
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={() => setShowScannerModal(true)}
                                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-all active:scale-95 cursor-pointer shrink-0 flex items-center justify-center gap-2"
                            >
                                <QrCode className="w-4 h-4" />
                                <span>Open & Print QR Code</span>
                            </button>
                        </div>
                    </div>
                )}

                {/* ── TAB 3: PLAN & SUBSCRIPTION ── */}
                {activeSettingsTab === "plan" && (
                    <div className="space-y-6">
                        <div className="pb-3 border-b border-slate-100">
                            <h3 className="text-base sm:text-lg font-black text-[#0A2540]">
                                Subscription & Plan Status
                            </h3>
                            <p className="text-xs text-slate-500 font-medium">
                                Manage your store subscription tier, free trial status, and feature unlocks.
                            </p>
                        </div>

                        {/* Plan Card */}
                        <div className="rounded-3xl p-6 bg-gradient-to-br from-[#0B1536] to-[#0A2540] text-white space-y-4 shadow-xl">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-xs text-blue-200/80 font-bold uppercase tracking-wider">
                                        Active Plan
                                    </p>
                                    <h2 className="text-2xl font-black text-white mt-0.5">
                                        {trial.isTrial ? "14-Day Free Trial" : "Store Professional"}
                                    </h2>
                                </div>
                                <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-xs font-black">
                                    {trial.isExpired ? "Expired" : "Active"}
                                </span>
                            </div>

                            <div className="space-y-2 text-xs sm:text-sm text-slate-200">
                                <p className="flex items-center gap-2">
                                    <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                                    <span>Unlimited products & digital menu catalog</span>
                                </p>
                                <p className="flex items-center gap-2">
                                    <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                                    <span>Direct WhatsApp orders for your customers</span>
                                </p>
                                <p className="flex items-center gap-2">
                                    <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                                    <span>Print-ready QR stand generator</span>
                                </p>
                            </div>

                            <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
                                <button
                                    type="button"
                                    onClick={() => setShowUpgradeModal(true)}
                                    className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-slate-950 font-black text-xs sm:text-sm transition-all shadow-md shadow-amber-500/20 active:scale-95 cursor-pointer flex items-center justify-center gap-2"
                                >
                                    <Sparkles className="w-4 h-4" />
                                    <span>Upgrade to Store Pro</span>
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* ── QR CODE DOWNLOAD MODAL ── */}
            {showScannerModal && (
                <DownloadScanner
                    isOpen={showScannerModal}
                    onClose={() => setShowScannerModal(false)}
                    shopProfile={shopProfile}
                    products={products}
                    userId={shopProfile?.userId}
                    onUpgradeClick={() => {
                        setShowScannerModal(false)
                        setShowUpgradeModal(true)
                    }}
                />
            )}
        </div>
    )
}
