"use client"

import React from "react"
import Link from "next/link"
import {
    Store,
    X,
    Lock,
    ChevronRight,
    ChevronLeft,
    Plus,
    Minus
} from "lucide-react"
import { ShopProfile, ProductItem } from "@/app/store-profile/types"
import { Language, TranslationDict, ShopData } from "./shop-data"

/* ══════════════════════════════════════════════════════════════════
   1. LOADING VIEW (Store Icon + 4 Dots Slider Animation)
   ══════════════════════════════════════════════════════════════════ */
export interface ShopLoadingViewProps {
    mounted: boolean
    shopProfile: ShopProfile | null
    lang: Language
}

export function ShopLoadingView({ mounted, shopProfile, lang }: ShopLoadingViewProps) {
    return (
        <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-6 select-none font-sans">
            <style>{`
                @keyframes dotSliderWave {
                    0%, 100% {
                        transform: translateY(0) scale(0.85);
                        opacity: 0.3;
                    }
                    50% {
                        transform: translateY(-9px) scale(1.25);
                        opacity: 1;
                    }
                }
                .dot-slide-1 { animation: dotSliderWave 1.2s cubic-bezier(0.4, 0, 0.2, 1) infinite; animation-delay: 0s; }
                .dot-slide-2 { animation: dotSliderWave 1.2s cubic-bezier(0.4, 0, 0.2, 1) infinite; animation-delay: 0.18s; }
                .dot-slide-3 { animation: dotSliderWave 1.2s cubic-bezier(0.4, 0, 0.2, 1) infinite; animation-delay: 0.36s; }
                .dot-slide-4 { animation: dotSliderWave 1.2s cubic-bezier(0.4, 0, 0.2, 1) infinite; animation-delay: 0.54s; }
            `}</style>

            <div className="flex flex-col items-center justify-center text-center space-y-4 max-w-xs animate-in fade-in zoom-in-95 duration-200">
                {/* Store Profile Icon / Logo */}
                <div className="relative">
                    <div className="absolute -inset-2 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-3xl blur-md opacity-25 animate-pulse" />
                    <div className="relative w-20 h-20 sm:w-22 sm:h-22 rounded-3xl bg-white border border-slate-200/90 shadow-xl flex items-center justify-center p-2.5 overflow-hidden">
                        {mounted && shopProfile?.logo ? (
                            <img
                                src={shopProfile.logo}
                                alt={shopProfile.businessName || "Store"}
                                className="w-full h-full object-cover rounded-2xl"
                            />
                        ) : (
                            <div className="w-full h-full rounded-2xl bg-gradient-to-br from-[#0052FF] to-[#1E62F5] flex items-center justify-center shadow-inner text-white">
                                <Store className="w-9 h-9 text-white stroke-[2.2]" />
                            </div>
                        )}
                    </div>
                </div>

                {/* Store Name if available */}
                {mounted && shopProfile?.businessName && (
                    <h2 className="text-base sm:text-lg font-black text-[#0A2540] truncate max-w-[240px]">
                        {shopProfile.businessName}
                    </h2>
                )}

                {/* 4 dots sliding 1-by-1 */}
                <div className="flex items-center justify-center gap-2.5 pt-1 pb-1">
                    <div className="w-3 h-3 rounded-full bg-[#0052FF] dot-slide-1" />
                    <div className="w-3 h-3 rounded-full bg-[#0052FF] dot-slide-2" />
                    <div className="w-3 h-3 rounded-full bg-[#0052FF] dot-slide-3" />
                    <div className="w-3 h-3 rounded-full bg-[#0052FF] dot-slide-4" />
                </div>

                <p className="text-xs font-bold text-slate-400 tracking-wide">
                    Loading Store Profile...
                </p>
            </div>
        </div>
    )
}

/* ══════════════════════════════════════════════════════════════════
   2. TRIAL EXPIRATION GUARD VIEW
   ══════════════════════════════════════════════════════════════════ */
export interface ShopTrialExpiredViewProps {
    businessName: string
    lang: Language
    setLang: (lang: Language) => void
}

export function ShopTrialExpiredView({ businessName, lang, setLang }: ShopTrialExpiredViewProps) {
    return (
        <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col justify-between font-sans">
            {/* Minimal Header */}
            <header className="bg-white border-b border-slate-200 py-4 px-6 shadow-2xs">
                <div className="max-w-5xl mx-auto flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Store className="w-5 h-5 text-[#0052FF]" />
                        <h1 className="text-base sm:text-lg font-black text-[#0A2540]">{businessName}</h1>
                    </div>
                </div>
            </header>

            {/* Inactive Notice Body */}
            <main className="max-w-md mx-auto px-4 py-16 text-center space-y-5">
                <div className="relative w-20 h-20 rounded-3xl bg-rose-50 border-2 border-rose-200 text-rose-600 flex items-center justify-center mx-auto shadow-sm">
                    <Store className="w-10 h-10" />
                    <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-md">
                        <Lock className="w-3.5 h-3.5" />
                    </div>
                </div>

                <div className="space-y-2">
                    <h2 className="text-xl sm:text-2xl font-black text-[#0A2540]">
                        Store Temporarily Unavailable
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
                        This store&apos;s 14-day free trial period has ended. The store owner needs to reactivate their subscription to restore public catalog access.
                    </p>
                </div>

                <div className="pt-2">
                    <Link
                        href="/store-profile"
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#0052FF] hover:bg-blue-600 text-white font-black text-xs sm:text-sm transition-all shadow-md shadow-blue-500/20 active:scale-95 cursor-pointer"
                    >
                        <span>Store Owner Login / Upgrade</span>
                        <ChevronRight className="w-4 h-4" />
                    </Link>
                </div>
            </main>

            {/* Footer */}
            <footer className="py-6 text-center border-t border-slate-200/80 bg-white">
                <Link
                    href="/"
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-100 hover:bg-blue-50 active:bg-blue-100 text-slate-700 hover:text-[#0052FF] text-xs font-bold transition-all border border-slate-200/80 shadow-2xs active:scale-95 cursor-pointer"
                >
                    <span>Powered by ShopProfile</span>
                    <ChevronRight className="w-3.5 h-3.5 text-[#0052FF]" />
                </Link>
            </footer>
        </div>
    )
}

/* ══════════════════════════════════════════════════════════════════
   3. PRODUCT PHOTO GALLERY & FULL DETAILS MODAL
   ══════════════════════════════════════════════════════════════════ */
export interface ProductDetailsModalProps {
    selectedProduct: ProductItem | null
    onClose: () => void
    activeModalImageIndex: number
    setActiveModalImageIndex: (idx: number) => void
    cartQuantities: Record<string, number>
    addToCart: (productId: string, e?: React.MouseEvent) => void
    decrementCart: (productId: string, e?: React.MouseEvent) => void
    lang: Language
    t: TranslationDict
}

export function ProductDetailsModal({
    selectedProduct,
    onClose,
    activeModalImageIndex,
    setActiveModalImageIndex,
    cartQuantities,
    addToCart,
    decrementCart,
    lang,
    t
}: ProductDetailsModalProps) {
    if (!selectedProduct) return null

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
            onClick={onClose}
        >
            <div
                className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl space-y-5 animate-in zoom-in-95 duration-200 p-6 sm:p-8 max-h-[92vh] overflow-y-auto relative"
                onClick={(e) => e.stopPropagation()}
            >
                <button
                    type="button"
                    onClick={onClose}
                    className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black transition-colors"
                >
                    <X className="w-4 h-4" />
                </button>

                {selectedProduct.images && selectedProduct.images.length > 0 && (
                    <div className="space-y-2.5">
                        <div className="w-full aspect-square max-h-80 sm:max-h-[420px] bg-slate-50 rounded-2xl overflow-hidden border border-slate-200/80 flex items-center justify-center relative shadow-xs p-2">
                            <img
                                src={selectedProduct.images[activeModalImageIndex] || selectedProduct.images[0]}
                                alt={selectedProduct.name}
                                className="w-full h-full object-contain object-center"
                            />
                        </div>
                        {selectedProduct.images.length > 1 && (
                            <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-0.5 no-scrollbar">
                                {selectedProduct.images.map((imgUrl: string, idx: number) => (
                                    <button
                                        key={idx}
                                        type="button"
                                        onClick={() => setActiveModalImageIndex(idx)}
                                        className={`w-14 h-14 sm:w-16 sm:h-16 aspect-square rounded-xl overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${activeModalImageIndex === idx
                                            ? "border-[#0052FF] shadow-sm scale-95"
                                            : "border-slate-200 opacity-70 hover:opacity-100"
                                            }`}
                                    >
                                        <img
                                            src={imgUrl}
                                            alt={`Photo ${idx + 1}`}
                                            className="w-full h-full object-cover object-center"
                                        />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                <div className="space-y-2">
                    <div className="flex items-start justify-between gap-3">
                        <div>
                            {selectedProduct.categoryName && (
                                <span className="text-[10px] font-black text-[#0052FF] uppercase tracking-wider">
                                    {selectedProduct.categoryName}
                                </span>
                            )}
                            <h2 className="text-lg font-black text-[#0A2540] leading-snug">
                                {selectedProduct.name}
                            </h2>
                        </div>
                        <span className="text-lg font-black text-[#0052FF] bg-blue-50 px-2.5 py-0.5 rounded-xl">
                            {selectedProduct.price}
                        </span>
                    </div>

                    {selectedProduct.quantity && (
                        <p className="text-xs text-slate-600 font-bold">
                            {t.portionSize} <span className="text-slate-900">{selectedProduct.quantity}</span>
                        </p>
                    )}

                    {selectedProduct.description && (
                        <div
                            className="text-xs text-slate-700 leading-relaxed border-t border-slate-100 pt-2.5"
                            dangerouslySetInnerHTML={{ __html: selectedProduct.description }}
                        />
                    )}
                </div>

                <div className="pt-2 flex items-center gap-3">
                    {cartQuantities[selectedProduct.id] ? (
                        <div className="flex items-center bg-blue-100 text-[#0052FF] rounded-xl shadow-2xs overflow-hidden h-11 flex-1 justify-between px-2 border border-blue-200">
                            <button
                                type="button"
                                onClick={(e) => decrementCart(selectedProduct.id, e)}
                                className="w-10 h-full flex items-center justify-center hover:bg-blue-200 active:bg-blue-300 text-[#0052FF] transition-colors cursor-pointer select-none"
                                title="Decrease"
                            >
                                <Minus className="w-4 h-4 stroke-[2.5]" />
                            </button>
                            <span className="font-black text-sm select-none text-[#0052FF]">
                                {cartQuantities[selectedProduct.id]}
                            </span>
                            <button
                                type="button"
                                onClick={(e) => addToCart(selectedProduct.id, e)}
                                className="w-10 h-full flex items-center justify-center hover:bg-blue-200 active:bg-blue-300 text-[#0052FF] transition-colors cursor-pointer select-none"
                                title="Increase"
                            >
                                <Plus className="w-4 h-4 stroke-[2.5]" />
                            </button>
                        </div>
                    ) : (
                        <button
                            type="button"
                            onClick={(e) => addToCart(selectedProduct.id, e)}
                            className="flex-1 py-3 px-4 rounded-xl bg-[#0052FF] hover:bg-blue-600 text-white text-xs sm:text-sm font-black transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-blue-500/20 active:scale-98"
                        >
                            <Plus className="w-4 h-4 stroke-[2.5]" />
                            <span>Add to Cart</span>
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={(e) => {
                            if (!cartQuantities[selectedProduct.id]) {
                                addToCart(selectedProduct.id, e)
                            }
                            onClose()
                        }}
                        className="flex-1 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-black transition-colors cursor-pointer shadow-md shadow-emerald-600/20 active:scale-98"
                    >
                        Buy Now
                    </button>
                </div>
            </div>
        </div>
    )
}

/* ══════════════════════════════════════════════════════════════════
   4. FULL-SCREEN SHOP PHOTO VIEWER MODAL
   ══════════════════════════════════════════════════════════════════ */
export interface ShopPhotoViewerModalProps {
    selectedShopImageModal: string | null
    onClose: () => void
    shopImages: string[]
    businessName: string
    setSelectedShopImageModal: (url: string | null) => void
}

export function ShopPhotoViewerModal({
    selectedShopImageModal,
    onClose,
    shopImages,
    businessName,
    setSelectedShopImageModal
}: ShopPhotoViewerModalProps) {
    if (!selectedShopImageModal) return null

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
            onClick={onClose}
        >
            <div
                className="relative max-w-4xl w-full bg-slate-900 rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl p-2 sm:p-3 animate-in zoom-in-95 duration-200"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Close button */}
                <button
                    type="button"
                    onClick={onClose}
                    className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-black/70 hover:bg-black text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                    <X className="w-5 h-5" />
                </button>

                {/* Main Image */}
                <div className="w-full max-h-[75vh] sm:max-h-[80vh] flex items-center justify-center rounded-xl sm:rounded-2xl overflow-hidden bg-black">
                    <img
                        src={selectedShopImageModal}
                        alt={businessName}
                        className="max-w-full max-h-[75vh] sm:max-h-[80vh] object-contain rounded-xl sm:rounded-2xl"
                    />
                </div>

                {/* Bottom Navigation & Controls */}
                {shopImages.length > 1 && (
                    <div className="flex items-center justify-between px-3 pt-3 pb-1 text-white">
                        <span className="text-xs font-bold text-slate-300">
                            {businessName} ({shopImages.indexOf(selectedShopImageModal) + 1} / {shopImages.length})
                        </span>
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => {
                                    const curr = shopImages.indexOf(selectedShopImageModal)
                                    const prev = curr <= 0 ? shopImages.length - 1 : curr - 1
                                    setSelectedShopImageModal(shopImages[prev])
                                }}
                                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white transition-colors cursor-pointer"
                                title="Previous photo"
                            >
                                <ChevronLeft className="w-4 h-4" />
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    const curr = shopImages.indexOf(selectedShopImageModal)
                                    const next = curr >= shopImages.length - 1 ? 0 : curr + 1
                                    setSelectedShopImageModal(shopImages[next])
                                }}
                                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white transition-colors cursor-pointer"
                                title="Next photo"
                            >
                                <ChevronRight className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

/* ══════════════════════════════════════════════════════════════════
   5. COMPOSITE MODALS COMPONENT
   ══════════════════════════════════════════════════════════════════ */
export interface ShopModalsProps {
    data: ShopData
}

export function ShopModals({ data }: ShopModalsProps) {
    return (
        <>
            <ProductDetailsModal
                selectedProduct={data.selectedProduct}
                onClose={() => data.setSelectedProduct(null)}
                activeModalImageIndex={data.activeModalImageIndex}
                setActiveModalImageIndex={data.setActiveModalImageIndex}
                cartQuantities={data.cartQuantities}
                addToCart={data.addToCart}
                decrementCart={data.decrementCart}
                lang={data.lang}
                t={data.t}
            />

            <ShopPhotoViewerModal
                selectedShopImageModal={data.selectedShopImageModal}
                onClose={() => data.setSelectedShopImageModal(null)}
                shopImages={data.shopImages}
                businessName={data.businessName}
                setSelectedShopImageModal={data.setSelectedShopImageModal}
            />
        </>
    )
}
