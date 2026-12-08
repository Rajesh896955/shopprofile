"use client"

import React from "react"
import Link from "next/link"
import {
    ArrowLeft,
    Search,
    ShoppingCart,
    X,
    ShoppingBag,
    Plus,
    Minus,
    ChevronRight
} from "lucide-react"
import { ShopData } from "./shop-data"

interface ShopCategoryViewProps {
    data: ShopData
}

export function ShopCategoryView({ data }: ShopCategoryViewProps) {
    const {
        selectedCategory,
        setSelectedCategory,
        selectedSubCategory,
        setSelectedSubCategory,
        searchQuery,
        setSearchQuery,
        showCategorySearch,
        setShowCategorySearch,
        subCategoriesForCurrent,
        filteredProducts,
        cartQuantities,
        addToCart,
        decrementCart,
        setSelectedProduct,
        setActiveModalImageIndex,
        setShowCartModal,
        totalCartCount,
        t,
        shopProfile,
        categoryMetadata,
        shopCategories
    } = data

    const currentCategory = (categoryMetadata || []).find(
        (c) => c.name.toLowerCase() === (selectedCategory || "").toLowerCase()
    ) || (shopCategories || []).find(
        (c) => c.id === selectedCategory || c.name.toLowerCase() === (selectedCategory || "").toLowerCase()
    )
    const displayCategoryTitle = currentCategory ? currentCategory.name : (selectedCategory || "").replace(/^cat-/, "")

    return (
        <div className="min-h-screen bg-white text-slate-900 pb-2 animate-in fade-in duration-150">
            {/* Sticky Top Header: [ ← ]   Category Title   [ 🔍 ] */}
            <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md px-4 py-3 sm:py-4 border-b border-slate-100 flex items-center justify-between gap-3 max-w-2xl mx-auto">
                <button
                    type="button"
                    onClick={() => {
                        setSelectedCategory(null)
                        setSelectedSubCategory(null)
                        setSearchQuery("")
                        setShowCategorySearch(false)
                    }}
                    className="w-10 h-10 rounded-full hover:bg-slate-100 active:bg-slate-200 flex items-center justify-center text-slate-900 transition-colors cursor-pointer shrink-0 -ml-1.5"
                    title={t.backToCategories}
                >
                    <ArrowLeft className="w-6 h-6 text-slate-900" />
                </button>

                <h1 className="text-xl sm:text-2xl font-bold text-slate-900 text-center truncate flex-1 tracking-tight">
                    {searchQuery && !selectedCategory
                        ? t.searchResultsFor(searchQuery)
                        : selectedCategory === "all"
                            ? t.allProducts
                            : displayCategoryTitle}
                </h1>

                <div className="flex items-center gap-1.5 shrink-0 -mr-1.5">
                    {/* Cart Button */}
                    <button
                        type="button"
                        onClick={() => setShowCartModal(true)}
                        className="w-9 h-9 sm:w-10 sm:h-10 rounded-full hover:bg-blue-50 active:bg-blue-100 flex items-center justify-center text-slate-900 hover:text-[#0052FF] transition-all cursor-pointer relative"
                        title={t.cartTitle}
                    >
                        <ShoppingCart className="w-4 h-4 sm:w-5 sm:h-5" />
                        {totalCartCount > 0 && (
                            <span className="absolute top-1 right-0.5 sm:top-1.5 sm:right-1 bg-red-500 text-white text-[8.5px] sm:text-[9px] font-black w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full flex items-center justify-center shadow-xs animate-in zoom-in-50">
                                {totalCartCount}
                            </span>
                        )}
                    </button>

                    <button
                        type="button"
                        onClick={() => setShowCategorySearch((prev) => !prev)}
                        className={`w-10 h-10 rounded-full flex items-center justify-center transition-all cursor-pointer ${showCategorySearch || searchQuery
                            ? "bg-blue-50 text-[#0052FF]"
                            : "hover:bg-slate-100 active:bg-slate-200 text-slate-900"
                            }`}
                        title={t.searchButton}
                    >
                        <Search className="w-6 h-6 text-slate-900" />
                    </button>
                </div>
            </div>

            <div className="max-w-2xl mx-auto px-4 pt-2.5 space-y-3">
                {/* Search Input Bar (Dropdown toggle or active search) */}
                {showCategorySearch && (
                    <div className="relative animate-in fade-in slide-in-from-top-1 duration-150">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder={t.searchPlaceholder}
                            autoFocus
                            className="w-full bg-slate-100 hover:bg-slate-200/70 focus:bg-white pl-10 pr-9 py-2.5 rounded-2xl text-sm font-semibold text-slate-900 placeholder:text-slate-400 border border-transparent focus:border-[#0052FF] focus:outline-hidden transition-all shadow-2xs"
                        />
                        {searchQuery && (
                            <button
                                type="button"
                                onClick={() => setSearchQuery("")}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                            >
                                <X className="w-3.5 h-3.5" />
                            </button>
                        )}
                    </div>
                )}

                {/* Subcategory Filter Pills (Horizontal Scroll Row) */}
                {subCategoriesForCurrent.length > 0 && (
                    <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-0.5 no-scrollbar">
                        <button
                            type="button"
                            onClick={() => setSelectedSubCategory(null)}
                            className={`py-1.5 px-4 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer shrink-0 select-none ${!selectedSubCategory
                                ? "bg-[#0052FF] text-white shadow-xs"
                                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                                }`}
                        >
                            {t.all}
                        </button>

                        {subCategoriesForCurrent.map((subCat) => {
                            const isSelected = selectedSubCategory?.toLowerCase() === subCat.toLowerCase()
                            return (
                                <button
                                    key={subCat}
                                    type="button"
                                    onClick={() => setSelectedSubCategory(isSelected ? null : subCat)}
                                    className={`py-1.5 px-4 rounded-full text-xs sm:text-sm transition-all cursor-pointer shrink-0 select-none ${isSelected
                                        ? "bg-[#0052FF] text-white shadow-xs font-bold"
                                        : "bg-slate-100 text-slate-700 hover:bg-slate-200 font-medium"
                                        }`}
                                >
                                    {subCat}
                                </button>
                            )
                        })}
                    </div>
                )}

                {/* Products List (Exact clean list row design from reference image) */}
                {filteredProducts.length === 0 ? (
                    <div className="text-center py-16 px-4 bg-white rounded-3xl border border-dashed border-slate-200 max-w-sm mx-auto shadow-2xs">
                        <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#0052FF] flex items-center justify-center mx-auto mb-2.5">
                            <ShoppingBag className="w-6 h-6" />
                        </div>
                        <h3 className="text-sm font-black text-[#0A2540] mb-0.5">{t.noProductsFound}</h3>
                        <p className="text-xs text-slate-500 mb-4">
                            {searchQuery || selectedSubCategory ? t.tryDifferentSearch : t.noProductsInCategory}
                        </p>
                        <button
                            type="button"
                            onClick={() => {
                                setSelectedCategory(null)
                                setSelectedSubCategory(null)
                                setSearchQuery("")
                                setShowCategorySearch(false)
                            }}
                            className="py-2 px-4 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#0052FF] text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5"
                        >
                            <ArrowLeft className="w-3.5 h-3.5" />
                            <span>{t.backToCategories}</span>
                        </button>
                    </div>
                ) : (
                    <div className="bg-white divide-y divide-slate-100 overflow-hidden">
                        {filteredProducts.filter((product) => product.inStock === true).map((product) => {
                            const coverImg = product.images && product.images.length > 0 ? product.images[0] : ""
                            const itemQty = cartQuantities[product.id] || 0
                            const subtitleText = product.quantity || product.description || ""

                            return (
                                <div
                                    key={product.id}
                                    onClick={() => {
                                        setSelectedProduct(product)
                                        setActiveModalImageIndex(0)
                                    }}
                                    className="py-2.5 sm:py-3 px-1 sm:px-2 flex items-center justify-between gap-3 sm:gap-4 hover:bg-slate-50/70 transition-colors cursor-pointer group select-none"
                                >
                                    {/* Left: Product Image Box with "+" / Stepper on Top-Right Corner */}
                                    <div className="w-20 h-20 sm:w-22 sm:h-22 md:w-24 md:h-24 shrink-0 rounded-2xl bg-slate-100 border border-slate-200/80 overflow-hidden shadow-2xs relative flex items-center justify-center">
                                        {coverImg ? (
                                            <img
                                                src={coverImg}
                                                alt={product.name}
                                                loading="eager"
                                                decoding="async"
                                                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-200 [image-rendering:-webkit-optimize-contrast]"
                                            />
                                        ) : (
                                            <ShoppingBag className="w-8 h-8 text-slate-300 stroke-1" />
                                        )}

                                        {/* "+" Icon / Stepper on Top-Right Corner of Product Image */}
                                        <div className="absolute top-1 right-1 z-10" onClick={(e) => e.stopPropagation()}>
                                            {itemQty > 0 ? (
                                                <div className="flex items-center bg-[#0052FF] text-white rounded-lg sm:rounded-xl shadow-md overflow-hidden h-6 sm:h-7 border border-blue-400 animate-in zoom-in-95 duration-100">
                                                    <button
                                                        type="button"
                                                        onClick={(e) => decrementCart(product.id, e)}
                                                        className="w-5 sm:w-6 h-full flex items-center justify-center hover:bg-blue-700 active:bg-blue-800 text-white transition-colors cursor-pointer select-none"
                                                        title="Decrease"
                                                    >
                                                        <Minus className="w-3 h-3 stroke-[2.5]" />
                                                    </button>
                                                    <span className="px-1 text-[10px] sm:text-xs font-black select-none min-w-[14px] text-center text-white">
                                                        {itemQty}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={(e) => addToCart(product.id, e)}
                                                        className="w-5 sm:w-6 h-full flex items-center justify-center hover:bg-blue-700 active:bg-blue-800 text-white transition-colors cursor-pointer select-none"
                                                        title="Increase"
                                                    >
                                                        <Plus className="w-3 h-3 stroke-[2.5]" />
                                                    </button>
                                                </div>
                                            ) : (
                                                <button
                                                    type="button"
                                                    onClick={(e) => addToCart(product.id, e)}
                                                    className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg sm:rounded-xl bg-white/95 hover:bg-white active:bg-blue-50 text-[#0052FF] border border-slate-200 shadow-md flex items-center justify-center font-black transition-all active:scale-90 cursor-pointer"
                                                    title="Add"
                                                >
                                                    <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.5]" />
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    {/* Middle: Title & Subtitle */}
                                    <div className="flex-1 min-w-0 pr-2">
                                        <h3 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-[#0052FF] transition-colors leading-tight truncate">
                                            {product.name}
                                        </h3>
                                        {subtitleText && (
                                            <p className="text-xs sm:text-sm text-slate-400 font-medium truncate mt-1">
                                                {subtitleText}
                                            </p>
                                        )}
                                    </div>

                                    {/* Right: Price */}
                                    <div className="shrink-0 text-right">
                                        <p className="text-base sm:text-lg font-bold text-[#0052FF]">
                                            {product.price.startsWith("€") || product.price.startsWith("$") ? product.price : `€ ${product.price}`}
                                        </p>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                )}
            </div>

            {/* ── STORE ADVERTISEMENT & FOOTER BANNER ── */}
            <footer className="mt-8 pt-6 border-t border-slate-200/80 bg-gradient-to-b from-transparent to-slate-50">
                <div className="max-w-2xl mx-auto px-4 space-y-6">
                    {/* Ad Promo Card */}
                    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0A2540] via-[#0F3254] to-[#0052FF] p-5 sm:p-7 text-white shadow-xl shadow-blue-900/10">
                        <div className="absolute top-0 right-0 -mt-6 -mr-6 w-40 h-40 rounded-full bg-blue-400/20 blur-2xl pointer-events-none" />
                        <div className="absolute bottom-0 left-0 -mb-6 -ml-6 w-40 h-40 rounded-full bg-indigo-500/20 blur-2xl pointer-events-none" />

                        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                            <div className="space-y-1.5 max-w-md">
                                <h3 className="text-base sm:text-lg font-black text-white tracking-tight leading-snug">
                                    {t.adHeadline}
                                </h3>
                                <p className="text-xs text-slate-300 font-medium leading-relaxed">
                                    {t.adSubtitle}
                                </p>
                            </div>

                            <div className="shrink-0 pt-1 sm:pt-0">
                                <Link
                                    href="/store-profile"
                                    className="inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-2xl bg-white hover:bg-blue-50 text-[#0052FF] font-black text-xs transition-all shadow-md active:scale-95 cursor-pointer"
                                >
                                    <span>{t.adCta}</span>
                                    <ChevronRight className="w-3.5 h-3.5 stroke-[2.5]" />
                                </Link>
                            </div>
                        </div>
                    </div>

                    {/* Footer Bottom Links & Copyright */}
                    <div className="pt-3 pb-1 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 font-medium border-t border-slate-200/60">
                        <div className="flex items-center gap-1.5">
                            <Link
                                href="/"
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 hover:bg-blue-50 active:bg-blue-100 text-slate-700 hover:text-[#0052FF] text-xs sm:text-sm font-bold transition-all border border-slate-200/80 shadow-2xs active:scale-95 cursor-pointer"
                            >
                                <span>{t.poweredBy}</span>
                                <ChevronRight className="w-3.5 h-3.5 text-[#0052FF]" />
                            </Link>
                        </div>

                        <div className="flex flex-wrap items-center justify-center sm:justify-end gap-x-3 gap-y-1 text-[11px] sm:text-xs">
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
