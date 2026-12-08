"use client"

import React, { useMemo, useState, useEffect, useRef, useCallback } from "react"
import { toast } from "sonner"
import {
    OpeningHourItem,
    INITIAL_OPENING_HOURS,
    ProductCategory,
    ProductItem,
    ShopProfile,
    CategoryFormData,
    ProductFormData,
    checkTrialStatus,
    TEXTS,
    getLocalShopProfile,
    useLocale
} from "./types"
import { ProductHeaderView } from "./product-header-view"
import { ProductCatalogTabs } from "./product-catalog-tabs"
import { ProductModals } from "./product-modals"

// Re-export modular components for flexible composition and backward compatibility
export { ProductHeaderView } from "./product-header-view"
export { ProductCatalogTabs } from "./product-catalog-tabs"
export { ProductModals } from "./product-modals"

export interface ProductCatalogViewProps {
    shopProfile: ShopProfile | null
    storeImage?: string
    handleStoreImageUpload?: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void>
    businessName: string
    businessAddress: string
    postalCode: string
    city: string
    country: string
    openingHours: OpeningHourItem[]
    onEditInfo: () => void
    categories: ProductCategory[]
    activeCategoryTab: string
    setActiveCategoryTab: (tab: string) => void
    products: ProductItem[]
    searchQuery: string
    setSearchQuery: (q: string) => void
    isLoadingProducts: boolean
    handleDeleteCategory: (id: string, name: string) => void
    handleDeleteProduct: (id: string, name: string) => void
    showCategoryModal: boolean
    setShowCategoryModal: (show: boolean) => void
    editingCategory?: ProductCategory | null
    setEditingCategory?: (cat: ProductCategory | null) => void
    openAddCategoryModal?: () => void
    openEditCategoryModal?: (cat: ProductCategory) => void
    categoryFormData: CategoryFormData
    setCategoryFormData: React.Dispatch<React.SetStateAction<CategoryFormData>>
    handleCategoryImageUpload: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void>
    isSavingCategory: boolean
    handleSaveCategory: (e: React.FormEvent) => Promise<void>
    showProductModal: boolean
    setShowProductModal: (show: boolean) => void
    editingProduct: ProductItem | null
    openAddProductModal: (preselectedCategoryName?: string) => void
    openEditProductModal: (product: ProductItem) => void
    productFormData: ProductFormData
    setProductFormData: React.Dispatch<React.SetStateAction<ProductFormData>>
    handleProductImageUpload: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void>
    handleSaveProduct: (e: React.FormEvent) => Promise<void>
    handleToggleProductOnline?: (productId: string, requestedStatus?: boolean) => Promise<void> | void
    isSavingProduct: boolean
    showUpgradeModal: boolean
    setShowUpgradeModal: (show: boolean) => void
    hideHeader?: boolean
}

export const ProductCatalogView: React.FC<ProductCatalogViewProps> = ({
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
    categories,
    activeCategoryTab,
    setActiveCategoryTab,
    products,
    searchQuery,
    setSearchQuery,
    isLoadingProducts,
    handleDeleteCategory,
    handleDeleteProduct,
    showCategoryModal,
    setShowCategoryModal,
    editingCategory,
    setEditingCategory,
    openAddCategoryModal,
    openEditCategoryModal,
    categoryFormData,
    setCategoryFormData,
    handleCategoryImageUpload,
    isSavingCategory,
    handleSaveCategory,
    showProductModal,
    setShowProductModal,
    editingProduct,
    openAddProductModal,
    openEditProductModal,
    productFormData,
    setProductFormData,
    handleProductImageUpload,
    handleSaveProduct,
    handleToggleProductOnline,
    isSavingProduct,
    showUpgradeModal,
    setShowUpgradeModal,
    hideHeader = false
}) => {
    const [mounted, setMounted] = useState(false)
    const [showScannerDropdown, setShowScannerDropdown] = useState(false)
    const [showHoursDropdown, setShowHoursDropdown] = useState(false)
    const [viewingProduct, setViewingProduct] = useState<ProductItem | null>(null)
    const [activeViewImageIndex, setActiveViewImageIndex] = useState(0)
    const [isTypingCustomCategory, setIsTypingCustomCategory] = useState(false)
    const [showProductPhotoSourceModal, setShowProductPhotoSourceModal] = useState<boolean>(false)
    const [showProductCameraModal, setShowProductCameraModal] = useState<boolean>(false)
    const [successProductAdded, setSuccessProductAdded] = useState<ProductItem | null>(null)
    const [catalogMainTab, setCatalogMainTabState] = useState<"products" | "categories">(() => {
        if (typeof window !== "undefined") {
            try {
                const saved = localStorage.getItem("diiconnect_catalog_main_tab")
                if (saved === "categories" || saved === "products") return saved as "products" | "categories"
            } catch { }
        }
        return "categories"
    })

    const setCatalogMainTab = (tab: "products" | "categories") => {
        setCatalogMainTabState(tab)
        if (typeof window !== "undefined") {
            try {
                localStorage.setItem("diiconnect_catalog_main_tab", tab)
            } catch { }
        }
    }
    const [categorySearchQuery, setCategorySearchQuery] = useState<string>("")
    const [activeCategoryMenuId, setActiveCategoryMenuId] = useState<string | null>(null)

    const productCameraInputRef = useRef<HTMLInputElement | null>(null)
    const productGalleryInputRef = useRef<HTMLInputElement | null>(null)
    const productFileInputRef = useRef<HTMLInputElement | null>(null)
    const bannerFileInputRef = useRef<HTMLInputElement | null>(null)

    const triggerProductInput = (ref: React.RefObject<HTMLInputElement | null>) => {
        if (ref.current) {
            ref.current.value = ""
            ref.current.click()
        }
    }

    const handleCameraFileCaptured = (file: File) => {
        const dt = new DataTransfer()
        dt.items.add(file)
        const syntheticEvent = {
            target: { files: dt.files, value: "" },
            currentTarget: { files: dt.files, value: "" }
        } as unknown as React.ChangeEvent<HTMLInputElement>
        handleProductImageUpload(syntheticEvent)
    }

    const onSaveProductWithSuccess = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!productFormData.name.trim()) return
        const isNew = !editingProduct
        const snapshot: ProductItem = {
            id: editingProduct?.id || "prod-" + Date.now(),
            name: productFormData.name.trim(),
            price: productFormData.price.trim() || "€0.00",
            categoryName: productFormData.categoryName || "General",
            images: productFormData.images && productFormData.images.length > 0 ? [...productFormData.images] : [],
            quantity: productFormData.quantity || "",
            description: productFormData.description || ""
        }
        await handleSaveProduct(e)
        setSuccessProductAdded(snapshot)
    }

    const lang: "en" | "de" = "en"
    const t = TEXTS.en

    useEffect(() => {
        setMounted(true)
        if (typeof window !== "undefined") {
            try {
                const saved = localStorage.getItem("diiconnect_kiosk_categories")
                if (saved) {
                    const parsed = JSON.parse(saved)
                    if (Array.isArray(parsed)) {
                        const cleaned = parsed.filter(
                            (c: any) => c && c.name && c.name.trim().toLowerCase() !== "fruits"
                        )
                        if (cleaned.length !== parsed.length) {
                            localStorage.setItem("diiconnect_kiosk_categories", JSON.stringify(cleaned))
                        }
                    }
                }
            } catch { }
        }
    }, [])

    useEffect(() => {
        if (!showProductModal) {
            setIsTypingCustomCategory(false)
        }
    }, [showProductModal])

    const customCategories = useMemo(() => {
        const uniqueMap = new Map<string, ProductCategory>()

        // Only categories explicitly added by the user
        categories
            .filter(
                (c) =>
                    c &&
                    c.id !== "cat-all" &&
                    c.id !== "all" &&
                    c.name &&
                    c.name.trim().toLowerCase() !== "fruits" &&
                    !["all products", "all", "products", "general", "cat-general", "alle produkte", "alle"].includes(c.name.trim().toLowerCase())
            )
            .forEach((c) => {
                const norm = c.name.trim().toLowerCase()
                const catImg = c.image || (c.images && c.images.length > 0 ? c.images[0] : "") || ""
                const reliableId = c.id || "cat-" + norm.replace(/[^a-z0-9]/g, "-")
                if (!uniqueMap.has(norm)) {
                    uniqueMap.set(norm, {
                        ...c,
                        id: reliableId,
                        name: c.name.trim(),
                        image: catImg
                    })
                } else if (catImg) {
                    const existing = uniqueMap.get(norm)!
                    uniqueMap.set(norm, {
                        ...existing,
                        image: catImg
                    })
                }
            })

        return Array.from(uniqueMap.values())
    }, [categories])

    // Filtered Categories (for Categories Tab search)
    const filteredCategoryList = useMemo(() => {
        const cleanList = customCategories.filter(
            (c) => c && c.name && !["all products", "all", "products", "general", "cat-all"].includes(c.name.trim().toLowerCase())
        )
        if (!categorySearchQuery.trim()) return cleanList
        const q = categorySearchQuery.trim().toLowerCase()
        return cleanList.filter((c) => c.name.toLowerCase().includes(q))
    }, [customCategories, categorySearchQuery])

    // Filtered Products
    const filteredProducts = useMemo(() => {
        const uniqueMap = new Map<string, ProductItem>()
        products.forEach((p) => {
            if (p && p.id && !uniqueMap.has(p.id)) {
                uniqueMap.set(p.id, p)
            }
        })
        const uniqueList = Array.from(uniqueMap.values())

        const q = (searchQuery || "").trim().toLowerCase()
        return uniqueList.filter((p) => {
            const matchesSearch =
                !q ||
                (p.name && p.name.toLowerCase().includes(q)) ||
                (p.quantity && p.quantity.toLowerCase().includes(q)) ||
                (p.categoryName && p.categoryName.toLowerCase().includes(q)) ||
                (p.description && p.description.toLowerCase().includes(q)) ||
                (p.price && p.price.toLowerCase().includes(q))

            if (!matchesSearch) return false

            if (q) return true

            if (activeCategoryTab === "all" || activeCategoryTab === "cat-all") return true
            const activeLower = activeCategoryTab.toLowerCase().trim()
            const activeClean = activeLower.replace(/^cat-/, "")
            const selectedCat = customCategories.find(
                (c) =>
                    c.id.toLowerCase() === activeLower ||
                    c.name.toLowerCase().trim() === activeLower ||
                    c.id.toLowerCase().replace(/^cat-/, "") === activeClean
            )

            const targetName = selectedCat ? selectedCat.name.toLowerCase().trim() : activeClean
            const targetId = selectedCat ? selectedCat.id.toLowerCase() : activeLower
            const prodCatName = (p.categoryName || "").toLowerCase().trim()
            const prodCatClean = prodCatName.replace(/^cat-/, "")
            const prodCatId = (p.categoryId || "").toLowerCase().trim()

            if (!prodCatName && !prodCatId) return false
            if (["all products", "all", "cat-all"].includes(prodCatName)) return false

            return (
                (Boolean(prodCatName) && (
                    prodCatName === targetName ||
                    prodCatName === activeLower ||
                    prodCatClean === targetName ||
                    prodCatClean === activeClean ||
                    (Boolean(targetId) && prodCatName === targetId) ||
                    (Boolean(targetId) && `cat-${prodCatClean}` === targetId) ||
                    `cat-${prodCatClean}` === activeLower
                )) ||
                (Boolean(prodCatId) && (
                    (Boolean(targetId) && prodCatId === targetId) ||
                    prodCatId === activeLower ||
                    prodCatId === activeClean ||
                    prodCatId === targetName
                ))
            )
        })
    }, [products, searchQuery, activeCategoryTab, customCategories])

    // ── Progressive 20-Product Infinite Scroll / Pagination ──
    const BATCH_SIZE = 20
    const [visibleCount, setVisibleCount] = useState<number>(BATCH_SIZE)
    const [isLoadingMore, setIsLoadingMore] = useState(false)
    const loadMoreSentinelRef = useRef<HTMLDivElement | null>(null)

    // Reset visible count whenever category or search filter changes
    useEffect(() => {
        setVisibleCount(BATCH_SIZE)
    }, [activeCategoryTab, searchQuery])

    const displayedProducts = useMemo(() => {
        return filteredProducts.slice(0, visibleCount)
    }, [filteredProducts, visibleCount])

    const hasMore = visibleCount < filteredProducts.length

    const handleLoadMore = useCallback(() => {
        if (visibleCount >= filteredProducts.length || isLoadingMore) return
        setIsLoadingMore(true)
        setTimeout(() => {
            setVisibleCount((prev) => Math.min(prev + BATCH_SIZE, filteredProducts.length))
            setIsLoadingMore(false)
        }, 120)
    }, [visibleCount, filteredProducts.length, isLoadingMore])

    // IntersectionObserver to auto-load next 20 products when scrolled into view
    useEffect(() => {
        if (!hasMore) return
        const sentinel = loadMoreSentinelRef.current
        if (!sentinel) return

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0] && entries[0].isIntersecting) {
                    handleLoadMore()
                }
            },
            {
                root: null,
                rootMargin: "300px",
                threshold: 0.05
            }
        )

        observer.observe(sentinel)

        const checkScrollPosition = () => {
            if (sentinel && !isLoadingMore) {
                const rect = sentinel.getBoundingClientRect()
                if (rect.top <= window.innerHeight + 300) {
                    handleLoadMore()
                }
            }
        }

        window.addEventListener("scroll", checkScrollPosition, { passive: true })
        document.addEventListener("scroll", checkScrollPosition, { passive: true })

        return () => {
            observer.disconnect()
            window.removeEventListener("scroll", checkScrollPosition)
            document.removeEventListener("scroll", checkScrollPosition)
        }
    }, [hasMore, handleLoadMore, isLoadingMore])

    const handleShare = async () => {
        if (typeof window !== "undefined") {
            const liveId = shopProfile?.userId || ""
            const shareUrl = liveId ? `${window.location.origin}/shop/${liveId}` : window.location.href
            if (navigator.share) {
                try {
                    await navigator.share({
                        title: businessName || shopProfile?.businessName || "Store",
                        text: `${businessName || shopProfile?.businessName || "Store"} - Store Profile`,
                        url: shareUrl
                    })
                    return
                } catch {
                    // user cancelled share
                }
            }
            if (navigator.clipboard) {
                try {
                    await navigator.clipboard.writeText(shareUrl)
                    toast.success("Store link copied to clipboard!")
                } catch { }
            }
        }
    }

    const trial = checkTrialStatus(shopProfile)

    const displayAddress = useMemo(() => {
        const parts = [
            businessAddress || shopProfile?.businessAddress,
            postalCode || shopProfile?.postalCode,
            city || shopProfile?.city,
            country || shopProfile?.country
        ].filter(Boolean)
        if (parts.length > 0) {
            const line1 = businessAddress || shopProfile?.businessAddress || ""
            const line2 = [postalCode || shopProfile?.postalCode, city || shopProfile?.city].filter(Boolean).join(" ")
            const line3 = country || shopProfile?.country || "India"
            return [line1, line2, line3].filter(Boolean).join(", ")
        }
        return "Shop No. 12, MG Road, 110001 New Delhi, India"
    }, [businessAddress, shopProfile, postalCode, city, country])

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

    const displayHours = useMemo(() => {
        const openDays = fullOpeningHours.filter((h) => h.status === "open")
        if (!openDays.length) return "Mon – Sat · 09:00 – 20:00"
        if (openDays.length === 7) {
            return `Mon – Sun · ${openDays[0].from || "09:00"} – ${openDays[0].to || "20:00"}`
        }
        if (openDays.length === 6 && !fullOpeningHours.find((h) => h.id === "sun" && h.status === "open")) {
            return `Mon – Sat · ${openDays[0].from || "09:00"} – ${openDays[0].to || "20:00"}`
        }
        return `${openDays[0].day.slice(0, 3)} – ${openDays[openDays.length - 1].day.slice(0, 3)} · ${openDays[0].from || "09:00"} – ${openDays[0].to || "20:00"}`
    }, [fullOpeningHours])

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

    return (
        <div className="space-y-1">
            {/* Header: Trial Alert Banner, Store Profile Card (Desktop & Mobile), Schedule Dropdown */}
            {!hideHeader && (
                <ProductHeaderView
                    shopProfile={shopProfile}
                    businessName={businessName}
                    storeThumbnail={storeThumbnail}
                    storeLogo={storeLogo}
                    storeInitials={storeInitials}
                    trial={trial}
                    t={t}
                    lang={lang}
                    isStoreOpen={isStoreOpen}
                    closingTime={closingTime}
                    fullOpeningHours={fullOpeningHours}
                    todayId={todayId}
                    showHoursDropdown={showHoursDropdown}
                    setShowHoursDropdown={setShowHoursDropdown}
                    setShowScannerDropdown={setShowScannerDropdown}
                    setShowUpgradeModal={setShowUpgradeModal}
                    onEditInfo={onEditInfo}
                    handleStoreImageUpload={handleStoreImageUpload}
                    bannerFileInputRef={bannerFileInputRef}
                    hideHeader={hideHeader}
                />
            )}

            {/* Content: Categories Tab & Products Catalog Grid with infinite scroll */}
            <ProductCatalogTabs
                t={t}
                lang={lang}
                catalogMainTab={catalogMainTab}
                setCatalogMainTab={setCatalogMainTab}
                categorySearchQuery={categorySearchQuery}
                setCategorySearchQuery={setCategorySearchQuery}
                filteredCategoryList={filteredCategoryList}
                customCategories={customCategories}
                activeCategoryTab={activeCategoryTab}
                setActiveCategoryTab={setActiveCategoryTab}
                products={products}
                displayedProducts={displayedProducts}
                filteredProducts={filteredProducts}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                isLoadingProducts={isLoadingProducts}
                hasMore={hasMore}
                isLoadingMore={isLoadingMore}
                handleLoadMore={handleLoadMore}
                loadMoreSentinelRef={loadMoreSentinelRef}
                openAddProductModal={openAddProductModal}
                openEditProductModal={openEditProductModal}
                handleDeleteCategory={handleDeleteCategory}
                handleDeleteProduct={handleDeleteProduct}
                handleToggleProductOnline={handleToggleProductOnline}
                setShowCategoryModal={setShowCategoryModal}
                openAddCategoryModal={openAddCategoryModal}
                openEditCategoryModal={openEditCategoryModal}
                setShowProductModal={setShowProductModal}
                editingProduct={editingProduct}
                setViewingProduct={setViewingProduct}
                setActiveViewImageIndex={setActiveViewImageIndex}
                activeCategoryMenuId={activeCategoryMenuId}
                setActiveCategoryMenuId={setActiveCategoryMenuId}
            />

            {/* Portaled Modals: Add Category, Add/Edit Product, View Product, Scanner, Photo Source, Camera, Success */}
            <ProductModals
                mounted={mounted}
                t={t}
                lang={lang}
                showCategoryModal={showCategoryModal}
                setShowCategoryModal={setShowCategoryModal}
                editingCategory={editingCategory}
                setEditingCategory={setEditingCategory}
                categoryFormData={categoryFormData}
                setCategoryFormData={setCategoryFormData}
                handleCategoryImageUpload={handleCategoryImageUpload}
                isSavingCategory={isSavingCategory}
                handleSaveCategory={handleSaveCategory}
                showProductModal={showProductModal}
                setShowProductModal={setShowProductModal}
                editingProduct={editingProduct}
                productFormData={productFormData}
                setProductFormData={setProductFormData}
                onSaveProductWithSuccess={onSaveProductWithSuccess}
                isSavingProduct={isSavingProduct}
                customCategories={customCategories}
                isTypingCustomCategory={isTypingCustomCategory}
                setIsTypingCustomCategory={setIsTypingCustomCategory}
                handleProductImageUpload={handleProductImageUpload}
                productCameraInputRef={productCameraInputRef}
                productGalleryInputRef={productGalleryInputRef}
                productFileInputRef={productFileInputRef}
                showProductPhotoSourceModal={showProductPhotoSourceModal}
                setShowProductPhotoSourceModal={setShowProductPhotoSourceModal}
                showProductCameraModal={showProductCameraModal}
                setShowProductCameraModal={setShowProductCameraModal}
                handleCameraFileCaptured={handleCameraFileCaptured}
                triggerProductInput={triggerProductInput}
                viewingProduct={viewingProduct}
                setViewingProduct={setViewingProduct}
                activeViewImageIndex={activeViewImageIndex}
                setActiveViewImageIndex={setActiveViewImageIndex}
                openEditProductModal={openEditProductModal}
                showScannerDropdown={showScannerDropdown}
                setShowScannerDropdown={setShowScannerDropdown}
                shopProfile={shopProfile}
                products={products}
                setShowUpgradeModal={setShowUpgradeModal}
                successProductAdded={successProductAdded}
                setSuccessProductAdded={setSuccessProductAdded}
                openAddProductModal={openAddProductModal}
            />
        </div>
    )
}