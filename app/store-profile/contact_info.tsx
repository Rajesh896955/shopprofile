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
import { BusinessInfoTab, InstagramIcon, FacebookIcon, YouTubeIcon, LinkedInIcon } from "./business-info-tab"
import { OpeningHoursTab } from "./opening-hours-tab"
import { StoreProductsTab } from "./store-products-tab"

// Re-export social media icons and tabs for full backward compatibility
export { InstagramIcon, FacebookIcon, YouTubeIcon, LinkedInIcon }
export { BusinessInfoTab } from "./business-info-tab"
export { OpeningHoursTab } from "./opening-hours-tab"
export { StoreProductsTab } from "./store-products-tab"

export interface ContactInfoFormProps {
    shopProfile: ShopProfile | null
    lang: "en" | "de"
    t: (typeof TEXTS)["en"]
    onBack: () => void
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

export const ContactInfoForm: React.FC<ContactInfoFormProps> = ({
    shopProfile,
    lang,
    t,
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

    // Tab advancing handlers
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

    return (
        <div className="w-full space-y-3 sm:space-y-4">
            {/* ── MOBILE 4 HORIZONTAL TABS BAR ── */}
            <div className="md:hidden bg-white rounded-full p-1.5 border border-slate-200/90 shadow-2xs flex items-center justify-between gap-1 w-full">
                <button
                    type="button"
                    onClick={() => setActiveTab("business-info")}
                    className={`transition-all cursor-pointer ${activeTab === "business-info"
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
                    className={`transition-all cursor-pointer ${activeTab === "opening-hours"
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
                    className={`transition-all cursor-pointer ${activeTab === "store-images"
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
                    className={`transition-all cursor-pointer ${activeTab === "product-details"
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
                    className={`flex-1 px-4 md:px-5 py-3 rounded-xl font-bold text-xs md:text-sm flex items-center justify-center gap-2.5 transition-all cursor-pointer ${activeTab === "business-info"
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
                    className={`flex-1 px-4 md:px-5 py-3 rounded-xl font-bold text-xs md:text-sm flex items-center justify-center gap-2.5 transition-all cursor-pointer ${activeTab === "opening-hours"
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
                    className={`flex-1 px-4 md:px-5 py-3 rounded-xl font-bold text-xs md:text-sm flex items-center justify-center gap-2.5 transition-all cursor-pointer ${activeTab === "store-images"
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
                    className={`flex-1 px-4 md:px-5 py-3 rounded-xl font-bold text-xs md:text-sm flex items-center justify-center gap-2.5 transition-all cursor-pointer ${activeTab === "product-details"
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

export default ContactInfoForm