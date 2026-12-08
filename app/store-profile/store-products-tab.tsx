"use client"

import React, { useRef, useState, useEffect } from "react"
import {
    Plus,
    Trash2,
    Loader2,
    Upload,
    ArrowLeft,
    ArrowRight,
    Store,
    Boxes,
    Check,
    X
} from "lucide-react"
import {
    StoreProfileTab,
    ProductCategory,
    ProductItem,
    ProductFormData,
    TEXTS
} from "./types"
import { PhotoSourceModal } from "./photo-source-modal"
import { CameraCaptureModal } from "./camera-capture-modal"
import { ProductAddedSuccess } from "./product-added-success"

export interface StoreProductsTabProps {
    activeTab: StoreProfileTab
    setActiveTab: (tab: StoreProfileTab) => void
    lang: "en" | "de"
    t: (typeof TEXTS)["en"]
    image: string[]
    handleStoreImageUpload: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void>
    handleRemoveStoreImage: (index?: number) => void
    storePhotos?: string[]
    handleStorePhotosUpload?: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void>
    handleRemoveStorePhoto?: (index: number) => void
    categories: ProductCategory[]
    products: ProductItem[]
    handleAddCategoryName: (name: string) => Promise<void>
    handleDeleteCategory: (catId: string, catName: string) => Promise<void> | void
    productFormData: ProductFormData
    setProductFormData: React.Dispatch<React.SetStateAction<ProductFormData>>
    handleProductImageUpload: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void>
    handleSaveProductDirectly: (e?: React.FormEvent) => Promise<void>
    handleDeleteProduct: (prodId: string, name?: string) => Promise<void> | void
    isSavingProduct: boolean
    isSavingProfile: boolean
    onStoreImagesSubmit: (e: React.FormEvent) => Promise<void>
    onNavigateToProducts?: () => void
}

export const StoreProductsTab: React.FC<StoreProductsTabProps> = ({
    activeTab,
    setActiveTab,
    lang,
    t,
    image,
    handleStoreImageUpload,
    handleRemoveStoreImage,
    storePhotos = [],
    handleStorePhotosUpload,
    handleRemoveStorePhoto,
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
    isSavingProfile,
    onStoreImagesSubmit,
    onNavigateToProducts
}) => {
    const bannerInputRef = useRef<HTMLInputElement | null>(null)
    const storePhotosInputRef = useRef<HTMLInputElement | null>(null)
    const productPhotoInputRef = useRef<HTMLInputElement | null>(null)

    // Modals and refs for 3-option photo selection (Camera, Gallery, Files)
    const [showProductPhotoModal, setShowProductPhotoModal] = useState<boolean>(false)
    const [showStorePhotosModal, setShowStorePhotosModal] = useState<boolean>(false)
    const [showProductCameraModal, setShowProductCameraModal] = useState<boolean>(false)
    const [showStoreCameraModal, setShowStoreCameraModal] = useState<boolean>(false)

    const productCameraInputRef = useRef<HTMLInputElement | null>(null)
    const productGalleryInputRef = useRef<HTMLInputElement | null>(null)
    const productFileInputRef = useRef<HTMLInputElement | null>(null)

    const storeCameraInputRef = useRef<HTMLInputElement | null>(null)
    const storeGalleryInputRef = useRef<HTMLInputElement | null>(null)
    const storeFileInputRef = useRef<HTMLInputElement | null>(null)

    const triggerInput = (ref: React.RefObject<HTMLInputElement | null>) => {
        if (ref.current) {
            ref.current.value = ""
            ref.current.click()
        }
    }

    const handleCameraFileCaptured = (
        file: File,
        handler?: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void> | void
    ) => {
        if (!handler) return
        const dt = new DataTransfer()
        dt.items.add(file)
        const syntheticEvent = {
            target: { files: dt.files, value: "" },
            currentTarget: { files: dt.files, value: "" }
        } as unknown as React.ChangeEvent<HTMLInputElement>
        handler(syntheticEvent)
    }

    // Wizard Step in Tab 4 (1: Add Category, 2: Add Product, 3: Product Added Success)
    const [productStep, setProductStep] = useState<1 | 2 | 3>(products && products.length > 0 ? 2 : 1)
    const [lastAddedProduct, setLastAddedProduct] = useState<ProductItem | null>(null)
    const [newCategoryInput, setNewCategoryInput] = useState("")

    const onSaveProductAndShowSuccess = async (e?: React.FormEvent) => {
        if (!productFormData.name.trim()) return
        const currentSnapshot: ProductItem = {
            id: "prod-" + Date.now(),
            name: productFormData.name.trim(),
            price: productFormData.price.trim() || "€0.00",
            categoryName: productFormData.categoryName || (categories.length > 1 ? categories[1].name : "General"),
            images: productFormData.images && productFormData.images.length > 0 ? [...productFormData.images] : [],
            quantity: productFormData.quantity || "",
            description: productFormData.description || ""
        }

        try {
            await handleSaveProductDirectly(e)
            setLastAddedProduct(currentSnapshot)
            setProductStep(3)
        } catch (err) {
            console.error("Error saving product:", err)
        }
    }

    const handleFinishAndPublish = async () => {
        if (productFormData.name.trim()) {
            try {
                await handleSaveProductDirectly()
            } catch (err) {
                console.error("Auto-saving product before finish:", err)
            }
        }
        if (typeof window !== "undefined") {
            try {
                localStorage.setItem("diiconnect_store_view_mode", "catalog-table")
            } catch { }
        }
        if (onNavigateToProducts) {
            onNavigateToProducts()
        } else {
            setActiveTab("product-details")
        }
    }

    useEffect(() => {
        if (products && products.length > 0 && productStep === 1 && !newCategoryInput) {
            setProductStep(2)
        }
    }, [products?.length])

    // Quick add category chips suggestions
    const quickAddSuggestions = ["Sweets", "Snacks", "Main Course", "Beverages", "Desserts"]

    // Handle adding category from text input (Ultra-fast instant submission)
    const onAddCategorySubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        const trimmed = newCategoryInput.trim()
        if (!trimmed) return
        setNewCategoryInput("")
        handleAddCategoryName(trimmed)
    }

    // Filtered categories (excluding dummy 'cat-all' for the wizard)
    const displayCategories = categories.filter((c) => c.id !== "cat-all" && c.name?.toLowerCase() !== "all products")

    return (
        <div className="space-y-4">
            {/* Hidden Inputs for Banner and Store Photos */}
            <input
                ref={bannerInputRef}
                type="file"
                accept="image/*"
                onChange={handleStoreImageUpload}
                className="hidden"
            />
            <input
                ref={storePhotosInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleStorePhotosUpload}
                className="hidden"
            />
            <input
                ref={storeCameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleStorePhotosUpload}
                className="hidden"
            />
            <input
                ref={storeGalleryInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleStorePhotosUpload}
                className="hidden"
            />
            <input
                ref={storeFileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleStorePhotosUpload}
                className="hidden"
            />

            {/* ── TAB 3 CONTENT: STORE IMAGES ── */}
            {activeTab === "store-images" && (
                <form onSubmit={onStoreImagesSubmit} className="space-y-3">
                    {/* MOBILE VIEW */}
                    <div className="md:hidden space-y-3">
                        <div className="bg-white border border-slate-200/90 rounded-3xl p-4 sm:p-7 shadow-2xs space-y-4">
                            <div className="flex items-center justify-between pb-1">
                                <h3 className="text-base sm:text-lg font-black text-slate-900">
                                    Upload Store Images
                                </h3>
                                <span className="text-xs font-bold text-slate-400">
                                    Optional
                                </span>
                            </div>

                            {/* Large Dashed Dropzone */}
                            <div
                                onClick={() => setShowStorePhotosModal(true)}
                                className="border-2 border-dashed border-blue-200 hover:border-[#0052FF] bg-[#F4F8FF] hover:bg-blue-50/50 rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all group"
                            >
                                <div className="w-12 h-12 rounded-full bg-white shadow-2xs text-[#2563EB] flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                                    <Upload className="w-5 h-5" />
                                </div>
                                <p className="text-sm font-bold text-slate-900">
                                    Tap to upload photos
                                </p>
                                <p className="text-xs text-slate-400 font-medium mt-1 mb-4">
                                    PNG, JPG, WEBP • Max. 5 MB (Storefront, Interior, Menu)
                                </p>
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation()
                                        setShowStorePhotosModal(true)
                                    }}
                                    className="bg-[#2563EB] hover:bg-blue-600 text-white font-bold text-xs py-2.5 px-6 rounded-full shadow-xs cursor-pointer"
                                >
                                    Choose photos
                                </button>
                            </div>

                            {/* Tags section */}
                            <div className="text-left pt-1">
                                <p className="text-xs font-bold text-slate-800 mb-2">
                                    Good photos to add
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    <span className="bg-[#EEF4FF] text-slate-700 text-xs font-semibold px-4 py-2 rounded-full">
                                        Storefront
                                    </span>
                                    <span className="bg-[#EEF4FF] text-slate-700 text-xs font-semibold px-4 py-2 rounded-full">
                                        Interior
                                    </span>
                                    <span className="bg-[#EEF4FF] text-slate-700 text-xs font-semibold px-4 py-2 rounded-full">
                                        Menu
                                    </span>
                                </div>
                            </div>

                            {/* Preview grid */}
                            {storePhotos.length > 0 && (
                                <div className="grid grid-cols-3 gap-2.5 pt-2">
                                    {storePhotos.map((photoUrl, idx) => (
                                        <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-slate-200 group">
                                            <img src={photoUrl} alt="Store photo" className="w-full h-full object-cover" />
                                            {handleRemoveStorePhoto && (
                                                <button
                                                    type="button"
                                                    onClick={() => handleRemoveStorePhoto(idx)}
                                                    className="absolute top-1 right-1 p-1 rounded-full bg-rose-600 text-white shadow-xs cursor-pointer"
                                                >
                                                    <X className="w-3 h-3" />
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}

                            <p className="text-xs text-slate-400 font-medium text-center pt-2">
                                Photos are optional. You can add them later.
                            </p>
                        </div>

                        {/* Mobile Bottom Navigation */}
                        <div className="flex items-center justify-between gap-3 pt-1">
                            <button
                                type="button"
                                onClick={() => setActiveTab("opening-hours")}
                                className="py-3.5 px-6 rounded-full border border-blue-200 bg-white hover:bg-slate-50 text-[#0052FF] font-bold text-xs sm:text-sm transition-all inline-flex items-center gap-1.5 cursor-pointer active:scale-95 shadow-2xs"
                            >
                                <ArrowLeft className="w-4 h-4" />
                                <span>Back</span>
                            </button>

                            <button
                                type="submit"
                                disabled={isSavingProfile}
                                className="flex-1 py-3.5 px-6 rounded-full bg-[#2563EB] hover:bg-blue-600 active:bg-blue-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-blue-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98 disabled:opacity-50"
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
                    </div>

                    {/* TABLET & DESKTOP VIEW */}
                    <div className="hidden md:block space-y-4">
                        <div className="bg-white border border-slate-200/90 rounded-3xl p-6 lg:p-8 shadow-2xs space-y-4">
                            <div className="flex items-center justify-between pb-1 border-b border-slate-100/60">
                                <h3 className="text-base font-black text-slate-900">
                                    Upload Store Images
                                </h3>
                                <span className="text-xs font-semibold text-slate-400">
                                    Optional
                                </span>
                            </div>

                            {/* Dropzone */}
                            <div
                                onClick={() => setShowStorePhotosModal(true)}
                                className="border-2 border-dashed border-blue-200 hover:border-[#0052FF] bg-[#F4F8FF]/50 hover:bg-[#EEF4FF] rounded-2xl p-12 lg:p-14 text-center flex flex-col items-center justify-center cursor-pointer transition-all group my-2"
                            >
                                <div className="w-12 h-12 rounded-2xl bg-[#EEF4FF] text-[#0052FF] flex items-center justify-center mb-3.5 shadow-2xs group-hover:scale-105 transition-transform">
                                    <Upload className="w-6 h-6 text-[#0052FF]" />
                                </div>
                                <p className="text-sm font-bold text-slate-800">
                                    Click or drag photos here to upload
                                </p>
                                <p className="text-xs text-slate-400 font-medium mt-1">
                                    PNG, JPG, WEBP • Max. 5 MB (Storefront, Interior, Menu)
                                </p>
                            </div>

                            {/* Photos Preview */}
                            {Array.from(new Set([...(image || []), ...(storePhotos || [])])).length > 0 && (
                                <div className="grid grid-cols-3 lg:grid-cols-4 gap-3 pt-2">
                                    {Array.from(new Set([...(image || []), ...(storePhotos || [])])).map((photo, idx) => (
                                        <div key={idx} className="relative rounded-xl overflow-hidden aspect-[4/3] bg-slate-100 group border border-slate-200 shadow-2xs">
                                            <img src={photo} alt={`Photo ${idx + 1}`} className="w-full h-full object-cover" />
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    const sIdx = storePhotos.indexOf(photo)
                                                    if (sIdx !== -1 && handleRemoveStorePhoto) {
                                                        handleRemoveStorePhoto(sIdx)
                                                    } else if (handleRemoveStoreImage) {
                                                        handleRemoveStoreImage()
                                                    }
                                                }}
                                                className="absolute top-1.5 right-1.5 p-1 rounded-md bg-rose-600 text-white hover:bg-rose-700 shadow-sm transition-colors cursor-pointer"
                                            >
                                                <X className="w-3 h-3" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Save & Continue Button */}
                        <div className="flex justify-end pt-1">
                            <button
                                type="submit"
                                disabled={isSavingProfile}
                                className="px-8 py-3.5 rounded-full bg-[#2563EB] hover:bg-blue-600 active:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98 disabled:opacity-50"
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
                    </div>
                </form>
            )}

            {/* ── TAB 4 CONTENT: PRODUCT DETAILS ── */}
            {activeTab === "product-details" && (
                <div className="bg-white border border-slate-200/90 rounded-3xl p-4 sm:p-8 lg:p-9 shadow-2xs space-y-5 sm:space-y-6">
                    {/* Stepper Bar: (1) Add Category ————— (2) Add Product */}
                    {productStep < 3 && (
                        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                            <div className="flex items-center gap-3 sm:gap-4">
                                <button
                                    type="button"
                                    onClick={() => setProductStep(1)}
                                    className={`flex items-center gap-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${productStep === 1 ? "text-[#0052FF]" : "text-slate-600 hover:text-slate-900"
                                        }`}
                                >
                                    <span
                                        className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black ${productStep === 1
                                            ? "bg-[#0052FF] text-white"
                                            : productStep > 1
                                                ? "bg-emerald-500 text-white"
                                                : "bg-slate-100 text-slate-500"
                                            }`}
                                    >
                                        {productStep > 1 ? "✓" : "1"}
                                    </span>
                                    <span>Add Category</span>
                                </button>

                                <div className="w-10 sm:w-20 h-0.5 bg-slate-200 rounded-full">
                                    <div className={`h-full bg-[#0052FF] rounded-full transition-all duration-300 ${productStep === 2 ? "w-full" : "w-0"}`} />
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setProductStep(2)}
                                    className={`flex items-center gap-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${productStep === 2 ? "text-[#0052FF]" : "text-slate-400 hover:text-slate-600"
                                        }`}
                                >
                                    <span
                                        className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black ${productStep === 2 ? "bg-[#0052FF] text-white" : "bg-slate-100 text-slate-400"
                                            }`}
                                    >
                                        2
                                    </span>
                                    <span>Add Product</span>
                                </button>
                            </div>

                            <span className="text-xs font-bold text-slate-400">
                                Step {productStep} of 2
                            </span>
                        </div>
                    )}

                    {/* ── STEP 1: ADD CATEGORY ── */}
                    {productStep === 1 && (
                        <div className="space-y-6 animate-in fade-in duration-200">
                            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8">
                                <div className="md:col-span-7 space-y-4">
                                    <div>
                                        <h3 className="text-base sm:text-lg font-black text-[#0A2540]">
                                            Create a category
                                        </h3>
                                        <p className="text-xs text-slate-500 font-medium mt-0.5">
                                            Categories help customers browse your store, e.g. Starters or Drinks.
                                        </p>
                                    </div>

                                    <form onSubmit={onAddCategorySubmit} className="space-y-2">
                                        <label className="block text-xs font-bold text-slate-700">
                                            Category Name
                                        </label>
                                        <div className="relative flex items-center">
                                            <Boxes className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                                            <input
                                                type="text"
                                                value={newCategoryInput}
                                                onChange={(e) => setNewCategoryInput(e.target.value)}
                                                placeholder="e.g. Sweets, Snacks, Beverages, Main Course"
                                                className="w-full pl-10 pr-24 py-3 text-xs sm:text-sm font-semibold text-slate-800 bg-[#EEF2F6] hover:bg-[#E5ECF4] focus:bg-white border border-slate-200/80 focus:border-[#0052FF] rounded-xl outline-none transition-all placeholder:text-slate-400 placeholder:font-normal"
                                            />
                                            <button
                                                type="submit"
                                                disabled={!newCategoryInput.trim()}
                                                className="absolute right-1.5 py-2 px-4 rounded-lg bg-[#0052FF] hover:bg-blue-600 active:bg-blue-700 text-white text-xs font-bold transition-all shadow-xs disabled:opacity-40 cursor-pointer active:scale-95 flex items-center gap-1"
                                            >
                                                <Plus className="w-3.5 h-3.5" />
                                                <span>Add</span>
                                            </button>
                                        </div>
                                    </form>

                                    {/* Quick add tags */}
                                    <div className="space-y-2 pt-1">
                                        <label className="block text-xs font-bold text-slate-500">
                                            Quick add (tap to add)
                                        </label>
                                        <div className="flex flex-wrap gap-2">
                                            {quickAddSuggestions.map((sug) => {
                                                const exists = categories.some((c) => c.name.toLowerCase() === sug.toLowerCase())
                                                return (
                                                    <button
                                                        key={sug}
                                                        type="button"
                                                        onClick={() => handleAddCategoryName(sug)}
                                                        className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${exists
                                                            ? "bg-blue-50 text-[#0052FF] border border-blue-200/70 opacity-60"
                                                            : "bg-[#EEF2F6] hover:bg-[#E2E8F0] text-slate-700"
                                                            }`}
                                                    >
                                                        <span>+ {sug}</span>
                                                    </button>
                                                )
                                            })}
                                        </div>
                                    </div>

                                    <div className="p-3.5 rounded-xl bg-blue-50/60 border border-blue-100 flex items-start gap-2.5 text-xs text-blue-900 font-medium">
                                        <span className="text-[#0052FF] font-black shrink-0">ℹ</span>
                                        <span>
                                            Add at least one category, then continue to add your products.
                                        </span>
                                    </div>
                                </div>

                                <div className="md:col-span-5 bg-slate-50/70 border border-slate-200/80 rounded-2xl p-5 space-y-3.5">
                                    <div className="flex items-center justify-between">
                                        <h4 className="text-sm font-black text-[#0A2540]">
                                            Your categories
                                        </h4>
                                        <span className="w-5 h-5 rounded-full bg-[#0052FF] text-white text-[11px] font-black flex items-center justify-center">
                                            {displayCategories.length}
                                        </span>
                                    </div>

                                    <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                                        {displayCategories.map((cat) => (
                                            <div
                                                key={cat.id}
                                                className="bg-white border border-slate-200/90 rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2 shadow-2xs group"
                                            >
                                                <div className="flex items-center gap-2">
                                                    <Check className="w-4 h-4 text-blue-500 stroke-[3]" />
                                                    <span className="text-xs sm:text-sm font-bold text-slate-800">
                                                        {cat.name}
                                                    </span>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => handleDeleteCategory(cat.id, cat.name)}
                                                    className="w-6 h-6 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center transition-colors cursor-pointer"
                                                    title="Remove category"
                                                >
                                                    <X className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                        ))}

                                        <div className="border border-dashed border-slate-300 rounded-xl py-3 px-4 text-center text-xs font-semibold text-slate-400">
                                            Next category appears here
                                        </div>
                                    </div>

                                    <p className="text-[11px] text-slate-400 font-medium">
                                        Tap ✕ to remove a category
                                    </p>
                                </div>
                            </div>

                            <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
                                <div className="flex items-center gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setActiveTab("store-images")}
                                        className="py-2.5 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-all inline-flex items-center gap-1.5 cursor-pointer active:scale-95"
                                    >
                                        <ArrowLeft className="w-3.5 h-3.5" />
                                        <span>Back</span>
                                    </button>
                                    <span className="text-xs text-slate-400 font-medium">
                                        Progress is saved automatically
                                    </span>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setProductStep(2)}
                                    className="w-full sm:w-auto py-3 px-8 bg-[#0052FF] hover:bg-blue-600 active:bg-blue-700 text-white font-bold text-sm rounded-xl shadow-md shadow-blue-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
                                >
                                    <span>Next: Add Product</span>
                                    <ArrowRight className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    )}

                    {/* ── STEP 2: ADD PRODUCT ── */}
                    {productStep === 2 && (
                        <div className="space-y-6 animate-in fade-in duration-200">
                            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8">
                                <div className="md:col-span-7 space-y-4">
                                    <div>
                                        <h3 className="text-base sm:text-lg font-black text-[#0A2540]">
                                            Add a product
                                        </h3>
                                        <p className="text-xs text-slate-500 font-medium mt-0.5">
                                            Pick a category, then fill in the details. You can add more products one by one.
                                        </p>
                                    </div>

                                    {/* Select Category */}
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-2">
                                            Select Category
                                        </label>
                                        <div className="flex flex-wrap gap-2">
                                            {displayCategories.map((cat) => {
                                                const isSelected = productFormData.categoryName === cat.name
                                                return (
                                                    <button
                                                        key={cat.id}
                                                        type="button"
                                                        onClick={() => setProductFormData({ ...productFormData, categoryName: cat.name })}
                                                        className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${isSelected
                                                            ? "bg-[#0052FF] text-white shadow-xs"
                                                            : "bg-[#EEF2F6] hover:bg-[#E2E8F0] text-slate-700"
                                                            }`}
                                                    >
                                                        {cat.name}
                                                    </button>
                                                )
                                            })}

                                            <button
                                                type="button"
                                                onClick={() => setProductStep(1)}
                                                className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-white border border-dashed border-slate-300 text-slate-600 hover:border-[#0052FF] hover:text-[#0052FF] transition-all cursor-pointer"
                                            >
                                                + New
                                            </button>
                                        </div>
                                    </div>

                                    {/* Product Name */}
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                            Product Name *
                                        </label>
                                        <div className="relative">
                                            <Store className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                                            <input
                                                type="text"
                                                required
                                                value={productFormData.name}
                                                onChange={(e) => setProductFormData({ ...productFormData, name: e.target.value })}
                                                placeholder="e.g. Paneer Butter Masala, Masala Dosa"
                                                className="w-full pl-10 pr-4 py-3 text-xs sm:text-sm font-semibold text-slate-800 bg-[#EEF2F6] hover:bg-[#E5ECF4] focus:bg-white border border-slate-200/80 focus:border-[#0052FF] rounded-xl outline-none transition-all placeholder:text-slate-400 placeholder:font-normal"
                                            />
                                        </div>
                                    </div>

                                    {/* Price & Weight/Desc */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                                Price (₹) *
                                            </label>
                                            <input
                                                type="text"
                                                required
                                                value={productFormData.price}
                                                onChange={(e) => setProductFormData({ ...productFormData, price: e.target.value })}
                                                placeholder="e.g. 250"
                                                className="w-full px-3.5 py-3 text-xs sm:text-sm font-semibold text-slate-800 bg-[#EEF2F6] hover:bg-[#E5ECF4] focus:bg-white border border-slate-200/80 focus:border-[#0052FF] rounded-xl outline-none transition-all placeholder:text-slate-400 placeholder:font-normal"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                                Weight (Optional)
                                            </label>
                                            <input
                                                type="text"
                                                value={productFormData.quantity || productFormData.description || ""}
                                                onChange={(e) => setProductFormData({ ...productFormData, quantity: e.target.value, description: e.target.value })}
                                                placeholder="e.g. 500g, 1 kg, 1 plate, Pack of 2"
                                                className="w-full px-3.5 py-3 text-xs sm:text-sm font-semibold text-slate-800 bg-[#EEF2F6] hover:bg-[#E5ECF4] focus:bg-white border border-slate-200/80 focus:border-[#0052FF] rounded-xl outline-none transition-all placeholder:text-slate-400 placeholder:font-normal"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Right: Photo */}
                                <div className="md:col-span-5 space-y-4">
                                    <label className="block text-xs font-bold text-slate-700">
                                        Product photo (Optional)
                                    </label>

                                    <input
                                        ref={productPhotoInputRef}
                                        type="file"
                                        accept="image/*"
                                        onChange={handleProductImageUpload}
                                        className="hidden"
                                    />
                                    <input
                                        ref={productCameraInputRef}
                                        type="file"
                                        accept="image/*"
                                        capture="environment"
                                        onChange={handleProductImageUpload}
                                        className="hidden"
                                    />
                                    <input
                                        ref={productGalleryInputRef}
                                        type="file"
                                        accept="image/*"
                                        onChange={handleProductImageUpload}
                                        className="hidden"
                                    />
                                    <input
                                        ref={productFileInputRef}
                                        type="file"
                                        accept="image/*"
                                        onChange={handleProductImageUpload}
                                        className="hidden"
                                    />

                                    {productFormData.images && productFormData.images.length > 0 ? (
                                        <div className="relative rounded-2xl overflow-hidden border border-slate-200 aspect-square max-h-60 bg-slate-100 group shadow-2xs">
                                            <img
                                                src={productFormData.images[0]}
                                                alt="Product"
                                                className="w-full h-full object-cover object-center"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setProductFormData({ ...productFormData, images: [] })}
                                                className="absolute top-2 right-2 p-1.5 rounded-lg bg-rose-600 text-white hover:bg-rose-700 shadow-sm cursor-pointer"
                                                title="Remove photo"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    ) : (
                                        <div
                                            onClick={() => setShowProductPhotoModal(true)}
                                            className="border-2 border-dashed border-blue-200 hover:border-[#0052FF] bg-blue-50/20 hover:bg-blue-50/50 rounded-2xl p-6 text-center flex flex-col items-center justify-center cursor-pointer transition-all group"
                                        >
                                            <div className="w-10 h-10 rounded-xl bg-blue-100 text-[#0052FF] flex items-center justify-center mb-2 shadow-2xs">
                                                <Upload className="w-5 h-5" />
                                            </div>
                                            <p className="text-xs font-bold text-slate-800">
                                                Upload photo
                                            </p>
                                            <p className="text-[11px] text-slate-400 font-medium mt-0.5">
                                                PNG or JPG, up to 5 MB
                                            </p>
                                        </div>
                                    )}

                                    {/* + Add Product Button */}
                                    <button
                                        type="button"
                                        disabled={isSavingProduct || !productFormData.name.trim()}
                                        onClick={onSaveProductAndShowSuccess}
                                        className="w-full py-3 px-6 rounded-xl bg-[#0052FF] hover:bg-blue-600 active:bg-blue-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-blue-500/25 transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer active:scale-98"
                                    >
                                        {isSavingProduct ? (
                                            <>
                                                <Loader2 className="w-4 h-4 animate-spin" />
                                                <span>Adding Product...</span>
                                            </>
                                        ) : (
                                            <>
                                                <Plus className="w-4 h-4" />
                                                <span>Add Product</span>
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>

                            {/* Step 2 Bottom Bar */}
                            <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
                                <div className="flex items-center gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setProductStep(1)}
                                        className="py-2.5 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-all inline-flex items-center gap-1.5 cursor-pointer active:scale-95"
                                    >
                                        <ArrowLeft className="w-3.5 h-3.5" />
                                        <span>Categories</span>
                                    </button>
                                    <span className="text-xs text-slate-400 font-medium hidden sm:inline">
                                        Add as many products as you like, then publish
                                    </span>
                                </div>

                                <button
                                    type="button"
                                    onClick={handleFinishAndPublish}
                                    className="w-full sm:w-auto py-3 px-8 bg-[#0052FF] hover:bg-blue-600 active:bg-blue-700 text-white font-bold text-sm rounded-xl shadow-md shadow-blue-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
                                >
                                    <span>Finish & Publish</span>
                                    <ArrowRight className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    )}

                    {/* ── STEP 3: PRODUCT ADDED SUCCESS ── */}
                    {productStep === 3 && (lastAddedProduct || (products && products.length > 0)) && (
                        <div className="py-2 animate-in fade-in zoom-in-95 duration-200">
                            <ProductAddedSuccess
                                product={lastAddedProduct || products[0]}
                                totalProductsCount={products.length || 1}
                                lang={lang}
                                onAddAnotherProduct={() => {
                                    const currentCat =
                                        (lastAddedProduct || products[0])?.categoryName ||
                                        (categories.length > 1 ? categories[1].name : "General")
                                    setProductFormData({
                                        categoryName: currentCat,
                                        name: "",
                                        price: "",
                                        quantity: "",
                                        description: "",
                                        images: []
                                    })
                                    setProductStep(2)
                                }}
                                onPickDifferentCategory={() => {
                                    setProductStep(1)
                                }}
                                onEditProduct={(prod) => {
                                    setProductFormData({
                                        categoryName: prod.categoryName || "",
                                        name: prod.name || "",
                                        price: prod.price || "",
                                        quantity: prod.quantity || "",
                                        description: prod.description || "",
                                        images: prod.images ? [...prod.images] : []
                                    })
                                    setProductStep(2)
                                }}
                                onFinishAndPublish={handleFinishAndPublish}
                            />
                        </div>
                    )}
                </div>
            )}

            {/* ── Photo Source Selection Modals ── */}
            <PhotoSourceModal
                isOpen={showProductPhotoModal}
                onClose={() => setShowProductPhotoModal(false)}
                title="Add photos"
                browseSubtitle="PNG, JPG, WEBP • Max. 5 MB"
                lang={lang}
                onSelectCamera={() => setShowProductCameraModal(true)}
                onSelectGallery={() => triggerInput(productGalleryInputRef)}
                onSelectFiles={() => triggerInput(productFileInputRef)}
            />

            <PhotoSourceModal
                isOpen={showStorePhotosModal}
                onClose={() => setShowStorePhotosModal(false)}
                title="Add banner image"
                browseSubtitle="Wide photo · 1584 × 396 px"
                lang={lang}
                onSelectCamera={() => setShowStoreCameraModal(true)}
                onSelectGallery={() => triggerInput(storeGalleryInputRef)}
                onSelectFiles={() => triggerInput(storeFileInputRef)}
            />

            {/* ── Live Camera Capture Modals ── */}
            <CameraCaptureModal
                isOpen={showProductCameraModal}
                onClose={() => setShowProductCameraModal(false)}
                title="Take a product photo"
                lang={lang}
                onCapture={(file) => handleCameraFileCaptured(file, handleProductImageUpload)}
                onFallbackToFile={() => triggerInput(productFileInputRef)}
            />

            <CameraCaptureModal
                isOpen={showStoreCameraModal}
                onClose={() => setShowStoreCameraModal(false)}
                title="Take a store photo"
                lang={lang}
                onCapture={(file) => handleCameraFileCaptured(file, handleStorePhotosUpload)}
                onFallbackToFile={() => triggerInput(storeFileInputRef)}
            />
        </div>
    )
}

export default StoreProductsTab
