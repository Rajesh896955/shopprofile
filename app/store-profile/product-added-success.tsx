"use client"

import React, { useEffect } from "react"
import { motion } from "framer-motion"
import { Check, Plus, Pencil, ArrowRight, ArrowLeft } from "lucide-react"
import { ProductItem, ProductFormData } from "./types"

export interface ProductAddedSuccessProps {
    product: ProductItem | ProductFormData
    totalProductsCount?: number
    lang?: "en" | "de"
    autoClose?: boolean
    autoCloseSeconds?: number
    onClose?: () => void
    showActionButtons?: boolean
    onAddAnotherProduct?: () => void
    onPickDifferentCategory?: () => void
    onEditProduct?: (product: ProductItem | ProductFormData) => void
    onFinishAndPublish?: () => void
}

export const ProductAddedSuccess: React.FC<ProductAddedSuccessProps> = ({
    product,
    totalProductsCount,
    lang = "en",
    autoClose = true,
    autoCloseSeconds = 2,
    onClose,
    showActionButtons = false,
    onAddAnotherProduct,
    onPickDifferentCategory,
    onEditProduct,
    onFinishAndPublish
}) => {
    // 2-second auto-close timer matching user request
    useEffect(() => {
        if (!autoClose || !onClose) return
        const timer = setTimeout(() => {
            onClose()
        }, (autoCloseSeconds || 2) * 1000)
        return () => clearTimeout(timer)
    }, [autoClose, autoCloseSeconds, onClose])

    // Format price with rupee symbol: "₹ 250"
    const formatDisplayPrice = (rawPrice?: string) => {
        if (!rawPrice || !rawPrice.trim()) return "₹ 0"
        const cleaned = rawPrice.replace(/[^0-9.,]/g, "").trim()
        const num = parseFloat(cleaned.replace(",", "."))
        if (!isNaN(num)) {
            return `₹ ${num}`
        }
        return rawPrice.startsWith("₹") ? rawPrice : `₹ ${rawPrice}`
    }

    const categoryName = product.categoryName || "General"
    const priceText = formatDisplayPrice(product.price)
    const firstImage = product.images && product.images.length > 0 ? product.images[0] : null

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }}
            transition={{ type: "spring", damping: 25, stiffness: 340 }}
            className="w-full max-w-md mx-auto bg-white border border-slate-200/90 rounded-3xl sm:rounded-[32px] p-6 sm:p-7 shadow-2xl relative overflow-hidden"
        >
            {/* Top Concentric Green Success Icon (Matches screenshot) */}
            <div className="flex flex-col items-center justify-center pt-1">
                <div className="w-18 h-18 sm:w-20 sm:h-20 rounded-full bg-[#D8F8E5] flex items-center justify-center">
                    <div className="w-12 h-12 sm:w-13 sm:h-13 rounded-full bg-[#00C274] text-white flex items-center justify-center shadow-md shadow-emerald-500/25">
                        <Check className="w-6 h-6 sm:w-7 sm:h-7 text-white stroke-[3.5]" />
                    </div>
                </div>

                {/* Headings */}
                <h2 className="text-2xl sm:text-3xl font-black text-[#0B1527] tracking-tight mt-3.5 text-center">
                    Product added!
                </h2>
                <p className="text-sm sm:text-base font-semibold text-slate-500 mt-1 mb-5 sm:mb-6 text-center">
                    {`It now shows under ${categoryName}.`}
                </p>
            </div>

            {/* Product Summary Card (Matching screenshot perfectly) */}
            <div className="w-full bg-[#F4F8FE] border border-blue-200/80 rounded-2xl sm:rounded-3xl p-3.5 sm:p-4 flex items-center gap-3 shadow-2xs">
                {/* 1. Thumbnail Image or Placeholder */}
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl overflow-hidden shrink-0 shadow-2xs flex items-center justify-center bg-white border border-slate-100">
                    {firstImage ? (
                        <img
                            src={firstImage}
                            alt={product.name}
                            className="w-full h-full object-cover"
                        />
                    ) : (
                        <div className="w-full h-full bg-[#FED7AA] flex items-center justify-center">
                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="3"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="w-6 h-6 text-white"
                            >
                                <path d="M6 19V9a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v10" />
                            </svg>
                        </div>
                    )}
                </div>

                {/* 2. Middle: Title, Category & Available on menu */}
                <div className="flex-1 min-w-0 pr-1">
                    <h4 className="text-base sm:text-lg font-black text-[#0B1527] truncate leading-tight">
                        {product.name}
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-500 font-medium truncate mt-0.5">
                        {categoryName}
                    </p>
                    <p className="text-[11px] sm:text-xs font-bold text-[#00A86B] whitespace-nowrap mt-1 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-[#00A86B] shrink-0" />
                        <span>Available on menu</span>
                    </p>
                </div>

                {/* 3. Right: Price & Edit Pencil Button */}
                <div className="shrink-0 flex flex-col items-end justify-between self-stretch py-0.5 pl-1.5">
                    <span className="text-base sm:text-lg font-black text-[#0052FF] whitespace-nowrap">
                        {priceText}
                    </span>

                    {onEditProduct && (
                        <button
                            type="button"
                            onClick={() => onEditProduct(product)}
                            title="Edit product"
                            className="w-8 h-8 rounded-full border border-slate-200/90 bg-white hover:bg-slate-50 text-slate-500 hover:text-[#0052FF] flex items-center justify-center shadow-2xs transition-all cursor-pointer active:scale-95"
                        >
                            <Pencil className="w-3.5 h-3.5" />
                        </button>
                    )}
                </div>
            </div>

            {/* Optional 2-second visual progress countdown bar */}
            {autoClose && (
                <div className="w-full bg-slate-100 rounded-full h-1 overflow-hidden mt-4">
                    <motion.div
                        initial={{ width: "100%" }}
                        animate={{ width: "0%" }}
                        transition={{ duration: autoCloseSeconds || 2, ease: "linear" }}
                        className="h-full bg-[#0052FF]"
                    />
                </div>
            )}

            {/* Optional Action Buttons (Only shown if showActionButtons is true) */}
            {showActionButtons && (
                <div className="space-y-2.5 sm:space-y-3 pt-3">
                    {onAddAnotherProduct && (
                        <button
                            type="button"
                            onClick={onAddAnotherProduct}
                            className="w-full py-3.5 sm:py-4 px-5 sm:px-6 rounded-full bg-[#0052FF] hover:bg-blue-600 active:bg-blue-700 text-white font-bold text-sm sm:text-base shadow-md shadow-blue-500/25 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-[0.99]"
                        >
                            <Plus className="w-4 h-4 sm:w-5 sm:h-5 stroke-[3]" />
                            <span>
                                Add another product
                            </span>
                        </button>
                    )}

                    {onPickDifferentCategory && (
                        <button
                            type="button"
                            onClick={onPickDifferentCategory}
                            className="w-full py-3 sm:py-3.5 px-5 sm:px-6 rounded-full border-2 border-blue-200 hover:border-[#0052FF] bg-white text-[#0052FF] hover:bg-blue-50/25 font-bold text-sm sm:text-base flex items-center justify-center transition-all cursor-pointer active:scale-[0.99]"
                        >
                            <span>
                                Pick a different category
                            </span>
                        </button>
                    )}

                    {onFinishAndPublish && (
                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2.5">
                            <button
                                type="button"
                                onClick={onPickDifferentCategory}
                                className="py-2.5 px-3.5 sm:px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-all inline-flex items-center gap-1.5 cursor-pointer active:scale-95"
                            >
                                <ArrowLeft className="w-3.5 h-3.5" />
                                <span>Categories</span>
                            </button>

                            <button
                                type="button"
                                onClick={onFinishAndPublish}
                                className="flex-1 py-2.5 sm:py-3 px-5 sm:px-6 bg-[#0052FF] hover:bg-blue-600 active:bg-blue-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md shadow-blue-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
                            >
                                <span>Finish & Publish</span>
                                <ArrowRight className="w-4 h-4" />
                            </button>
                        </div>
                    )}
                </div>
            )}
        </motion.div>
    )
}

export default ProductAddedSuccess
