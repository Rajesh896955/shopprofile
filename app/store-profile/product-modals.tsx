"use client"

import React from "react"
import { createPortal } from "react-dom"
import { motion, AnimatePresence } from "framer-motion"
import {
    FolderPlus,
    Tag,
    DollarSign,
    Scale,
    Upload,
    Plus,
    Trash2,
    Loader2,
    ShoppingBag,
    X,
    Image as ImageIcon,
    Edit3
} from "lucide-react"
import {
    CategoryFormData,
    ProductFormData,
    ProductItem,
    ProductCategory,
    ShopProfile,
    TEXTS
} from "./types"
import { PhotoSourceModal } from "./photo-source-modal"
import { CameraCaptureModal } from "./camera-capture-modal"
import { ProductAddedSuccess } from "./product-added-success"
import { DownloadScanner } from "./download-scanner"

export interface ProductModalsProps {
    mounted: boolean
    t: (typeof TEXTS)["en"]
    lang: "en" | "de"
    // Category Modal
    showCategoryModal: boolean
    setShowCategoryModal: (show: boolean) => void
    editingCategory?: ProductCategory | null
    setEditingCategory?: (cat: ProductCategory | null) => void
    categoryFormData: CategoryFormData
    setCategoryFormData: React.Dispatch<React.SetStateAction<CategoryFormData>>
    handleCategoryImageUpload: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void>
    isSavingCategory: boolean
    handleSaveCategory: (e: React.FormEvent) => Promise<void>
    // Product Modal
    showProductModal: boolean
    setShowProductModal: (show: boolean) => void
    editingProduct: ProductItem | null
    productFormData: ProductFormData
    setProductFormData: React.Dispatch<React.SetStateAction<ProductFormData>>
    onSaveProductWithSuccess: (e: React.FormEvent) => Promise<void>
    isSavingProduct: boolean
    customCategories: ProductCategory[]
    isTypingCustomCategory: boolean
    setIsTypingCustomCategory: React.Dispatch<React.SetStateAction<boolean>>
    handleProductImageUpload: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void>
    productCameraInputRef: React.RefObject<HTMLInputElement | null>
    productGalleryInputRef: React.RefObject<HTMLInputElement | null>
    productFileInputRef: React.RefObject<HTMLInputElement | null>
    showProductPhotoSourceModal: boolean
    setShowProductPhotoSourceModal: (show: boolean) => void
    showProductCameraModal: boolean
    setShowProductCameraModal: (show: boolean) => void
    handleCameraFileCaptured: (file: File) => void
    triggerProductInput: (ref: React.RefObject<HTMLInputElement | null>) => void
    // View Product Modal
    viewingProduct: ProductItem | null
    setViewingProduct: (product: ProductItem | null) => void
    activeViewImageIndex: number
    setActiveViewImageIndex: (index: number) => void
    openEditProductModal: (product: ProductItem) => void
    // Scanner Modal
    showScannerDropdown: boolean
    setShowScannerDropdown: (show: boolean) => void
    shopProfile: ShopProfile | null
    products: ProductItem[]
    setShowUpgradeModal: (show: boolean) => void
    // Success Product Added Modal
    successProductAdded: ProductItem | null
    setSuccessProductAdded: (product: ProductItem | null) => void
    openAddProductModal: (preselectedCategoryName?: string) => void
}

export const ProductModals: React.FC<ProductModalsProps> = ({
    mounted,
    t,
    lang,
    showCategoryModal,
    setShowCategoryModal,
    editingCategory,
    setEditingCategory,
    categoryFormData,
    setCategoryFormData,
    handleCategoryImageUpload,
    isSavingCategory,
    handleSaveCategory,
    showProductModal,
    setShowProductModal,
    editingProduct,
    productFormData,
    setProductFormData,
    onSaveProductWithSuccess,
    isSavingProduct,
    customCategories,
    isTypingCustomCategory,
    setIsTypingCustomCategory,
    handleProductImageUpload,
    productCameraInputRef,
    productGalleryInputRef,
    productFileInputRef,
    showProductPhotoSourceModal,
    setShowProductPhotoSourceModal,
    showProductCameraModal,
    setShowProductCameraModal,
    handleCameraFileCaptured,
    triggerProductInput,
    viewingProduct,
    setViewingProduct,
    activeViewImageIndex,
    setActiveViewImageIndex,
    openEditProductModal,
    showScannerDropdown,
    setShowScannerDropdown,
    shopProfile,
    products,
    setShowUpgradeModal,
    successProductAdded,
    setSuccessProductAdded,
    openAddProductModal
}) => {
    return (
        <>
            {/* ── MODAL 2: ADD CATEGORY MODAL (PORTALED) ── */}
            {mounted &&
                createPortal(
                    <AnimatePresence>
                        {showCategoryModal && (
                            <div className="fixed inset-0 z-[99999] flex items-center justify-center p-3.5 sm:p-4 overflow-y-auto">
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ duration: 0.15 }}
                                    onClick={() => {
                                        if (!isSavingCategory) {
                                            setShowCategoryModal(false)
                                            if (setEditingCategory) setEditingCategory(null)
                                        }
                                    }}
                                    className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs z-0"
                                />
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.95, y: 15 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.95, y: 15 }}
                                    transition={{ type: "spring", damping: 28, stiffness: 350 }}
                                    className="relative z-10 w-full max-w-md bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-2xl my-auto max-h-[90vh] overflow-y-auto"
                                >
                                    <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
                                        <div className="flex items-center gap-2">
                                            <div className="w-8 h-8 rounded-xl bg-blue-50 text-[#0052FF] flex items-center justify-center shadow-2xs">
                                                <FolderPlus className="w-4 h-4" />
                                            </div>
                                            <div>
                                                <h3 className="text-sm font-black text-[#0A2540]">
                                                    {editingCategory ? "Edit Category" : t.addNewCategoryTitle}
                                                </h3>
                                                <p className="text-[11px] text-slate-500 font-medium">
                                                    {editingCategory ? "Update category details" : t.addNewCategorySub}
                                                </p>
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            disabled={isSavingCategory}
                                            onClick={() => {
                                                setShowCategoryModal(false)
                                                if (setEditingCategory) setEditingCategory(null)
                                            }}
                                            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                                            title={t.close}
                                        >
                                            <X className="w-4 h-4" />
                                        </button>
                                    </div>

                                    <form onSubmit={handleSaveCategory} className="space-y-4">
                                        <div>
                                            <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                                {t.categoryNameLabel}
                                            </label>
                                            <div className="relative">
                                                <FolderPlus className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                                                <input
                                                    type="text"
                                                    required
                                                    placeholder={t.categoryNamePlaceholder}
                                                    value={categoryFormData.categoryName}
                                                    onChange={(e) =>
                                                        setCategoryFormData({ ...categoryFormData, categoryName: e.target.value })
                                                    }
                                                    className="w-full pl-8 pr-3 py-2 text-xs font-semibold text-slate-900 bg-white border border-slate-200 rounded-xl outline-none focus:border-[#0052FF] transition-all"
                                                />
                                            </div>
                                        </div>

                                        <div>
                                            <div className="flex items-center justify-between mb-1">
                                                <label className="block text-[11px] font-bold text-slate-700">
                                                    {t.categoryImageLabel || "Category Image"}
                                                </label>
                                                {categoryFormData.images && categoryFormData.images.length > 0 && (
                                                    <span className="text-[10px] font-extrabold text-[#0052FF]">
                                                        {categoryFormData.images.length}{" "}
                                                        {categoryFormData.images.length > 1 ? t.imagesCountText : t.imageCountText}
                                                    </span>
                                                )}
                                            </div>

                                            {categoryFormData.images && categoryFormData.images.length > 0 ? (
                                                <div className="grid grid-cols-4 gap-2">
                                                    {categoryFormData.images.map((imgUrl, idx) => (
                                                        <div
                                                            key={idx}
                                                            className="relative group aspect-square rounded-xl overflow-hidden border border-slate-200 bg-slate-100 shadow-2xs"
                                                        >
                                                            <img
                                                                src={imgUrl}
                                                                alt={`Upload ${idx + 1}`}
                                                                className="w-full h-full object-cover"
                                                            />
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setCategoryFormData((prev) => ({
                                                                        ...prev,
                                                                        images: (prev.images || []).filter((_, i) => i !== idx)
                                                                    }))
                                                                }}
                                                                className="absolute top-1 right-1 p-0.5 rounded bg-rose-600 text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-rose-700 cursor-pointer"
                                                                title="Remove image"
                                                            >
                                                                <Trash2 className="w-2.5 h-2.5" />
                                                            </button>
                                                        </div>
                                                    ))}

                                                    <label className="cursor-pointer aspect-square rounded-xl border border-dashed border-slate-300 hover:border-[#0052FF] bg-slate-50 hover:bg-blue-50/40 flex flex-col items-center justify-center transition-all group">
                                                        <Plus className="w-4 h-4 text-slate-400 group-hover:text-[#0052FF]" />
                                                        <span className="text-[9px] font-bold text-slate-500 group-hover:text-[#0052FF] mt-0.5">{t.uploadAdd}</span>
                                                        <input
                                                            type="file"
                                                            accept="image/*"
                                                            multiple
                                                            className="hidden"
                                                            onChange={handleCategoryImageUpload}
                                                        />
                                                    </label>
                                                </div>
                                            ) : (
                                                <label className="cursor-pointer flex flex-col items-center justify-center w-full py-5 sm:py-6 border border-dashed border-slate-300 hover:border-[#0052FF] bg-slate-50 hover:bg-blue-50/40 rounded-xl transition-all group">
                                                    <Upload className="w-5 h-5 text-slate-400 group-hover:text-[#0052FF] mb-1.5" />
                                                    <span className="text-[11px] font-bold text-slate-700 group-hover:text-[#0052FF]">
                                                        {t.uploadCategoryImage || "Upload Category Image"}
                                                    </span>
                                                    <span className="text-[10px] text-slate-400 mt-0.5">PNG, JPG, WEBP</span>
                                                    <input
                                                        type="file"
                                                        accept="image/*"
                                                        multiple
                                                        className="hidden"
                                                        onChange={handleCategoryImageUpload}
                                                    />
                                                </label>
                                            )}
                                            <p className="text-[10px] text-slate-400 font-medium mt-1.5 flex items-center gap-1">
                                                <span>{t.imageRequirements || "1:1 Square Ratio • Max 5 MB • PNG, JPG, WEBP"}</span>
                                            </p>
                                        </div>

                                        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                                            <button
                                                type="button"
                                                disabled={isSavingCategory}
                                                onClick={() => {
                                                    setShowCategoryModal(false)
                                                    if (setEditingCategory) setEditingCategory(null)
                                                }}
                                                className="py-1.5 px-3 rounded-xl border border-slate-200 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all cursor-pointer disabled:opacity-50"
                                            >
                                                {t.cancel}
                                            </button>
                                            <button
                                                type="submit"
                                                disabled={isSavingCategory}
                                                className="py-1.5 px-4 rounded-xl bg-[#0052FF] hover:bg-blue-600 text-white text-xs font-bold transition-all shadow-sm shadow-blue-500/20 cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                                            >
                                                {isSavingCategory && <Loader2 className="w-3 h-3 animate-spin" />}
                                                <span>
                                                    {editingCategory
                                                        ? "Update Category"
                                                        : (t.saveCategory || "Save Category")}
                                                </span>
                                            </button>
                                        </div>
                                    </form>
                                </motion.div>
                            </div>
                        )}
                    </AnimatePresence>,
                    document.body
                )}

            {/* ── MODAL 3: ADD / EDIT PRODUCT MODAL (PORTALED) ── */}
            {mounted &&
                createPortal(
                    <AnimatePresence>
                        {showProductModal && (
                            <div className="fixed inset-0 z-[99999] flex items-center justify-center p-3.5 sm:p-4 overflow-y-auto">
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ duration: 0.15 }}
                                    onClick={() => !isSavingProduct && setShowProductModal(false)}
                                    className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs z-0"
                                />
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.95, y: 15 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.95, y: 15 }}
                                    transition={{ type: "spring", damping: 28, stiffness: 350 }}
                                    className="relative z-10 w-full max-w-md bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-2xl my-auto max-h-[90vh] overflow-y-auto"
                                >
                                    <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
                                        <div className="flex items-center gap-2">
                                            <div className="w-8 h-8 rounded-xl bg-blue-50 text-[#0052FF] flex items-center justify-center shadow-2xs">
                                                <ShoppingBag className="w-4 h-4" />
                                            </div>
                                            <div>
                                                <h3 className="text-sm font-black text-[#0A2540]">
                                                    {editingProduct ? t.editProductTitle : t.addNewProductTitle}
                                                </h3>
                                                <p className="text-[11px] text-slate-500 font-medium">
                                                    {editingProduct ? t.editProductSub : t.addProductSub}
                                                </p>
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            disabled={isSavingProduct}
                                            onClick={() => setShowProductModal(false)}
                                            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                                            title={t.close}
                                        >
                                            <X className="w-4 h-4" />
                                        </button>
                                    </div>

                                    <form onSubmit={onSaveProductWithSuccess} className="space-y-3">
                                        {/* Category Selector */}
                                        <div>
                                            <div className="flex items-center justify-between mb-1">
                                                <label className="block text-[11px] font-bold text-slate-700">
                                                    {t.categoryLabel}
                                                </label>
                                                {customCategories.length > 0 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setIsTypingCustomCategory(!isTypingCustomCategory)
                                                            if (isTypingCustomCategory) {
                                                                setProductFormData((prev) => ({ ...prev, categoryName: "" }))
                                                            }
                                                        }}
                                                        className="text-[10px] font-bold text-[#0052FF] hover:underline cursor-pointer"
                                                    >
                                                        {isTypingCustomCategory ? t.chooseFromList : t.typeNewCategory}
                                                    </button>
                                                )}
                                            </div>
                                            <div className="relative">
                                                <FolderPlus className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                                                {customCategories.length > 0 && !isTypingCustomCategory ? (
                                                    <select
                                                        value={(() => {
                                                            if (!productFormData.categoryName) return ""
                                                            const raw = productFormData.categoryName.trim()
                                                            const found = customCategories.find(
                                                                (c) =>
                                                                    c.name.toLowerCase() === raw.toLowerCase() ||
                                                                    c.id.toLowerCase() === raw.toLowerCase() ||
                                                                    c.id.toLowerCase().replace(/^cat-/, "") === raw.toLowerCase().replace(/^cat-/, "")
                                                            )
                                                            return found ? found.name : raw
                                                        })()}
                                                        onChange={(e) => {
                                                            if (e.target.value === "__NEW__") {
                                                                setIsTypingCustomCategory(true)
                                                                setProductFormData({ ...productFormData, categoryName: "" })
                                                            } else {
                                                                setProductFormData({ ...productFormData, categoryName: e.target.value })
                                                            }
                                                        }}
                                                        className="w-full pl-8 pr-3 py-2 text-xs font-semibold text-slate-900 bg-white border border-slate-200 rounded-xl outline-none focus:border-[#0052FF] transition-all cursor-pointer"
                                                    >
                                                        <option value="">{t.generalNoCategory}</option>
                                                        {customCategories.map((c) => (
                                                            <option key={c.id} value={c.name}>
                                                                {c.name}
                                                            </option>
                                                        ))}
                                                        <option value="__NEW__">{t.typeNewCategoryOption}</option>
                                                    </select>
                                                ) : (
                                                    <input
                                                        type="text"
                                                        placeholder={t.categoryNamePlaceholder}
                                                        value={productFormData.categoryName || ""}
                                                        onChange={(e) =>
                                                            setProductFormData({ ...productFormData, categoryName: e.target.value })
                                                        }
                                                        className="w-full pl-8 pr-3 py-2 text-xs font-semibold text-slate-900 bg-white border border-slate-200 rounded-xl outline-none focus:border-[#0052FF] transition-all"
                                                    />
                                                )}
                                            </div>
                                        </div>

                                        <div>
                                            <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                                {t.productNameLabel}
                                            </label>
                                            <div className="relative">
                                                <Tag className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                                                <input
                                                    type="text"
                                                    required
                                                    placeholder={t.productNamePlaceholder}
                                                    value={productFormData.name}
                                                    onChange={(e) => setProductFormData({ ...productFormData, name: e.target.value })}
                                                    className="w-full pl-8 pr-3 py-2 text-xs font-semibold text-slate-900 bg-white border border-slate-200 rounded-xl outline-none focus:border-[#0052FF] transition-all"
                                                />
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-2">
                                            <div>
                                                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                                    {t.priceLabel}
                                                </label>
                                                <div className="relative">
                                                    <DollarSign className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                                                    <input
                                                        type="text"
                                                        required
                                                        placeholder={t.pricePlaceholder}
                                                        value={productFormData.price}
                                                        onChange={(e) =>
                                                            setProductFormData({ ...productFormData, price: e.target.value })
                                                        }
                                                        className="w-full pl-7 pr-2.5 py-2 text-xs font-semibold text-slate-900 bg-white border border-slate-200 rounded-xl outline-none focus:border-[#0052FF] transition-all"
                                                    />
                                                </div>
                                            </div>

                                            <div>
                                                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                                    {t.quantityLabel}
                                                </label>
                                                <div className="relative">
                                                    <Scale className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                                                    <input
                                                        type="text"
                                                        placeholder={t.quantityPlaceholder}
                                                        value={productFormData.quantity}
                                                        onChange={(e) =>
                                                            setProductFormData({ ...productFormData, quantity: e.target.value })
                                                        }
                                                        className="w-full pl-7 pr-2.5 py-2 text-xs font-semibold text-slate-900 bg-white border border-slate-200 rounded-xl outline-none focus:border-[#0052FF] transition-all"
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        <div>
                                            <div className="flex items-center justify-between mb-1">
                                                <label className="block text-[11px] font-bold text-slate-700">
                                                    {t.productImagesLabel}
                                                </label>
                                                {productFormData.images && productFormData.images.length > 0 && (
                                                    <span className="text-[10px] font-extrabold text-[#0052FF]">
                                                        {productFormData.images.length}{" "}
                                                        {productFormData.images.length > 1 ? t.imagesCountText : t.imageCountText}
                                                    </span>
                                                )}
                                            </div>

                                            {productFormData.images && productFormData.images.length > 0 ? (
                                                <div className="grid grid-cols-4 gap-2">
                                                    {productFormData.images.map((imgUrl, idx) => (
                                                        <div
                                                            key={idx}
                                                            className="relative group aspect-square rounded-xl overflow-hidden border border-slate-200 bg-slate-100 shadow-2xs"
                                                        >
                                                            <img
                                                                src={imgUrl}
                                                                alt={`Upload ${idx + 1}`}
                                                                className="w-full h-full object-cover"
                                                            />
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setProductFormData((prev) => ({
                                                                        ...prev,
                                                                        images: (prev.images || []).filter((_, i) => i !== idx)
                                                                    }))
                                                                }}
                                                                className="absolute top-1 right-1 p-0.5 rounded bg-rose-600 text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-rose-700 cursor-pointer"
                                                                title="Remove image"
                                                            >
                                                                <Trash2 className="w-2.5 h-2.5" />
                                                            </button>
                                                        </div>
                                                    ))}

                                                    <div
                                                        onClick={() => setShowProductPhotoSourceModal(true)}
                                                        className="cursor-pointer aspect-square rounded-xl border border-dashed border-slate-300 hover:border-[#0052FF] bg-slate-50 hover:bg-blue-50/40 flex flex-col items-center justify-center transition-all group"
                                                    >
                                                        <Plus className="w-4 h-4 text-slate-400 group-hover:text-[#0052FF]" />
                                                        <span className="text-[9px] font-bold text-slate-500 group-hover:text-[#0052FF] mt-0.5">{t.uploadAdd}</span>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div
                                                    onClick={() => setShowProductPhotoSourceModal(true)}
                                                    className="cursor-pointer flex flex-col items-center justify-center w-full py-3 border border-dashed border-slate-300 hover:border-[#0052FF] bg-slate-50 hover:bg-blue-50/40 rounded-xl transition-all group"
                                                >
                                                    <Upload className="w-4 h-4 text-slate-400 group-hover:text-[#0052FF] mb-1" />
                                                    <span className="text-[11px] font-bold text-slate-700 group-hover:text-[#0052FF]">
                                                        {t.uploadProductImage}
                                                    </span>
                                                </div>
                                            )}

                                            {/* Hidden inputs for 3 source options (Camera, Gallery, Files) */}
                                            <input
                                                ref={productCameraInputRef}
                                                type="file"
                                                accept="image/*"
                                                capture="environment"
                                                className="hidden"
                                                onChange={handleProductImageUpload}
                                            />
                                            <input
                                                ref={productGalleryInputRef}
                                                type="file"
                                                accept="image/*"
                                                multiple
                                                className="hidden"
                                                onChange={handleProductImageUpload}
                                            />
                                            <input
                                                ref={productFileInputRef}
                                                type="file"
                                                accept="image/*,.pdf,.doc,.docx"
                                                multiple
                                                className="hidden"
                                                onChange={handleProductImageUpload}
                                            />
                                            <p className="text-[10px] text-slate-400 font-medium mt-1.5 flex items-center gap-1">
                                                <span>{t.imageRequirements || "1:1 Square Ratio • Max 5 MB • PNG, JPG, WEBP"}</span>
                                            </p>
                                        </div>

                                        <div>
                                            <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                                {t.description}
                                            </label>
                                            <textarea
                                                rows={2}
                                                placeholder="Optional description..."
                                                value={productFormData.description || ""}
                                                onChange={(e) =>
                                                    setProductFormData({ ...productFormData, description: e.target.value })
                                                }
                                                className="w-full px-3 py-2 text-xs font-semibold text-slate-900 bg-white border border-slate-200 rounded-xl outline-none focus:border-[#0052FF] transition-all resize-none"
                                            />
                                        </div>

                                        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                                            <button
                                                type="button"
                                                disabled={isSavingProduct}
                                                onClick={() => setShowProductModal(false)}
                                                className="py-1.5 px-3 rounded-xl border border-slate-200 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all cursor-pointer disabled:opacity-50"
                                            >
                                                {t.cancel}
                                            </button>
                                            <button
                                                type="submit"
                                                disabled={isSavingProduct}
                                                className="py-1.5 px-4 rounded-xl bg-[#0052FF] hover:bg-blue-600 text-white text-xs font-bold transition-all shadow-sm shadow-blue-500/20 cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                                            >
                                                {isSavingProduct && <Loader2 className="w-3 h-3 animate-spin" />}
                                                <span>{editingProduct ? t.saveChanges : t.saveProduct}</span>
                                            </button>
                                        </div>
                                    </form>
                                </motion.div>
                            </div>
                        )}
                    </AnimatePresence>,
                    document.body
                )}

            {/* ── MODAL 4: VIEW PRODUCT DETAILS MODAL (PORTALED ABOVE HEADER) ── */}
            {mounted &&
                createPortal(
                    <AnimatePresence>
                        {viewingProduct && (
                            <div className="fixed inset-0 z-[99999] flex items-center justify-center p-3.5 sm:p-4 overflow-y-auto">
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ duration: 0.2 }}
                                    onClick={() => setViewingProduct(null)}
                                    className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-0"
                                />

                                <motion.div
                                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.95, y: 20 }}
                                    transition={{ type: "spring", damping: 28, stiffness: 350 }}
                                    className="relative bg-white border border-slate-200 rounded-3xl max-w-lg w-full shadow-2xl z-10 text-slate-900 overflow-hidden my-auto flex flex-col max-h-[92vh]"
                                >
                                    {/* Header with Close */}
                                    <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                                        <div className="flex items-center gap-2">
                                            <span className="px-2.5 py-1 rounded-full bg-blue-50 border border-blue-100 text-[#0052FF] text-[11px] font-black uppercase tracking-wider">
                                                {viewingProduct.categoryName || t.generalNoCategory}
                                            </span>
                                            <span className="text-xs text-slate-400 font-semibold">• {t.productPreview}</span>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => setViewingProduct(null)}
                                            className="p-1.5 rounded-full hover:bg-slate-200 text-slate-500 hover:text-slate-700 transition-colors cursor-pointer"
                                            title={t.close}
                                        >
                                            <X className="w-4 h-4" />
                                        </button>
                                    </div>

                                    {/* Content */}
                                    <div className="p-5 sm:p-6 overflow-y-auto space-y-4">
                                        {/* Main Image & Carousel */}
                                        {viewingProduct.images && viewingProduct.images.length > 0 ? (
                                            <div className="space-y-2">
                                                <div className="w-full aspect-square max-h-80 bg-slate-100 rounded-2xl overflow-hidden relative border border-slate-100 flex items-center justify-center">
                                                    <img
                                                        src={viewingProduct.images[activeViewImageIndex] || viewingProduct.images[0]}
                                                        alt={viewingProduct.name}
                                                        className="w-full h-full object-cover object-center"
                                                    />
                                                </div>
                                                {viewingProduct.images.length > 1 && (
                                                    <div className="flex items-center gap-2 overflow-x-auto pb-1">
                                                        {viewingProduct.images.map((img, idx) => (
                                                            <button
                                                                key={idx}
                                                                type="button"
                                                                onClick={() => setActiveViewImageIndex(idx)}
                                                                className={`w-14 h-14 rounded-xl overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                                                                    activeViewImageIndex === idx
                                                                        ? "border-[#0052FF] shadow-sm scale-95"
                                                                        : "border-slate-200 opacity-70 hover:opacity-100"
                                                                }`}
                                                            >
                                                                <img src={img} alt="" className="w-full h-full object-cover" />
                                                            </button>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        ) : (
                                            <div className="w-full h-44 bg-slate-50 rounded-2xl border border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-400 text-xs">
                                                <ImageIcon className="w-8 h-8 mb-1.5 opacity-40" />
                                                <span>{t.noProductImage}</span>
                                            </div>
                                        )}

                                        {/* Info */}
                                        <div className="space-y-3">
                                            <div className="flex items-start justify-between gap-4">
                                                <div>
                                                    <h3 className="text-xl font-black text-[#0A2540]">{viewingProduct.name}</h3>
                                                    {viewingProduct.quantity && (
                                                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-50 border border-blue-100 text-[#0052FF] text-xs font-bold mt-1.5">
                                                            <Scale className="w-3 h-3" />
                                                            <span>{t.qtyWeight}: {viewingProduct.quantity}</span>
                                                        </div>
                                                    )}
                                                </div>
                                                <span className="text-2xl font-black text-[#0052FF] shrink-0">
                                                    {viewingProduct.price}
                                                </span>
                                            </div>

                                            {viewingProduct.description && (
                                                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 text-xs text-slate-600 leading-relaxed font-medium">
                                                    <p className="font-bold text-slate-800 mb-1">{t.description}</p>
                                                    {viewingProduct.description}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Footer Buttons */}
                                    <div className="p-4 sm:p-5 border-t border-slate-100 bg-slate-50/50 flex items-center justify-end gap-2.5">
                                        <button
                                            type="button"
                                            onClick={() => setViewingProduct(null)}
                                            className="py-2.5 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-xs font-bold text-slate-700 transition-all cursor-pointer"
                                        >
                                            {t.close}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                const p = viewingProduct
                                                setViewingProduct(null)
                                                openEditProductModal(p)
                                            }}
                                            className="py-2.5 px-5 rounded-xl bg-[#0052FF] hover:bg-blue-600 text-white text-xs font-bold transition-all shadow-sm flex items-center gap-1.5 cursor-pointer active:scale-95"
                                        >
                                            <Edit3 className="w-3.5 h-3.5" />
                                            <span>{t.editProduct}</span>
                                        </button>
                                    </div>
                                </motion.div>
                            </div>
                        )}
                    </AnimatePresence>,
                    document.body
                )}

            {/* ── MODAL 5: VIEW / DOWNLOAD SCANNER MODAL (PORTALED FOR BOTH DESKTOP & MOBILE) ── */}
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

            {/* Photo Source Modal for adding/editing product photos */}
            <PhotoSourceModal
                isOpen={showProductPhotoSourceModal}
                onClose={() => setShowProductPhotoSourceModal(false)}
                title="Add photos"
                browseSubtitle="PNG, JPG, WEBP • Max. 5 MB"
                lang={lang}
                onSelectCamera={() => setShowProductCameraModal(true)}
                onSelectGallery={() => triggerProductInput(productGalleryInputRef)}
                onSelectFiles={() => triggerProductInput(productFileInputRef)}
            />

            {/* Live Camera Capture Modal */}
            <CameraCaptureModal
                isOpen={showProductCameraModal}
                onClose={() => setShowProductCameraModal(false)}
                title="Take a product photo"
                lang={lang}
                onCapture={handleCameraFileCaptured}
                onFallbackToFile={() => triggerProductInput(productFileInputRef)}
            />

            {/* Product Added Success Modal (matching user screenshot) */}
            {mounted &&
                createPortal(
                    <AnimatePresence>
                        {successProductAdded && (
                            <div
                                onClick={() => setSuccessProductAdded(null)}
                                className="fixed inset-0 z-[100000] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-200"
                            >
                                <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md">
                                    <ProductAddedSuccess
                                        product={successProductAdded}
                                        totalProductsCount={products.length}
                                        lang={lang}
                                        autoClose={true}
                                        autoCloseSeconds={2}
                                        onClose={() => setSuccessProductAdded(null)}
                                        onEditProduct={(p) => {
                                            setSuccessProductAdded(null)
                                            openEditProductModal(p as ProductItem)
                                        }}
                                    />
                                </div>
                            </div>
                        )}
                    </AnimatePresence>,
                    document.body
                )}
        </>
    )
}
