"use client"

import React, { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { toast } from "sonner"
import { db } from "@/lib/firebase"
import { doc, setDoc, deleteField, serverTimestamp } from "firebase/firestore"
import {
    Layers,
    Search,
    Plus,
    X,
    Trash2,
    ShoppingBag,
    Loader2,
    Image as ImageIcon,
    Eye,
    Edit3,
    GripVertical,
    MoreVertical,
    Folder
} from "lucide-react"
import {
    ProductCategory,
    ProductItem,
    TEXTS
} from "./types"

export interface ProductCatalogTabsProps {
    t: (typeof TEXTS)["en"]
    lang: "en" | "de"
    catalogMainTab: "products" | "categories"
    setCatalogMainTab: (tab: "products" | "categories") => void
    categorySearchQuery: string
    setCategorySearchQuery: (q: string) => void
    filteredCategoryList: ProductCategory[]
    customCategories: ProductCategory[]
    activeCategoryTab: string
    setActiveCategoryTab: (tab: string) => void
    products: ProductItem[]
    displayedProducts: ProductItem[]
    filteredProducts: ProductItem[]
    searchQuery: string
    setSearchQuery: (q: string) => void
    isLoadingProducts: boolean
    hasMore: boolean
    isLoadingMore: boolean
    handleLoadMore: () => void
    loadMoreSentinelRef: React.RefObject<HTMLDivElement | null>
    openAddProductModal: (preselectedCategoryName?: string) => void
    openEditProductModal: (product: ProductItem) => void
    handleDeleteCategory: (id: string, name: string) => void
    handleDeleteProduct: (id: string, name: string) => void
    handleToggleProductOnline?: (productId: string, requestedStatus?: boolean) => Promise<void> | void
    setShowCategoryModal: (show: boolean) => void
    openAddCategoryModal?: () => void
    openEditCategoryModal?: (cat: ProductCategory) => void
    setShowProductModal: (show: boolean) => void
    editingProduct: ProductItem | null
    setViewingProduct: (product: ProductItem | null) => void
    setActiveViewImageIndex: (index: number) => void
    activeCategoryMenuId: string | null
    setActiveCategoryMenuId: React.Dispatch<React.SetStateAction<string | null>>
}

export const ProductCatalogTabs: React.FC<ProductCatalogTabsProps> = ({
    t,
    lang,
    catalogMainTab,
    setCatalogMainTab,
    categorySearchQuery,
    setCategorySearchQuery,
    filteredCategoryList,
    customCategories,
    activeCategoryTab,
    setActiveCategoryTab,
    products,
    displayedProducts,
    filteredProducts,
    searchQuery,
    setSearchQuery,
    isLoadingProducts,
    hasMore,
    isLoadingMore,
    handleLoadMore,
    loadMoreSentinelRef,
    openAddProductModal,
    openEditProductModal,
    handleDeleteCategory,
    handleDeleteProduct,
    handleToggleProductOnline,
    setShowCategoryModal,
    openAddCategoryModal,
    openEditCategoryModal,
    setShowProductModal,
    editingProduct,
    setViewingProduct,
    setActiveViewImageIndex,
    activeCategoryMenuId,
    setActiveCategoryMenuId
}) => {
    const [activeProductMenuId, setActiveProductMenuId] = useState<string | null>(null)

    // Stock Status Map persisted to localStorage
    const [stockStatusMap, setStockStatusMap] = useState<Record<string, boolean>>(() => {
        if (typeof window !== "undefined") {
            try {
                const saved = localStorage.getItem("diiconnect_product_stock_status")
                if (saved) return JSON.parse(saved)
            } catch { }
        }
        return {}
    })

    const toggleStockStatus = async (productId: string, e?: React.MouseEvent) => {
        if (e) {
            e.stopPropagation()
        }

        const prod = products.find((p) => p.id === productId)
        const current = Boolean(
            prod?.inStock === true ||
            (prod?.inStock === undefined && stockStatusMap[productId] === true)
        )
        const next = !current

        // 1. Instant state update in stockStatusMap
        setStockStatusMap((prev) => {
            const updated = { ...prev, [productId]: next }
            if (typeof window !== "undefined") {
                try {
                    localStorage.setItem("diiconnect_product_stock_status", JSON.stringify(updated))
                } catch { }
            }
            return updated
        })

        // 2. Delegate to controller if provided
        if (handleToggleProductOnline) {
            await handleToggleProductOnline(productId, next)
        } else {
            // Direct Firestore update fallback (inStock only, delete online field)
            try {
                await setDoc(
                    doc(db, "shopProducts", productId),
                    {
                        inStock: next,
                        online: deleteField(),
                        updatedAt: serverTimestamp()
                    },
                    { merge: true }
                )
                toast.success(
                    next
                        ? "Marked as in stock"
                        : "Marked as out of stock"
                )
            } catch (err) {
                console.warn("Direct Firestore update failed for product stock status:", err)
            }
        }
    }

    // Auto-close open 3-dots menus when clicking anywhere outside
    useEffect(() => {
        const handleClickOutside = () => {
            setActiveProductMenuId(null)
            setActiveCategoryMenuId(null)
        }
        if (activeProductMenuId || activeCategoryMenuId) {
            window.addEventListener("click", handleClickOutside)
            return () => window.removeEventListener("click", handleClickOutside)
        }
    }, [activeProductMenuId, activeCategoryMenuId, setActiveCategoryMenuId])

    const formatDisplayPrice = (price: string) => {
        if (!price) return "€ 0,00"
        let clean = price.trim()
        if (!clean.startsWith("€") && !clean.startsWith("$") && !clean.startsWith("₹") && !clean.startsWith("£")) {
            clean = `€ ${clean}`
        }
        return clean
    }

    const getCategoryProductCount = (catId: string, catName: string) => {
        const cName = catName.trim().toLowerCase()
        const cId = (catId || "").toLowerCase()
        return products.filter((p) => {
            const pCat = (p.categoryName || "").trim().toLowerCase()
            const pCatClean = pCat.replace(/^cat-/, "")
            const pCatId = (p.categoryId || "").toLowerCase().trim()
            if (!pCat && !pCatId) return false
            if (["all products", "all", "cat-all"].includes(pCat)) return false
            return (
                pCat === cName ||
                (Boolean(cId) && pCat === cId) ||
                pCatClean === cName ||
                (Boolean(pCatId) && (pCatId === cId || pCatId === cName))
            )
        }).length
    }

    const PASTEL_THEMES = [
        { bg: "bg-amber-50/90", border: "border-amber-100", defaultIcon: "🍣" },
        { bg: "bg-orange-50/90", border: "border-orange-100", defaultIcon: "🍝" },
        { bg: "bg-amber-50/90", border: "border-amber-100", defaultIcon: "🍗" },
        { bg: "bg-emerald-50/90", border: "border-emerald-100", defaultIcon: "🥗" },
        { bg: "bg-pink-50/90", border: "border-pink-100", defaultIcon: "🍰" },
        { bg: "bg-blue-50/90", border: "border-blue-100", defaultIcon: "🍔" },
        { bg: "bg-purple-50/90", border: "border-purple-100", defaultIcon: "☕" },
    ]

    return (
        <div className="space-y-4 sm:space-y-6">
            <div>
                <h2 className="text-xl sm:text-2xl font-black text-[#0A2540] flex items-center gap-2">
                    <Layers className="w-5 h-5 text-[#0052FF]" />
                    <span>{t.catalogTitle}</span>
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 font-medium">
                    {t.catalogSubtitle}
                </p>
            </div>

            {/* ── TOP TABS: PRODUCTS vs CATEGORIES (Matches user screenshot) ── */}
            <div className="flex items-center border-b border-slate-200">
                <button
                    type="button"
                    onClick={() => setCatalogMainTab("products")}
                    className={`flex-1 py-3 text-center text-sm sm:text-base font-extrabold transition-all relative cursor-pointer ${catalogMainTab === "products"
                            ? "text-slate-900"
                            : "text-slate-400 hover:text-slate-600 font-semibold"
                        }`}
                >
                    <span>{t.tabProducts || "Products"}</span>
                    {catalogMainTab === "products" && (
                        <motion.div
                            layoutId="catalogMainTabIndicator"
                            className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#0052FF] rounded-full"
                        />
                    )}
                </button>

                <button
                    type="button"
                    onClick={() => setCatalogMainTab("categories")}
                    className={`flex-1 py-3 text-center text-sm sm:text-base font-extrabold transition-all relative cursor-pointer ${catalogMainTab === "categories"
                            ? "text-slate-900"
                            : "text-slate-400 hover:text-slate-600 font-semibold"
                        }`}
                >
                    <span>{t.tabCategories || "Categories"}</span>
                    {catalogMainTab === "categories" && (
                        <motion.div
                            layoutId="catalogMainTabIndicator"
                            className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#0052FF] rounded-full"
                        />
                    )}
                </button>
            </div>

            {/* ── TAB 1: CATEGORIES VIEW (Matches user's mobile screenshot) ── */}
            {catalogMainTab === "categories" && (
                <div className="space-y-3 sm:space-y-4">
                    {/* Search & Actions Bar */}
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div className="flex items-center gap-2.5 w-full sm:max-w-md">
                            <div className="relative flex-1 min-w-0">
                                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                <input
                                    type="text"
                                    placeholder={t.searchCategoriesPlaceholder || "Search categories..."}
                                    value={categorySearchQuery}
                                    onChange={(e) => setCategorySearchQuery(e.target.value)}
                                    className="w-full pl-10 pr-9 py-2.5 sm:py-3 text-xs sm:text-sm font-semibold text-slate-900 bg-slate-50/80 hover:bg-slate-50 focus:bg-white border border-slate-200 rounded-2xl outline-none focus:border-[#0052FF] transition-all placeholder:text-slate-400 shadow-2xs"
                                />
                                {categorySearchQuery && (
                                    <button
                                        type="button"
                                        onClick={() => setCategorySearchQuery("")}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 rounded-full cursor-pointer"
                                        title={t.close || "Clear"}
                                    >
                                        <X className="w-3.5 h-3.5" />
                                    </button>
                                )}
                            </div>

                            {/* Search Button on right side */}
                            <button
                                type="button"
                                className="px-4 sm:px-5 py-2.5 sm:py-3 rounded-2xl bg-[#0052FF] hover:bg-blue-600 text-white font-black text-xs sm:text-sm transition-all shadow-md shadow-blue-500/20 active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2 shrink-0 select-none"
                            >
                                <Search className="w-4 h-4 stroke-[2.5]" />
                                <span>{t.searchBtn || "Search"}</span>
                            </button>
                        </div>

                        {/* Top right side: + Add Category button (Only shown after user has added categories) */}
                        {customCategories.length > 0 && (
                            <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowProductModal(false)
                                        if (openAddCategoryModal) {
                                            openAddCategoryModal()
                                        } else {
                                            setShowCategoryModal(true)
                                        }
                                    }}
                                    className="w-full sm:w-auto py-2.5 sm:py-3 px-4 sm:px-5 rounded-2xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer shrink-0 flex items-center justify-center gap-2 select-none bg-[#0052FF] hover:bg-blue-600 text-white shadow-md shadow-blue-500/20 active:scale-95"
                                >
                                    <Plus className="w-4 h-4 stroke-[2.5]" />
                                    <span>{t.addCategoryBtn || "Add category"}</span>
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Category Cards: Mobile List (Matches User Screenshot) + Desktop Grid */}
                    {filteredCategoryList.length > 0 && (
                        <>
                            {/* Mobile View: Horizontal Category Cards (Matches User Screenshot) */}
                            <div className="flex flex-col gap-2.5 sm:hidden">
                                {filteredCategoryList.map((cat) => {
                                    const thumbImg = cat.image || (cat.images && cat.images.length > 0 ? cat.images[0] : "") || ""
                                    const count = getCategoryProductCount(cat.id, cat.name)
                                    const isMenuOpen = activeCategoryMenuId === cat.id

                                    return (
                                        <div
                                            key={cat.id}
                                            className="bg-white rounded-3xl border border-blue-100/80 shadow-2xs p-3.5 flex items-center justify-between gap-3 relative transition-all"
                                        >
                                            {/* Left: Rounded squircle avatar / image */}
                                            <div
                                                onClick={() => {
                                                    setActiveCategoryTab(cat.id)
                                                    setCatalogMainTab("products")
                                                }}
                                                className="w-[68px] h-[68px] rounded-2xl bg-blue-50/80 border border-blue-100 flex items-center justify-center shrink-0 overflow-hidden cursor-pointer shadow-inner relative"
                                            >
                                                {thumbImg ? (
                                                    <img
                                                        src={thumbImg}
                                                        alt={cat.name}
                                                        loading="lazy"
                                                        decoding="async"
                                                        className="w-full h-full object-contain object-center"
                                                    />
                                                ) : (
                                                    <div className="w-full h-full bg-blue-50/90 text-[#0052FF] flex items-center justify-center">
                                                        <Folder className="w-8 h-8 stroke-[1.5]" />
                                                    </div>
                                                )}
                                            </div>

                                            {/* Middle: Category Name & Count */}
                                            <div className="flex-1 min-w-0 pr-1 flex flex-col justify-between py-0.5">
                                                <div>
                                                    <h3
                                                        onClick={() => {
                                                            setActiveCategoryTab(cat.id)
                                                            setCatalogMainTab("products")
                                                        }}
                                                        className="text-sm font-black text-slate-900 truncate tracking-tight cursor-pointer hover:text-[#0052FF] transition-colors"
                                                        title={cat.name}
                                                    >
                                                        {cat.name}
                                                    </h3>
                                                    <p className="text-xs text-slate-500 font-medium truncate mt-0.5">
                                                        {count} Products
                                                    </p>
                                                </div>

                                                <div className="mt-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setActiveCategoryTab(cat.id)
                                                            setCatalogMainTab("products")
                                                        }}
                                                        className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0052FF] hover:underline cursor-pointer"
                                                    >
                                                        <span>View products</span>
                                                        <span>➔</span>
                                                    </button>
                                                </div>
                                            </div>

                                            {/* Right: Products Count Badge & 3-dots Menu */}
                                            <div className="flex flex-col items-end justify-between py-0.5 shrink-0 h-[68px]">
                                                <span className="px-2 py-0.5 rounded-full bg-blue-50 border border-blue-100 text-[#0052FF] text-[11px] font-black tracking-tight">
                                                    {count}
                                                </span>

                                                {/* 3-dots Menu Button */}
                                                <div className="relative">
                                                    <button
                                                        type="button"
                                                        onClick={(e) => {
                                                            e.stopPropagation()
                                                            setActiveCategoryMenuId(isMenuOpen ? null : cat.id)
                                                        }}
                                                        className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${isMenuOpen ? "bg-slate-200 text-slate-900" : "bg-slate-100 hover:bg-slate-200 text-slate-600"
                                                            }`}
                                                        title="Actions"
                                                    >
                                                        <MoreVertical className="w-4 h-4" />
                                                    </button>

                                                    {/* Dropdown Menu */}
                                                    {isMenuOpen && (
                                                        <div
                                                            onClick={(e) => e.stopPropagation()}
                                                            className="absolute right-0 bottom-9 z-30 w-36 bg-white rounded-2xl shadow-xl border border-slate-200/90 py-1.5 animate-in fade-in zoom-in-95 duration-150 text-left"
                                                        >
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setActiveCategoryMenuId(null)
                                                                    if (openEditCategoryModal) {
                                                                        openEditCategoryModal(cat)
                                                                    } else {
                                                                        setShowCategoryModal(true)
                                                                    }
                                                                }}
                                                                className="w-full px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 flex items-center gap-2 transition-colors cursor-pointer"
                                                            >
                                                                <Edit3 className="w-3.5 h-3.5 text-[#0052FF]" />
                                                                <span>{t.edit || "Edit"}</span>
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setActiveCategoryMenuId(null)
                                                                    setActiveCategoryTab(cat.id)
                                                                    setCatalogMainTab("products")
                                                                }}
                                                                className="w-full px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 flex items-center gap-2 transition-colors cursor-pointer"
                                                            >
                                                                <Eye className="w-3.5 h-3.5 text-slate-600" />
                                                                <span>{t.view || "View"}</span>
                                                            </button>
                                                            <div className="my-1 border-t border-slate-100" />
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setActiveCategoryMenuId(null)
                                                                    handleDeleteCategory(cat.id, cat.name)
                                                                }}
                                                                className="w-full px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 flex items-center gap-2 transition-colors cursor-pointer"
                                                            >
                                                                <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                                                                <span>{t.deleteCategory || "Delete"}</span>
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>

                            {/* Desktop View: Grid (Preserved for Tablets & Desktops) */}
                            <div className="hidden sm:grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-5 gap-3 sm:gap-4 lg:gap-5 pt-1">
                                {filteredCategoryList.map((cat) => {
                                    const thumbImg = cat.image || (cat.images && cat.images.length > 0 ? cat.images[0] : "") || ""

                                    return (
                                        <div
                                            key={cat.id}
                                            className="group bg-white border border-slate-200/90 hover:border-blue-300 rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xs hover:shadow-md transition-all flex flex-col justify-between"
                                        >
                                            {/* Top Image area */}
                                            <div
                                                onClick={() => {
                                                    setActiveCategoryTab(cat.id)
                                                    setCatalogMainTab("products")
                                                }}
                                                className="relative aspect-[4/3] w-full bg-slate-50 border-b border-slate-100 overflow-hidden flex items-center justify-center cursor-pointer"
                                            >
                                                {thumbImg ? (
                                                    <img
                                                        src={thumbImg}
                                                        alt={cat.name}
                                                        loading="lazy"
                                                        decoding="async"
                                                        className="w-full h-full object-contain object-center group-hover:scale-105 transition-transform duration-300"
                                                    />
                                                ) : (
                                                    <div className="w-full h-full bg-blue-50/60 text-[#0052FF] flex flex-col items-center justify-center">
                                                        <Folder className="w-8 h-8 sm:w-10 sm:h-10 stroke-[1.5]" />
                                                    </div>
                                                )}

                                                {/* Top-Right: Delete Category Button */}
                                                <div className="absolute top-2 right-2 sm:top-2.5 sm:right-2.5 flex items-center gap-1 z-10">
                                                    <button
                                                        type="button"
                                                        onClick={(e) => {
                                                            e.stopPropagation()
                                                            handleDeleteCategory(cat.id, cat.name)
                                                        }}
                                                        className="p-1 sm:p-1.5 bg-white/95 hover:bg-rose-500 text-slate-500 hover:text-white rounded-xl shadow-xs hover:shadow-md border border-slate-200/90 hover:border-rose-500 transition-all cursor-pointer"
                                                        title={t.deleteCategory || "Delete"}
                                                    >
                                                        <Trash2 className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                                                    </button>
                                                </div>
                                            </div>

                                            {/* Bottom Content Area */}
                                            <div className="p-2.5 sm:p-3 flex-1 flex flex-col justify-between space-y-2">
                                                <div className="flex items-center justify-between gap-1.5 min-w-0">
                                                    <h3
                                                        onClick={() => {
                                                            setActiveCategoryTab(cat.id)
                                                            setCatalogMainTab("products")
                                                        }}
                                                        className="text-xs sm:text-sm font-black text-[#0A2540] truncate cursor-pointer hover:text-[#0052FF] transition-colors flex-1 min-w-0"
                                                        title={cat.name}
                                                    >
                                                        {cat.name}
                                                    </h3>
                                                </div>

                                                {/* Divider & Three action buttons: Edit, View, and Delete */}
                                                <div className="pt-1.5 sm:pt-2 border-t border-slate-100 flex items-center gap-1 sm:gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            if (openEditCategoryModal) {
                                                                openEditCategoryModal(cat)
                                                            } else {
                                                                setShowCategoryModal(true)
                                                            }
                                                        }}
                                                        className="flex-1 py-1 sm:py-1.5 px-1 sm:px-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-[10px] sm:text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer"
                                                    >
                                                        <Edit3 className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                                                        <span>{t.edit || "Edit"}</span>
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setActiveCategoryTab(cat.id)
                                                            setCatalogMainTab("products")
                                                        }}
                                                        className="flex-1 py-1 sm:py-1.5 px-1 sm:px-2 rounded-lg bg-[#0052FF] hover:bg-blue-600 text-white text-[10px] sm:text-xs font-bold shadow-xs transition-all flex items-center justify-center gap-1 cursor-pointer"
                                                    >
                                                        <Eye className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                                                        <span>{t.view || "View"}</span>
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        </>
                    )}

                    {filteredCategoryList.length === 0 && (
                        <div className="text-center py-12 px-4 bg-white rounded-3xl border border-dashed border-slate-300 max-w-md mx-auto shadow-xs">
                            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#0052FF] flex items-center justify-center mx-auto mb-3">
                                <Folder className="w-6 h-6 stroke-[1.5]" />
                            </div>
                            <h4 className="text-base font-black text-[#0A2540] mb-1">
                                {categorySearchQuery ? (t.noCategoriesSearch || "No categories match your search") : (t.noCategoriesFound || "No categories found")}
                            </h4>
                            <p className="text-xs text-slate-500 mb-5">
                                {categorySearchQuery ? "Try searching with a different term." : (t.noCategoriesInitial || "Start by adding your first category to organize your menu items.")}
                            </p>
                            {!categorySearchQuery && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        if (openAddCategoryModal) {
                                            openAddCategoryModal()
                                        } else {
                                            setShowCategoryModal(true)
                                        }
                                    }}
                                    className="py-2.5 px-5 bg-[#0052FF] hover:bg-blue-600 text-white font-extrabold text-xs rounded-xl shadow-md shadow-blue-500/20 transition-all inline-flex items-center gap-2 cursor-pointer"
                                >
                                    <Plus className="w-4 h-4 stroke-[2.5]" />
                                    <span>{t.addCategoryBtn || "Add category"}</span>
                                </button>
                            )}
                        </div>
                    )}
                </div>
            )}

            {/* ── TAB 2: PRODUCTS CATALOG VIEW ── */}
            {catalogMainTab === "products" && (
                <div className="space-y-4 sm:space-y-6">
                    {/* Search & Actions Bar */}
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        {/* Search products input (matching category search) & Search button on the right */}
                        <div className="flex items-center gap-2 flex-1 min-w-[160px] sm:max-w-md">
                            <div className="relative flex-1 min-w-0">
                                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                <input
                                    type="text"
                                    placeholder={t.searchPlaceholder}
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full pl-10 pr-9 py-2.5 sm:py-3 text-xs sm:text-sm font-semibold text-slate-900 bg-slate-50/80 hover:bg-slate-50 focus:bg-white border border-slate-200 rounded-2xl outline-none focus:border-[#0052FF] transition-all placeholder:text-slate-400 shadow-2xs"
                                />
                                {searchQuery && (
                                    <button
                                        type="button"
                                        onClick={() => setSearchQuery("")}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 rounded-full cursor-pointer"
                                        title={t.close || "Clear"}
                                    >
                                        <X className="w-3.5 h-3.5" />
                                    </button>
                                )}
                            </div>

                            {/* Search Button on right side */}
                            <button
                                type="button"
                                className="px-4 sm:px-5 py-2.5 sm:py-3 rounded-2xl bg-[#0052FF] hover:bg-blue-600 text-white font-black text-xs sm:text-sm transition-all shadow-md shadow-blue-500/20 active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2 shrink-0 select-none"
                            >
                                <Search className="w-4 h-4 stroke-[2.5]" />
                                <span>{t.searchBtn || "Search"}</span>
                            </button>
                        </div>

                        {/* Action Buttons: Add / Edit Product (Only shown after user has added products) */}
                        {(products.length > 0 || Boolean(editingProduct)) && (
                            <div id="catalog-action-bar" className="flex items-center gap-2 w-full sm:w-auto shrink-0">
                                <div className="relative flex-1 sm:flex-initial">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowCategoryModal(false)
                                            openAddProductModal(
                                                activeCategoryTab !== "all" && activeCategoryTab !== "cat-all"
                                                    ? customCategories.find((c) => c.id === activeCategoryTab)?.name || activeCategoryTab
                                                    : undefined
                                            )
                                        }}
                                        className="w-full sm:w-auto py-2.5 sm:py-3 px-4 sm:px-5 rounded-2xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer shrink-0 flex items-center justify-center gap-2 select-none bg-[#0052FF] hover:bg-blue-600 text-white shadow-md shadow-blue-500/20 active:scale-95"
                                    >
                                        <Plus className="w-4 h-4 stroke-[2.5]" />
                                        <span>{editingProduct ? t.editProduct : t.addProduct}</span>
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Category Filter Pills on Products Tab */}
                    {customCategories.length > 0 && (
                        <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-0.5 no-scrollbar">
                            <button
                                type="button"
                                onClick={() => setActiveCategoryTab("all")}
                                className={`py-2 px-3.5 sm:px-4 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer shrink-0 select-none flex items-center gap-2 ${activeCategoryTab === "all" || activeCategoryTab === "cat-all"
                                        ? "bg-[#0052FF] text-white shadow-sm shadow-blue-500/25"
                                        : "bg-slate-100 hover:bg-slate-200/80 text-slate-700 font-bold"
                                    }`}
                            >
                                <span>All</span>
                                <span
                                    className={`px-1.5 py-0.5 rounded-md text-[10px] font-black ${activeCategoryTab === "all" || activeCategoryTab === "cat-all"
                                            ? "bg-white/20 text-white"
                                            : "bg-slate-200 text-slate-700"
                                        }`}
                                >
                                    {products.length}
                                </span>
                            </button>

                            {customCategories.map((cat) => {
                                const isSelected =
                                    activeCategoryTab.toLowerCase() === cat.id.toLowerCase() ||
                                    activeCategoryTab.toLowerCase() === cat.name.toLowerCase().trim() ||
                                    activeCategoryTab.toLowerCase().replace(/^cat-/, "") === cat.name.toLowerCase().trim()

                                const catProducts = products.filter((p) => {
                                    const pCat = (p.categoryName || "").trim().toLowerCase()
                                    const pCatClean = pCat.replace(/^cat-/, "")
                                    const cName = cat.name.trim().toLowerCase()
                                    const cId = (cat.id || "").toLowerCase()
                                    const pCatId = (p.categoryId || "").toLowerCase().trim()
                                    if (!pCat && !pCatId) return false
                                    if (["all products", "all", "cat-all"].includes(pCat)) return false
                                    return (
                                        (Boolean(pCat) && (
                                            pCat === cName ||
                                            (Boolean(cId) && pCat === cId) ||
                                            pCatClean === cName ||
                                            pCat === `cat-${cName.replace(/[^a-z0-9]/g, "-")}`
                                        )) ||
                                        (Boolean(pCatId) && (
                                            (Boolean(cId) && pCatId === cId) ||
                                            pCatId === cName ||
                                            pCatId === `cat-${cName.replace(/[^a-z0-9]/g, "-")}`
                                        ))
                                    )
                                })

                                return (
                                    <button
                                        key={cat.id}
                                        type="button"
                                        onClick={() => setActiveCategoryTab(cat.id)}
                                        className={`py-2 px-3.5 sm:px-4 rounded-xl text-xs sm:text-sm transition-all cursor-pointer shrink-0 select-none flex items-center gap-2 ${isSelected
                                                ? "bg-[#0052FF] text-white font-extrabold shadow-sm shadow-blue-500/25"
                                                : "bg-slate-100 hover:bg-slate-200/80 text-slate-700 font-bold"
                                            }`}
                                    >
                                        <span>{cat.name}</span>
                                        <span
                                            className={`px-1.5 py-0.5 rounded-md text-[10px] font-black ${isSelected ? "bg-white/20 text-white" : "bg-slate-200 text-slate-700"
                                                }`}
                                        >
                                            {catProducts.length}
                                        </span>
                                    </button>
                                )
                            })}
                        </div>
                    )}

                    {/* Product Grid */}
                    {isLoadingProducts && products.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-20">
                            <Loader2 className="w-8 h-8 text-[#0052FF] animate-spin mb-3" />
                            <p className="text-xs font-bold text-slate-500">{t.loadingProducts}</p>
                        </div>
                    ) : filteredProducts.length === 0 ? (
                        <div className="text-center py-16 px-4 bg-white rounded-3xl border border-dashed border-slate-300 max-w-md mx-auto shadow-xs">
                            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#0052FF] flex items-center justify-center mx-auto mb-3">
                                <ShoppingBag className="w-6 h-6" />
                            </div>
                            <h3 className="text-base font-black text-[#0A2540] mb-1">
                                {activeCategoryTab !== "all" && activeCategoryTab !== "cat-all"
                                    ? `No products in "${customCategories.find((c) => c.id === activeCategoryTab || c.name.toLowerCase() === activeCategoryTab.toLowerCase())?.name || activeCategoryTab.replace(/^cat-/, "")}"`
                                    : t.noProductsFound}
                            </h3>
                            <p className="text-xs text-slate-500 mb-5">
                                {searchQuery ? t.noProductsSearch : t.noProductsInitial}
                            </p>
                            <div className="flex flex-wrap items-center justify-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => {
                                        const selectedCatObj = customCategories.find(
                                            (c) =>
                                                c.id === activeCategoryTab ||
                                                c.id.toLowerCase() === activeCategoryTab.toLowerCase() ||
                                                c.name.toLowerCase() === activeCategoryTab.toLowerCase()
                                        )
                                        const defaultName = selectedCatObj ? selectedCatObj.name : (activeCategoryTab !== "all" ? activeCategoryTab.replace(/^cat-/, "") : undefined)
                                        openAddProductModal(defaultName)
                                    }}
                                    className="py-2.5 px-5 bg-[#0052FF] hover:bg-blue-600 text-white font-extrabold text-xs rounded-xl shadow-md shadow-blue-500/20 transition-all inline-flex items-center gap-2 cursor-pointer"
                                >
                                    <Plus className="w-4 h-4" />
                                    <span>{t.addProduct}</span>
                                </button>
                                {activeCategoryTab !== "all" && activeCategoryTab !== "cat-all" && (
                                    <button
                                        type="button"
                                        onClick={() => setActiveCategoryTab("all")}
                                        className="py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs rounded-xl transition-all cursor-pointer"
                                    >
                                        <span>View all products</span>
                                    </button>
                                )}
                            </div>
                        </div>
                    ) : (
                        <>
                            {/* Mobile View: Horizontal Food/Product List Cards (Matches User Screenshot) */}
                            <div className="flex flex-col gap-2.5 sm:hidden">
                                {displayedProducts.map((product, pIdx) => {
                                    const displayCategoryName = product.categoryName?.trim() || "Main Course"
                                    const isInStock = Boolean(
                                        product.inStock === true ||
                                        (product.inStock === undefined && stockStatusMap[product.id] === true)
                                    )
                                    const displayPrice = formatDisplayPrice(product.price)
                                    const hasCustomImage = product.images && product.images.length > 0 && !product.images[0].includes("images.unsplash.com/photo-1505740420928-5e560c06d30e")
                                    const isMenuOpen = activeProductMenuId === product.id
                                    const theme = PASTEL_THEMES[pIdx % PASTEL_THEMES.length]

                                    return (
                                        <div
                                            key={product.id}
                                            className="bg-white rounded-3xl border border-blue-100/80 shadow-2xs p-3.5 flex items-center justify-between gap-3 relative transition-all"
                                        >
                                            {/* Left: Rounded squircle avatar / image */}
                                            <div
                                                onClick={() => {
                                                    setViewingProduct(product)
                                                    setActiveViewImageIndex(0)
                                                }}
                                                className={`w-[68px] h-[68px] rounded-2xl ${theme.bg} ${theme.border} border flex items-center justify-center shrink-0 overflow-hidden cursor-pointer shadow-inner relative`}
                                            >
                                                {hasCustomImage ? (
                                                    <img
                                                        src={product.images![0]}
                                                        alt={product.name}
                                                        loading="lazy"
                                                        decoding="async"
                                                        className="w-full h-full object-contain object-center"
                                                    />
                                                ) : (
                                                    <span className="text-3xl select-none">{theme.defaultIcon}</span>
                                                )}
                                            </div>

                                            {/* Middle: Product Name, Category & Stock Toggle */}
                                            <div className="flex-1 min-w-0 pr-1 flex flex-col justify-between py-0.5">
                                                <div>
                                                    <h3
                                                        onClick={() => {
                                                            setViewingProduct(product)
                                                            setActiveViewImageIndex(0)
                                                        }}
                                                        className="text-sm font-black text-slate-900 truncate tracking-tight cursor-pointer hover:text-[#0052FF] transition-colors"
                                                        title={product.name}
                                                    >
                                                        {product.name}
                                                    </h3>
                                                    <p className="text-xs text-slate-500 font-medium truncate mt-0.5">
                                                        {displayCategoryName}
                                                    </p>
                                                </div>

                                                {/* In stock / Out of stock Toggle Switch (Identical to screenshot) */}
                                                <div className="inline-flex items-center gap-2 mt-2">
                                                    <button
                                                        type="button"
                                                        onClick={(e) => toggleStockStatus(product.id, e)}
                                                        className={`w-9 h-5 rounded-full transition-colors relative cursor-pointer p-0.5 shrink-0 ${isInStock ? "bg-[#0052FF]" : "bg-slate-300"
                                                            }`}
                                                        aria-label={isInStock ? "In stock" : "Out of stock"}
                                                    >
                                                        <span
                                                            className={`block w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-200 ease-in-out ${isInStock ? "translate-x-4" : "translate-x-0"
                                                                }`}
                                                        />
                                                    </button>
                                                    <span
                                                        onClick={(e) => toggleStockStatus(product.id, e)}
                                                        className={`text-xs font-bold select-none cursor-pointer ${isInStock ? "text-emerald-600" : "text-slate-400"
                                                            }`}
                                                    >
                                                        {isInStock ? "In stock" : "Out of stock"}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Right: Price & 3-dots Menu Button */}
                                            <div className="flex flex-col items-end justify-between py-0.5 shrink-0 h-[68px]">
                                                <span className="text-sm font-black text-[#0052FF] tracking-tight">
                                                    {displayPrice}
                                                </span>

                                                {/* 3-dots Menu Button */}
                                                <div className="relative">
                                                    <button
                                                        type="button"
                                                        onClick={(e) => {
                                                            e.stopPropagation()
                                                            setActiveProductMenuId(isMenuOpen ? null : product.id)
                                                        }}
                                                        className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${isMenuOpen ? "bg-slate-200 text-slate-900" : "bg-slate-100 hover:bg-slate-200 text-slate-600"
                                                            }`}
                                                        title="Actions"
                                                    >
                                                        <MoreVertical className="w-4 h-4" />
                                                    </button>

                                                    {/* Dropdown Menu */}
                                                    {isMenuOpen && (
                                                        <div
                                                            onClick={(e) => e.stopPropagation()}
                                                            className="absolute right-0 bottom-9 z-30 w-36 bg-white rounded-2xl shadow-xl border border-slate-200/90 py-1.5 animate-in fade-in zoom-in-95 duration-150 text-left"
                                                        >
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setActiveProductMenuId(null)
                                                                    openEditProductModal(product)
                                                                }}
                                                                className="w-full px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 flex items-center gap-2 transition-colors cursor-pointer"
                                                            >
                                                                <Edit3 className="w-3.5 h-3.5 text-[#0052FF]" />
                                                                <span>{t.edit || "Edit"}</span>
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setActiveProductMenuId(null)
                                                                    setViewingProduct(product)
                                                                    setActiveViewImageIndex(0)
                                                                }}
                                                                className="w-full px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 flex items-center gap-2 transition-colors cursor-pointer"
                                                            >
                                                                <Eye className="w-3.5 h-3.5 text-slate-600" />
                                                                <span>{t.view || "View"}</span>
                                                            </button>
                                                            <div className="my-1 border-t border-slate-100" />
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setActiveProductMenuId(null)
                                                                    handleDeleteProduct(product.id, product.name)
                                                                }}
                                                                className="w-full px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 flex items-center gap-2 transition-colors cursor-pointer"
                                                            >
                                                                <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                                                                <span>{t.deleteProduct || "Delete"}</span>
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>

                            {/* Desktop View: Grid (Preserved for Tablets & Desktops) */}
                            <div className="hidden sm:grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-5 gap-3 sm:gap-4 lg:gap-5">
                                {displayedProducts.map((product) => {
                                    const displayCategoryName = product.categoryName?.trim() || ""
                                    const isInStock = Boolean(
                                        product.inStock === true ||
                                        (product.inStock === undefined && stockStatusMap[product.id] === true)
                                    )
                                    const hasCustomCategory = Boolean(
                                        displayCategoryName &&
                                        !["general", "all products", "all", "cat-all", "cat-general", "alle produkte", "alle"].includes(
                                            displayCategoryName.toLowerCase()
                                        )
                                    )

                                    return (
                                        <div
                                            key={product.id}
                                            className="bg-white border border-slate-200 rounded-2xl sm:rounded-3xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col group relative"
                                        >
                                            <div className="relative w-full aspect-[4/3] max-h-36 sm:max-h-44 bg-slate-100 overflow-hidden flex items-center justify-center">
                                                {product.images && product.images.length > 0 && !product.images[0].includes("images.unsplash.com/photo-1505740420928-5e560c06d30e") ? (
                                                    <img
                                                        src={product.images[0]}
                                                        alt={product.name}
                                                        loading="lazy"
                                                        decoding="async"
                                                        className="w-full h-full object-contain object-center group-hover:scale-105 transition-transform duration-300"
                                                    />
                                                ) : (
                                                    <div className="flex flex-col items-center justify-center text-slate-300 group-hover:text-slate-400 transition-colors">
                                                        <ShoppingBag className="w-8 h-8 sm:w-12 sm:h-12 stroke-1" />
                                                    </div>
                                                )}

                                                {/* Category Badge - Shows when added with New Category / Custom Category */}
                                                {hasCustomCategory && (
                                                    <span className="absolute top-2 left-2 sm:top-2.5 sm:left-2.5 px-1.5 sm:px-2 py-0.5 rounded-full bg-slate-900/80 backdrop-blur-md text-white font-extrabold text-[9px] sm:text-[10px] tracking-wide shadow-md border border-white/20 max-w-[70%] truncate">
                                                        {displayCategoryName}
                                                    </span>
                                                )}

                                                {/* Images count badge if multiple images */}
                                                {product.images && product.images.length > 1 && (
                                                    <span className="absolute bottom-2 left-2 sm:bottom-2.5 sm:left-2.5 px-1.5 sm:px-2 py-0.5 rounded-lg bg-black/70 backdrop-blur-xs text-white text-[9px] sm:text-[10px] font-bold flex items-center gap-1 shadow-sm border border-white/10">
                                                        <ImageIcon className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-blue-400" />
                                                        <span>+{product.images.length - 1}</span>
                                                    </span>
                                                )}

                                                <div className="absolute bottom-2 right-2 sm:bottom-2.5 sm:right-2.5 flex items-center gap-1 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                                                    <button
                                                        type="button"
                                                        onClick={() => openEditProductModal(product)}
                                                        className="p-1 sm:p-1.5 bg-white/95 hover:bg-white text-slate-700 rounded-lg shadow-md transition-all cursor-pointer"
                                                        title={t.editProduct}
                                                    >
                                                        <Edit3 className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDeleteProduct(product.id, product.name)}
                                                        className="p-1 sm:p-1.5 bg-rose-500/90 hover:bg-rose-600 text-white rounded-lg shadow-md transition-all cursor-pointer"
                                                        title={t.deleteProduct}
                                                    >
                                                        <Trash2 className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                                                    </button>
                                                </div>
                                            </div>

                                            <div className="p-2 sm:p-3 flex-1 flex flex-col justify-between space-y-1.5 sm:space-y-2">
                                                <div className="space-y-1">
                                                    <div className="flex items-center justify-between gap-1.5">
                                                        <h3 className="text-xs sm:text-sm font-black text-[#0A2540] truncate" title={product.name}>
                                                            {product.name}
                                                        </h3>
                                                        <span className="text-xs sm:text-sm font-black text-[#0052FF] shrink-0">
                                                            {product.price.startsWith("€") || product.price.startsWith("$") || product.price.startsWith("₹") ? product.price : `€ ${product.price}`}
                                                        </span>
                                                    </div>
                                                    {product.quantity && (
                                                        <div className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-blue-50/80 border border-blue-100 text-[#0052FF] text-[9px] sm:text-[11px] font-bold max-w-full truncate">
                                                            <span className="truncate">{t.qtyWeight}: {product.quantity}</span>
                                                        </div>
                                                    )}

                                                    {/* In stock / Out of stock Toggle Switch */}
                                                    <div className="flex items-center justify-between pt-1">
                                                        <div className="inline-flex items-center gap-1.5">
                                                            <button
                                                                type="button"
                                                                onClick={(e) => toggleStockStatus(product.id, e)}
                                                                className={`w-7 h-4 rounded-full transition-colors relative cursor-pointer p-0.5 shrink-0 ${isInStock ? "bg-[#0052FF]" : "bg-slate-300"
                                                                    }`}
                                                                aria-label={isInStock ? "In stock" : "Out of stock"}
                                                            >
                                                                <span
                                                                    className={`block w-3 h-3 bg-white rounded-full shadow-sm transition-transform duration-200 ease-in-out ${isInStock ? "translate-x-3" : "translate-x-0"
                                                                        }`}
                                                                />
                                                            </button>
                                                            <span
                                                                onClick={(e) => toggleStockStatus(product.id, e)}
                                                                className={`text-[10px] sm:text-xs font-bold select-none cursor-pointer ${isInStock ? "text-emerald-600" : "text-slate-400"
                                                                    }`}
                                                            >
                                                                {isInStock ? "In stock" : "Out of stock"}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="pt-1.5 sm:pt-2 border-t border-slate-100 flex items-center gap-1 sm:gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => openEditProductModal(product)}
                                                        className="flex-1 py-1 sm:py-1.5 px-1 sm:px-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-[10px] sm:text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer"
                                                    >
                                                        <Edit3 className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                                                        <span>{t.edit}</span>
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setViewingProduct(product)
                                                            setActiveViewImageIndex(0)
                                                        }}
                                                        className="flex-1 py-1 sm:py-1.5 px-1 sm:px-2 rounded-lg bg-[#0052FF] hover:bg-blue-600 text-white text-[10px] sm:text-xs font-bold shadow-xs transition-all flex items-center justify-center gap-1 cursor-pointer"
                                                    >
                                                        <Eye className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                                                        <span>{t.view}</span>
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        </>
                    )}

                    {/* Infinite Scroll Sentinel / Indicator (+20 on scroll) */}
                    {hasMore && (
                        <div
                            ref={loadMoreSentinelRef}
                            className="w-full py-6 flex flex-col items-center justify-center gap-2"
                        >
                            {isLoadingMore ? (
                                <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                                    <Loader2 className="w-4 h-4 text-[#0052FF] animate-spin" />
                                    <span>Loading more products...</span>
                                </div>
                            ) : (
                                <button
                                    type="button"
                                    onClick={handleLoadMore}
                                    className="px-4 py-2 text-xs font-bold text-[#0052FF] bg-blue-50/80 hover:bg-blue-100 rounded-full border border-blue-200/80 transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs active:scale-95"
                                >
                                    <span>Load more products (+20)</span>
                                    <span className="text-slate-400">
                                        ({displayedProducts.length} / {filteredProducts.length})
                                    </span>
                                </button>
                            )}
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}
