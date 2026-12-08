"use client"

import React from "react"
import {
    Building2,
    Clock,
    Image as ImageIcon,
    Boxes,
    Package
} from "lucide-react"
import {
    OpeningHourItem,
    ShopProfile,
    SocialLinks,
    ProductCategory,
    ProductItem,
    ProductFormData,
    StoreProfileTab,
    TEXTS
} from "./types"
import { BusinessInfoTab } from "./business-info-tab"
import { OpeningHoursTab } from "./opening-hours-tab"
import { StoreProductsTab } from "./store-products-tab"
import { WelcomeScreen } from "./welcome_screen"
import { ContactInfoForm } from "./contact_info"

export interface CreateStoreViewProps {
    shopProfile: ShopProfile | null
    lang: "en" | "de"
    t: (typeof TEXTS)["en"]
    onBack?: () => void
    onStart?: () => void
    businessName: string
    setBusinessName: (val: string) => void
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
    websiteUrl: string
    setWebsiteUrl: (val: string) => void
    socialMedia: SocialLinks
    setSocialMedia: React.Dispatch<React.SetStateAction<SocialLinks>>
    activeSocialTab: string | null
    setActiveSocialTab: (tab: string | null) => void
    openingHours: OpeningHourItem[]
    handleToggleStatus: (id: string) => void
    handleChangeTime: (id: string, field: "from" | "to", value: string) => void
    handleDeleteOpeningHour: (id: string) => void
    handleAddOpeningHourSlot: () => void
    handleSaveBusinessInfo: (e: React.FormEvent) => Promise<void>
    isSavingProfile: boolean
    image: string[]
    handleStoreImageUpload: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void>
    handleRemoveStoreImage: (index?: number) => void
    isStoreNameDuplicate?: boolean
    storePhotos?: string[]
    handleStorePhotosUpload?: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void>
    handleRemoveStorePhoto?: (index: number) => void
    setOpeningHours?: React.Dispatch<React.SetStateAction<OpeningHourItem[]>>

    // ── Tab state & controls ──
    activeTab: StoreProfileTab
    setActiveTab: (tab: StoreProfileTab) => void

    // ── Category & Product Props ──
    categories: ProductCategory[]
    setCategories: React.Dispatch<React.SetStateAction<ProductCategory[]>>
    products: ProductItem[]
    setProducts: React.Dispatch<React.SetStateAction<ProductItem[]>>
    handleAddCategoryName: (name: string) => Promise<void>
    handleDeleteCategory: (catId: string, catName: string) => Promise<void> | void
    productFormData: ProductFormData
    setProductFormData: React.Dispatch<React.SetStateAction<ProductFormData>>
    handleProductImageUpload: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void>
    handleSaveProductDirectly: (e?: React.FormEvent) => Promise<void>
    handleDeleteProduct: (prodId: string, name?: string) => Promise<void> | void
    isSavingProduct: boolean
    onNavigateToProducts?: () => void
    onOpenLiveShop?: () => void
}

export const CreateStoreView: React.FC<CreateStoreViewProps> = ({
    shopProfile,
    lang,
    t,
    onBack,
    onStart,
    businessName,
    setBusinessName,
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
    websiteUrl,
    setWebsiteUrl,
    socialMedia,
    setSocialMedia,
    activeSocialTab,
    setActiveSocialTab,
    openingHours,
    handleToggleStatus,
    handleChangeTime,
    handleDeleteOpeningHour,
    handleAddOpeningHourSlot,
    handleSaveBusinessInfo,
    isSavingProfile,
    image,
    handleStoreImageUpload,
    handleRemoveStoreImage,
    isStoreNameDuplicate = false,
    storePhotos = [],
    handleStorePhotosUpload,
    handleRemoveStorePhoto,
    setOpeningHours,
    activeTab,
    setActiveTab,
    categories,
    products,
    handleAddCategoryName,
    handleDeleteCategory,
    productFormData,
    setProductFormData,
    handleProductImageUpload,
    handleSaveProductDirectly,
    handleDeleteProduct,
    isSavingProduct,
    onNavigateToProducts,
    onOpenLiveShop
}) => {
    const handleApplySameHoursAllDays = () => {
        const mondaySlot = openingHours.find((s) => s.id === "mon") || openingHours[0]
        if (!mondaySlot) return
        if (setOpeningHours) {
            setOpeningHours((prev) =>
                prev.map((slot) => {
                    if (slot.id === "sun") return slot
                    return {
                        ...slot,
                        status: mondaySlot.status,
                        from: mondaySlot.from,
                        to: mondaySlot.to
                    }
                })
            )
        }
    }

    // Step advancement handlers
    const onBusinessInfoSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        await handleSaveBusinessInfo(e)
        setActiveTab("opening-hours")
    }

    const onOpeningHoursSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        await handleSaveBusinessInfo(e)
        setActiveTab("store-images")
    }

    const onStoreImagesSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        await handleSaveBusinessInfo(e)
        setActiveTab("product-details")
    }

    const getStepSubtitle = () => {
        switch (activeTab) {
            case "business-info":
                return "Step 1 of 4 · Add Business Information"
            case "opening-hours":
                return "Step 2 of 4 · Add your opening hours"
            case "store-images":
                return "Step 3 of 4 · Upload Store Image"
            case "product-details":
                return "Step 4 of 4 · Add Product Details"
            default:
                return "Step 1 of 4 · Add Business Information"
        }
    }

    return (
        <div className="w-full space-y-3 sm:space-y-4">
            {/* ── TOP HEADER BANNER (ROYAL BLUE CREATE STORE PROFILE) ── */}
            <div className="w-full">
                {/* ── MOBILE BANNER (< md) ── */}
                <div className="md:hidden bg-gradient-to-r from-[#1956DB] via-[#1E62F5] to-[#2563EB] text-white rounded-2xl px-4.5 py-3 shadow-md relative overflow-hidden">
                    <h1 className="text-base font-black text-white tracking-tight">
                        Create Store Profile
                    </h1>
                    <p className="text-xs text-blue-100/90 font-medium mt-0.5">
                        {getStepSubtitle()}
                    </p>
                </div>

                {/* ── TABLET & DESKTOP BANNER (>= md) ── */}
                <div className="hidden md:flex items-center justify-between bg-gradient-to-r from-[#114CD4] via-[#155DF0] to-[#1E66FF] text-white rounded-3xl p-6 md:p-8 xl:p-9 shadow-md relative overflow-hidden">
                    {/* Background decorative glows */}
                    <div className="absolute top-0 right-1/4 w-80 h-80 bg-blue-400/20 rounded-full blur-3xl pointer-events-none" />
                    <div className="absolute bottom-0 left-1/3 w-64 h-64 bg-indigo-500/15 rounded-full blur-2xl pointer-events-none" />

                    <div className="relative z-10 max-w-xl">
                        <span className="bg-white/20 text-white rounded-full px-3.5 py-1 text-xs font-semibold inline-block mb-3 backdrop-blur-xs">
                            Interactive Digital profile
                        </span>
                        <h1 className="text-2xl md:text-3xl xl:text-4xl font-black text-white tracking-tight leading-tight mb-2">
                            Create Store Profile
                        </h1>
                        <p className="text-blue-100/90 text-xs sm:text-sm leading-relaxed mb-5 font-normal">
                            Set up your shop profile with business address, phone, email, and opening hours. Then organize categories, upload products and showcase your digital menu.
                        </p>
                        <button
                            type="button"
                            onClick={onStart || (() => setActiveTab("business-info"))}
                            className="bg-white hover:bg-slate-50 text-slate-900 font-bold px-4 py-2 rounded-full text-xs shadow-sm transition-all cursor-pointer active:scale-95"
                        >
                            Create Your Profile
                        </button>
                    </div>

                    {/* Right: Floating 3D QR Code Card */}
                    <div className="relative z-10 hidden md:flex items-center justify-center shrink-0 pr-4">
                        <div className="w-40 h-48 bg-gradient-to-b from-[#2E7BFB] to-[#1762EB] rounded-2xl p-3.5 shadow-2xl border border-white/20 rotate-3 flex flex-col items-center justify-between transform hover:rotate-0 transition-transform duration-300">
                            {/* White QR Code Square */}
                            <div className="w-28 h-28 bg-white rounded-xl p-2 shadow-inner flex items-center justify-center">
                                <svg viewBox="0 0 100 100" className="w-full h-full text-slate-900" fill="currentColor">
                                    <rect x="10" y="10" width="30" height="30" rx="3" fill="#0A2540" />
                                    <rect x="16" y="16" width="18" height="18" rx="2" fill="white" />
                                    <rect x="21" y="21" width="8" height="8" rx="1" fill="#0A2540" />
                                    <rect x="60" y="10" width="30" height="30" rx="3" fill="#0A2540" />
                                    <rect x="66" y="16" width="18" height="18" rx="2" fill="white" />
                                    <rect x="71" y="21" width="8" height="8" rx="1" fill="#0A2540" />
                                    <rect x="10" y="60" width="30" height="30" rx="3" fill="#0A2540" />
                                    <rect x="16" y="66" width="18" height="18" rx="2" fill="white" />
                                    <rect x="21" y="71" width="8" height="8" rx="1" fill="#0A2540" />
                                    <rect x="46" y="14" width="8" height="8" rx="1" fill="#0A2540" />
                                    <rect x="46" y="30" width="8" height="8" rx="1" fill="#0A2540" />
                                    <rect x="14" y="46" width="8" height="8" rx="1" fill="#0A2540" />
                                    <rect x="30" y="46" width="8" height="8" rx="1" fill="#0A2540" />
                                    <rect x="46" y="46" width="8" height="8" rx="1" fill="#0A2540" />
                                    <rect x="60" y="46" width="8" height="8" rx="1" fill="#0A2540" />
                                    <rect x="76" y="46" width="8" height="8" rx="1" fill="#0A2540" />
                                    <rect x="46" y="62" width="8" height="8" rx="1" fill="#0A2540" />
                                    <rect x="62" y="62" width="14" height="8" rx="1" fill="#0A2540" />
                                    <rect x="46" y="78" width="14" height="8" rx="1" fill="#0A2540" />
                                    <rect x="70" y="78" width="14" height="8" rx="1" fill="#0A2540" />
                                </svg>
                            </div>
                            {/* Two horizontal accent lines */}
                            <div className="w-full space-y-1.5 px-2">
                                <div className="h-1.5 bg-blue-100/50 rounded-full w-4/5 mx-auto" />
                                <div className="h-1.5 bg-blue-100/30 rounded-full w-3/5 mx-auto" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* ── MOBILE 4 HORIZONTAL TABS BAR ── */}
            <div className="md:hidden bg-white rounded-full p-1.5 border border-slate-200/90 shadow-2xs flex items-center justify-between gap-1 w-full">
                <button
                    type="button"
                    onClick={() => setActiveTab("business-info")}
                    className={`transition-all cursor-pointer ${
                        activeTab === "business-info"
                            ? "bg-[#0B1A48] text-white px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-full font-bold text-xs sm:text-sm flex items-center gap-1.5 sm:gap-2 shadow-xs"
                            : "w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-slate-500 hover:text-slate-800 hover:bg-slate-100 shrink-0"
                    }`}
                    title="Business Info"
                >
                    <Building2 className="w-4 h-4 shrink-0" />
                    {activeTab === "business-info" && (
                        <span className="truncate">Business Info</span>
                    )}
                </button>

                <button
                    type="button"
                    onClick={() => setActiveTab("opening-hours")}
                    className={`transition-all cursor-pointer ${
                        activeTab === "opening-hours"
                            ? "bg-[#0B1A48] text-white px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-full font-bold text-xs sm:text-sm flex items-center gap-1.5 sm:gap-2 shadow-xs"
                            : "w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-slate-500 hover:text-slate-800 hover:bg-slate-100 shrink-0"
                    }`}
                    title="Opening Hours"
                >
                    <Clock className="w-4 h-4 shrink-0" />
                    {activeTab === "opening-hours" && (
                        <span className="truncate">Opening Hours</span>
                    )}
                </button>

                <button
                    type="button"
                    onClick={() => setActiveTab("store-images")}
                    className={`transition-all cursor-pointer ${
                        activeTab === "store-images"
                            ? "bg-[#0B1A48] text-white px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-full font-bold text-xs sm:text-sm flex items-center gap-1.5 sm:gap-2 shadow-xs"
                            : "w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-slate-500 hover:text-slate-800 hover:bg-slate-100 shrink-0"
                    }`}
                    title="Store Images"
                >
                    <ImageIcon className="w-4 h-4 shrink-0" />
                    {activeTab === "store-images" && (
                        <span className="truncate">Store Images</span>
                    )}
                </button>

                <button
                    type="button"
                    onClick={() => setActiveTab("product-details")}
                    className={`transition-all cursor-pointer ${
                        activeTab === "product-details"
                            ? "bg-[#0B1A48] text-white px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-full font-bold text-xs sm:text-sm flex items-center gap-1.5 sm:gap-2 shadow-xs"
                            : "w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-slate-500 hover:text-slate-800 hover:bg-slate-100 shrink-0"
                    }`}
                    title="Product Details"
                >
                    <Boxes className="w-4 h-4 shrink-0" />
                    {activeTab === "product-details" && (
                        <span className="truncate">Product Details</span>
                    )}
                </button>
            </div>

            {/* ── TABLET & DESKTOP 4 HORIZONTAL TABS BAR ── */}
            <div className="hidden md:flex bg-white rounded-2xl p-1.5 border border-slate-200/90 shadow-2xs items-center gap-2 w-full">
                <button
                    type="button"
                    onClick={() => setActiveTab("business-info")}
                    className={`flex-1 px-4 md:px-5 py-3 rounded-xl font-bold text-xs md:text-sm flex items-center justify-center gap-2.5 transition-all cursor-pointer ${
                        activeTab === "business-info"
                            ? "bg-[#155DF0] text-white shadow-xs"
                            : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                    }`}
                >
                    <Building2 className={`w-4 h-4 shrink-0 ${activeTab === "business-info" ? "text-white" : "text-slate-400"}`} />
                    <span>Business Information</span>
                </button>

                <button
                    type="button"
                    onClick={() => setActiveTab("opening-hours")}
                    className={`flex-1 px-4 md:px-5 py-3 rounded-xl font-bold text-xs md:text-sm flex items-center justify-center gap-2.5 transition-all cursor-pointer ${
                        activeTab === "opening-hours"
                            ? "bg-[#155DF0] text-white shadow-xs"
                            : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                    }`}
                >
                    <Clock className={`w-4 h-4 shrink-0 ${activeTab === "opening-hours" ? "text-white" : "text-slate-400"}`} />
                    <span>Opening Hours</span>
                </button>

                <button
                    type="button"
                    onClick={() => setActiveTab("store-images")}
                    className={`flex-1 px-4 md:px-5 py-3 rounded-xl font-bold text-xs md:text-sm flex items-center justify-center gap-2.5 transition-all cursor-pointer ${
                        activeTab === "store-images"
                            ? "bg-[#155DF0] text-white shadow-xs"
                            : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                    }`}
                >
                    <ImageIcon className={`w-4 h-4 shrink-0 ${activeTab === "store-images" ? "text-white" : "text-slate-400"}`} />
                    <span>Store Images</span>
                </button>

                <button
                    type="button"
                    onClick={() => setActiveTab("product-details")}
                    className={`flex-1 px-4 md:px-5 py-3 rounded-xl font-bold text-xs md:text-sm flex items-center justify-center gap-2.5 transition-all cursor-pointer ${
                        activeTab === "product-details"
                            ? "bg-[#155DF0] text-white shadow-xs"
                            : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                    }`}
                >
                    <Package className={`w-4 h-4 shrink-0 ${activeTab === "product-details" ? "text-white" : "text-slate-400"}`} />
                    <span>Product Details</span>
                </button>
            </div>

            {/* ── TAB 1: BUSINESS INFORMATION ── */}
            {activeTab === "business-info" && (
                <BusinessInfoTab
                    lang={lang}
                    t={t}
                    businessName={businessName}
                    setBusinessName={setBusinessName}
                    isStoreNameDuplicate={isStoreNameDuplicate}
                    businessAddress={businessAddress}
                    setBusinessAddress={setBusinessAddress}
                    postalCode={postalCode}
                    setPostalCode={setPostalCode}
                    city={city}
                    setCity={setCity}
                    country={country}
                    setCountry={setCountry}
                    businessPhone={businessPhone}
                    setBusinessPhone={setBusinessPhone}
                    businessEmail={businessEmail}
                    setBusinessEmail={setBusinessEmail}
                    socialMedia={socialMedia}
                    setSocialMedia={setSocialMedia}
                    activeSocialTab={activeSocialTab}
                    setActiveSocialTab={setActiveSocialTab}
                    websiteUrl={websiteUrl}
                    setWebsiteUrl={setWebsiteUrl}
                    isSavingProfile={isSavingProfile}
                    onBusinessInfoSubmit={onBusinessInfoSubmit}
                />
            )}

            {/* ── TAB 2: OPENING HOURS ── */}
            {activeTab === "opening-hours" && (
                <OpeningHoursTab
                    lang={lang}
                    t={t}
                    openingHours={openingHours}
                    handleToggleStatus={handleToggleStatus}
                    handleChangeTime={handleChangeTime}
                    handleDeleteOpeningHour={handleDeleteOpeningHour}
                    handleAddOpeningHourSlot={handleAddOpeningHourSlot}
                    handleApplySameHoursAllDays={handleApplySameHoursAllDays}
                    isSavingProfile={isSavingProfile}
                    onOpeningHoursSubmit={onOpeningHoursSubmit}
                />
            )}

            {/* ── TAB 3 (STORE IMAGES) & TAB 4 (PRODUCT DETAILS) ── */}
            {(activeTab === "store-images" || activeTab === "product-details") && (
                <StoreProductsTab
                    activeTab={activeTab}
                    setActiveTab={setActiveTab}
                    lang={lang}
                    t={t}
                    image={image}
                    handleStoreImageUpload={handleStoreImageUpload}
                    handleRemoveStoreImage={handleRemoveStoreImage}
                    storePhotos={storePhotos}
                    handleStorePhotosUpload={handleStorePhotosUpload}
                    handleRemoveStorePhoto={handleRemoveStorePhoto}
                    categories={categories}
                    products={products}
                    handleAddCategoryName={handleAddCategoryName}
                    handleDeleteCategory={handleDeleteCategory}
                    productFormData={productFormData}
                    setProductFormData={setProductFormData}
                    handleProductImageUpload={handleProductImageUpload}
                    handleSaveProductDirectly={handleSaveProductDirectly}
                    handleDeleteProduct={handleDeleteProduct}
                    isSavingProduct={isSavingProduct}
                    isSavingProfile={isSavingProfile}
                    onStoreImagesSubmit={onStoreImagesSubmit}
                    onNavigateToProducts={onNavigateToProducts}
                />
            )}
        </div>
    )
}

// Re-export components for backward compatibility
export { WelcomeScreen } from "./welcome_screen"
export { ContactInfoForm } from "./contact_info"
export default CreateStoreView