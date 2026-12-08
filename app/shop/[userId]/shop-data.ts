"use client"

import React, { useState, useEffect, useMemo } from "react"
import { toast } from "sonner"
import { collection, query, where, getDocs, onSnapshot, doc, getDoc } from "firebase/firestore"
import { db } from "@/lib/firebase"
import { ShopProfile, ProductItem, ProductCategory, OpeningHourItem, formatFirestoreTimestamp, checkTrialStatus } from "@/app/store-profile/types"

export interface ShopPageProps {
    params: Promise<{ userId: string }>
}

export type Language = "en"

export interface TodayStatus {
    isOpen: boolean
    todayName: string
    hoursText: string
    statusText: string
    text: string
}

export interface CategoryMeta {
    name: string
    count: number
    images: string[]
    subtitle: string
}

const englishTranslations = {
    verifiedStore: "Verified",
    tagline: "Drinks · Snacks · Bakery · Daily Essentials",
    itemsCount: (n: number) => `${n} Products`,
    location: "Location",
    openingHours: "Opening Hours",
    phone: "Phone",
    phoneNotProvided: "Phone not provided",
    weeklyHours: "Weekly Opening Hours",
    closed: "Closed",
    openNow: "Open now",
    closedNow: "Closed",
    viewMenu: "View Menu",
    directions: "Directions",
    call: "Call",
    share: "Share",
    linkCopied: "Link copied to clipboard! ✅",
    closedToday: (day: string) => `Closed Today (${day})`,
    openToday: (from: string, to: string) => `Mon - Sat ${from} - ${to}`,
    searchPlaceholder: "Search catalog & products...",
    searchButton: "Search",
    ourCategories: "Our Categories",
    categoriesSubtitle: "Click on a category to explore all products",
    allProducts: "All Products",
    all: "All",
    backToCategories: "Categories",
    backToOverview: "Back to Overview",
    backToMenu: "Back to Menu",
    productsFound: "products found",
    searchResultsFor: (q: string) => `Search results: "${q}"`,
    noProductsFound: "No products found",
    tryDifferentSearch: "Try a different search query.",
    noProductsInCategory: "No products available in this category.",
    portionSize: "Portion / Size:",
    listView: "List View",
    gridView: "Grid View",
    favorite: "Favorite",
    cart: "Cart",
    cartTitle: "Cart",
    itemsInCart: (n: number) => `${n} ${n === 1 ? "Item" : "Items"} in cart`,
    emptyCart: "Your cart is empty",
    emptyCartDesc: "Click the plus icon (+) on any product to add it here to your cart.",
    totalAmount: "Total Amount:",
    clearAll: "Clear all",
    continueShopping: "Continue shopping",
    adHeadline: "Create your own digital store with ShopProfile",
    adSubtitle: "Showcase your catalog online, accept WhatsApp orders, and grow your customer base in minutes.",
    adCta: "Get Started Free",
    poweredBy: "Powered by ShopProfile",
    businessProfile: "Business Profile",
    imprint: "About",
    privacy: "Privacy Policy",
    legal: "Legal",
    terms: "Terms",
    days: {
        mon: "Monday",
        tue: "Tuesday",
        wed: "Wednesday",
        thu: "Thursday",
        fri: "Friday",
        sat: "Saturday",
        sun: "Sunday",
        Sunday: "Sunday",
        Monday: "Monday",
        Tuesday: "Tuesday",
        Wednesday: "Wednesday",
        Thursday: "Thursday",
        Friday: "Friday",
        Saturday: "Saturday"
    }
}

export const translations = {
    de: englishTranslations,
    en: englishTranslations
}

export type TranslationDict = typeof englishTranslations

export const toSlug = (str: string) =>
    str.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")

export const isProductInCategory = (
    product: ProductItem,
    categoryTarget: string,
    categoryList?: ProductCategory[]
): boolean => {
    if (!categoryTarget || categoryTarget === "all" || categoryTarget === "cat-all") return true
    const target = categoryTarget.trim().toLowerCase()
    const targetClean = target.replace(/^cat-/, "")

    // Find category object from categoryList if available
    const matchedCat = categoryList?.find(
        (c) =>
            (c?.id && c.id.toLowerCase() === target) ||
            (c?.name && c.name.trim().toLowerCase() === target) ||
            (c?.id && c.id.toLowerCase().replace(/^cat-/, "") === targetClean)
    )

    const catNameLower = (matchedCat?.name || targetClean).trim().toLowerCase()
    const catIdLower = (matchedCat?.id || target).trim().toLowerCase()

    const pCatName = (product.categoryName || "").trim().toLowerCase()
    const pCatClean = pCatName.replace(/^cat-/, "")
    const pCatId = (product.categoryId || (product as any).category_id || "").trim().toLowerCase()

    return (
        pCatName === catNameLower ||
        pCatName === target ||
        pCatClean === catNameLower ||
        pCatClean === targetClean ||
        (Boolean(pCatId) && (pCatId === catIdLower || pCatId === target || pCatId === targetClean)) ||
        pCatName === catIdLower ||
        `cat-${pCatClean}` === catIdLower ||
        `cat-${pCatClean}` === target
    )
}

export const getCachedShopProfile = (id: string): ShopProfile | null => {
    if (typeof window === "undefined" || !id) return null
    try {
        const item = localStorage.getItem(`dii_shop_profile_${id}`)
        if (item) return JSON.parse(item)
    } catch { }
    return null
}

export const getCachedProducts = (id: string): ProductItem[] => {
    if (typeof window === "undefined" || !id) return []
    try {
        const item = localStorage.getItem(`dii_shop_products_${id}`)
        if (item) {
            const parsed = JSON.parse(item)
            if (Array.isArray(parsed)) {
                return parsed.filter((p) => p && p.inStock === true)
            }
        }
    } catch { }
    return []
}

export function useShopData(userId: string) {
    const [lang, setLang] = useState<Language>("en")
    const [mounted, setMounted] = useState<boolean>(false)
    const [shopProfile, setShopProfile] = useState<ShopProfile | null>(() => getCachedShopProfile(userId))
    const [products, setProducts] = useState<ProductItem[]>(() => getCachedProducts(userId))
    const [shopCategories, setShopCategories] = useState<ProductCategory[]>([])
    const [isProfileLoading, setIsProfileLoading] = useState<boolean>(() => !getCachedShopProfile(userId))
    const [isProductsLoading, setIsProductsLoading] = useState<boolean>(() => getCachedProducts(userId).length === 0)

    useEffect(() => {
        setMounted(true)
    }, [])

    const [searchQuery, setSearchQuery] = useState<string>("")
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
    const [selectedSubCategory, setSelectedSubCategory] = useState<string | null>(null)
    const [showCategorySearch, setShowCategorySearch] = useState<boolean>(false)
    const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(null)
    const [activeModalImageIndex, setActiveModalImageIndex] = useState<number>(0)
    const [showHoursDropdown, setShowHoursDropdown] = useState<boolean>(false)
    const [cartQuantities, setCartQuantities] = useState<Record<string, number>>({})
    const [showCartModal, setShowCartModal] = useState<boolean>(false)
    const [showLangDropdown, setShowLangDropdown] = useState<boolean>(false)
    const [viewMode, setViewMode] = useState<"list" | "grid">("list")
    const [activeShopImgIdx, setActiveShopImgIdx] = useState<number>(0)
    const [selectedShopImageModal, setSelectedShopImageModal] = useState<string | null>(null)

    const t = translations[lang]

    // Products currently in cart (quantity > 0 and strictly in stock)
    const cartProducts = useMemo(() => {
        return products.filter((p) => p.inStock === true && Boolean(cartQuantities[p.id] && cartQuantities[p.id] > 0))
    }, [products, cartQuantities])

    // Total items count across all quantities
    const totalCartCount = useMemo(() => {
        return Object.values(cartQuantities).reduce((acc, qty) => acc + (qty > 0 ? qty : 0), 0)
    }, [cartQuantities])

    // Total price calculation for cart (quantity * price)
    const cartTotalPrice = useMemo(() => {
        let total = 0
        cartProducts.forEach((p) => {
            const numStr = (p.price || "").replace(/[^0-9,.]/g, "").replace(",", ".")
            const num = parseFloat(numStr)
            const qty = cartQuantities[p.id] || 1
            if (!isNaN(num)) {
                total += num * qty
            }
        })
        return total > 0 ? `₹${total.toFixed(2)}` : ""
    }, [cartProducts, cartQuantities])

    // ── 1. Fast Fetch & Realtime Sync Business Profile ──
    useEffect(() => {
        if (!userId) return

        let isMounted = true
        let unsubDoc: (() => void) | undefined
        const rawParam = userId.trim().toLowerCase()
        const slugParam = toSlug(userId)

        const applyProfile = (data: any, docId: string) => {
            if (!isMounted) return
            const matched: ShopProfile = {
                id: docId,
                ...(data as ShopProfile)
            }
            setShopProfile(matched)
            setIsProfileLoading(false)

            try {
                localStorage.setItem(`dii_shop_profile_${userId}`, JSON.stringify(matched))
                if (matched.businessName) {
                    localStorage.setItem(`dii_shop_profile_${toSlug(matched.businessName)}`, JSON.stringify(matched))
                }
            } catch { }

            // Realtime listener on this single document only (extremely light & fast)
            if (!unsubDoc) {
                try {
                    unsubDoc = onSnapshot(doc(db, "business-shop-profile", docId), (snap) => {
                        if (snap.exists() && isMounted) {
                            const updated: ShopProfile = { id: snap.id, ...(snap.data() as ShopProfile) }
                            setShopProfile(updated)
                            try {
                                localStorage.setItem(`dii_shop_profile_${userId}`, JSON.stringify(updated))
                                if (updated.businessName) {
                                    localStorage.setItem(`dii_shop_profile_${toSlug(updated.businessName)}`, JSON.stringify(updated))
                                }
                            } catch { }
                        }
                    })
                } catch { }
            }
        }

        const fetchProfile = async () => {
            // A. Direct document lookup (Instant if userId is doc ID: ~50-80ms)
            try {
                const directSnap = await getDoc(doc(db, "business-shop-profile", userId))
                if (directSnap.exists() && isMounted) {
                    applyProfile(directSnap.data(), directSnap.id)
                    return
                }
            } catch { }

            // B. Targeted query by userId (owner UID: ~100ms)
            try {
                const qUser = query(collection(db, "business-shop-profile"), where("userId", "==", userId))
                const userSnap = await getDocs(qUser)
                if (!userSnap.empty && isMounted) {
                    const firstDoc = userSnap.docs[0]
                    applyProfile(firstDoc.data(), firstDoc.id)
                    return
                }
            } catch { }

            // C. Fallback: Search collection for matching slug or businessName
            try {
                const colSnap = await getDocs(collection(db, "business-shop-profile"))
                if (!isMounted) return

                let matchedDoc: any = null
                colSnap.forEach((docSnap) => {
                    if (matchedDoc) return
                    const data = docSnap.data()
                    const bName = (data.businessName || "").trim().toLowerCase()
                    const bSlug = toSlug(data.businessName || "")

                    const isMatch =
                        data.userId === userId ||
                        docSnap.id === userId ||
                        bName === rawParam ||
                        (bSlug && bSlug === slugParam) ||
                        (data.slug && data.slug.toLowerCase() === rawParam) ||
                        (data.businessSlug && data.businessSlug.toLowerCase() === slugParam)

                    if (isMatch) {
                        matchedDoc = docSnap
                    }
                })

                if (matchedDoc && isMounted) {
                    applyProfile(matchedDoc.data(), matchedDoc.id)
                } else if (isMounted) {
                    setIsProfileLoading(false)
                }
            } catch (err) {
                console.warn("Error fetching shop profile:", err)
                if (isMounted) setIsProfileLoading(false)
            }
        }

        fetchProfile()

        return () => {
            isMounted = false
            if (unsubDoc) unsubDoc()
        }
    }, [userId])

    // ── 2. Fast Targeted Products Fetch & Realtime Sync ──
    useEffect(() => {
        if (!userId && !shopProfile) return

        let isMounted = true
        let unsubProducts: (() => void) | undefined

        // Collect all possible IDs belonging to this store
        const targetIds = Array.from(new Set([
            userId,
            shopProfile?.userId,
            shopProfile?.id
        ].filter((x): x is string => Boolean(x && typeof x === "string" && x.trim()))))

        const targetEmail = (shopProfile?.userEmail || "").toLowerCase().trim()

        const processProductsSnapshot = (snapshot: any) => {
            if (!isMounted) return
            const list: ProductItem[] = []

            if (snapshot && snapshot.forEach) {
                snapshot.forEach((docSnap: any) => {
                    const data = docSnap.data()
                    const pUid = (data.userId || "").trim()
                    const pEmail = (data.userEmail || "").toLowerCase().trim()
                    const pShopId = (data.shopId || "").trim()

                    const matchesUser =
                        (Boolean(pUid) && targetIds.includes(pUid)) ||
                        (Boolean(pShopId) && targetIds.includes(pShopId)) ||
                        (Boolean(targetEmail) && Boolean(pEmail) && pEmail === targetEmail)

                    if (!matchesUser) return

                    // Sirf strictly inStock: true wale products hi database se allow kare
                    if (data.inStock !== true) return

                    let imgArray: string[] = []
                    if (Array.isArray(data.images) && data.images.length > 0) {
                        imgArray = data.images.filter(Boolean)
                    } else if (data.image) {
                        imgArray = [data.image]
                    }

                    imgArray = imgArray.filter(
                        (url: string) =>
                            typeof url === "string" &&
                            !url.includes("images.unsplash.com/photo-1505740420928-5e560c06d30e") &&
                            !url.includes("images.unsplash.com/photo-1555396273-367ea4eb4db5")
                    )

                    list.push({
                        id: docSnap.id,
                        name: data.name || "",
                        price: data.price || "€0.00",
                        quantity: data.quantity || "",
                        description: data.description || "",
                        images: imgArray,
                        categoryName: data.categoryName || data.category || "",
                        categoryId: data.categoryId || data.category_id || "",
                        shopId: pShopId,
                        userId: data.userId || "",
                        userEmail: data.userEmail || "",
                        inStock: true,
                        createdAt: formatFirestoreTimestamp(data.createdAt),
                        updatedAt: formatFirestoreTimestamp(data.updatedAt)
                    })
                })
            }

            setProducts(list)
            setIsProductsLoading(false)

            try {
                localStorage.setItem(`dii_shop_products_${userId}`, JSON.stringify(list))
                if (shopProfile?.businessName) {
                    localStorage.setItem(`dii_shop_products_${toSlug(shopProfile.businessName)}`, JSON.stringify(list))
                }
            } catch { }
        }

        const fetchProducts = async () => {
            if (targetIds.length === 0) {
                setProducts([])
                setIsProductsLoading(false)
                return
            }

            try {
                let prodQuery: any = null
                if (targetIds.length === 1) {
                    prodQuery = query(collection(db, "shopProducts"), where("userId", "==", targetIds[0]))
                } else if (targetIds.length > 1) {
                    prodQuery = query(collection(db, "shopProducts"), where("userId", "in", targetIds.slice(0, 10)))
                }

                if (prodQuery) {
                    unsubProducts = onSnapshot(
                        prodQuery,
                        (snapshot: any) => {
                            processProductsSnapshot(snapshot)
                        },
                        (err: any) => {
                            console.warn("Targeted products query error:", err)
                            if (isMounted) {
                                setProducts([])
                                setIsProductsLoading(false)
                            }
                        }
                    )
                } else {
                    if (isMounted) {
                        setProducts([])
                        setIsProductsLoading(false)
                    }
                }
            } catch (err) {
                console.warn("Products setup error:", err)
                if (isMounted) {
                    setProducts([])
                    setIsProductsLoading(false)
                }
            }
        }

        fetchProducts()

        return () => {
            isMounted = false
            if (unsubProducts) unsubProducts()
        }
    }, [userId, shopProfile?.userId, shopProfile?.id, shopProfile?.userEmail])

    // ── 3. Realtime Sync Categories from "products-category" Collection ──
    useEffect(() => {
        if (!userId && !shopProfile) return

        let isMounted = true
        let unsubCats: (() => void) | undefined

        const targetIds = Array.from(new Set([
            userId,
            shopProfile?.userId,
            shopProfile?.id
        ].filter((x): x is string => Boolean(x && typeof x === "string" && x.trim()))))

        const targetEmail = (shopProfile?.userEmail || "").toLowerCase().trim()

        try {
            unsubCats = onSnapshot(
                collection(db, "products-category"),
                (catSnapshot) => {
                    if (!isMounted) return
                    const fetched: ProductCategory[] = []

                    catSnapshot.forEach((docSnap) => {
                        const data = docSnap.data()
                        const cUid = (data.userId || "").trim()
                        const cEmail = (data.userEmail || "").toLowerCase().trim()
                        const cShopId = (data.shopId || data.id || "").trim()

                        const isUserMatch =
                            targetIds.includes(docSnap.id) ||
                            (cShopId && targetIds.includes(cShopId)) ||
                            (cUid && targetIds.includes(cUid)) ||
                            (targetEmail && cEmail && cEmail === targetEmail)

                        if (!isUserMatch) return

                        // Support array of maps format (multiple categories per user document)
                        if (Array.isArray(data.categories)) {
                            data.categories.forEach((item: any, idx: number) => {
                                const cName = (item.name || item.categoryName || "").trim()
                                if (!cName || cName.toLowerCase() === "fruits") return
                                const imgList: string[] = Array.isArray(item.images)
                                    ? item.images.filter(Boolean)
                                    : (item.image ? [item.image] : [])
                                fetched.push({
                                    id: item.id || `${docSnap.id}-${idx}`,
                                    name: cName,
                                    image: imgList[0] || item.image || "",
                                    images: imgList,
                                    userId: cUid,
                                    createdAt: item.createdAt || ""
                                })
                            })
                        } else {
                            // Backward compatibility: legacy single-category document
                            const cName = (data.name || data.categoryName || "").trim()
                            if (cName && cName.toLowerCase() !== "fruits") {
                                const imgList: string[] = Array.isArray(data.images)
                                    ? data.images.filter(Boolean)
                                    : (data.image ? [data.image] : [])
                                fetched.push({
                                    id: docSnap.id,
                                    name: cName,
                                    image: imgList[0] || data.image || "",
                                    images: imgList,
                                    userId: cUid,
                                    createdAt: formatFirestoreTimestamp(data.createdAt)
                                })
                            }
                        }
                    })

                    setShopCategories(fetched)
                },
                (err) => {
                    console.warn("products-category read error in public shop:", err)
                }
            )
        } catch (e) {
            console.warn("Firestore error on products-category:", e)
        }

        return () => {
            isMounted = false
            if (unsubCats) unsubCats()
        }
    }, [userId, shopProfile?.userId, shopProfile?.id, shopProfile?.userEmail])

    // Derive Categories with metadata strictly from Firestore (products-category collection + products)
    const categoryMetadata = useMemo(() => {
        const map = new Map<string, { name: string; count: number; images: string[]; subtitle: string }>()

        // 1. First add explicitly configured categories from "products-category" collection
        shopCategories.forEach((c) => {
            if (!c.name || c.name.toLowerCase() === "fruits") return
            const normKey = c.name.trim().toLowerCase()
            const catImages = (c.image ? [c.image] : (c.images && c.images.length > 0 ? c.images : [])).filter(Boolean)
            if (!map.has(normKey)) {
                map.set(normKey, {
                    name: c.name.trim(),
                    count: 0,
                    images: catImages,
                    subtitle: ""
                })
            } else if (catImages.length > 0) {
                const existing = map.get(normKey)!
                catImages.forEach((img) => {
                    if (!existing.images.includes(img)) existing.images.push(img)
                })
            }
        })

        // 2. Also incorporate any categories found directly in products (only if inStock === true)
        products.forEach((p) => {
            if (p.inStock !== true) return
            const rawName = p.categoryName && p.categoryName.trim() ? p.categoryName.trim() : "General"
            // If rawName starts with cat-, try to find if it corresponds to a category in shopCategories
            const foundCat = shopCategories.find(
                (c) => c?.id === rawName || c?.id?.toLowerCase() === rawName.toLowerCase() || c?.name?.toLowerCase() === rawName.toLowerCase()
            )
            const resolvedName = foundCat ? foundCat.name.trim() : (rawName.startsWith("cat-") ? rawName.replace(/^cat-/, "") : rawName)
            if (!resolvedName || resolvedName.toLowerCase() === "fruits") return

            const normKey = resolvedName.toLowerCase()
            if (!map.has(normKey)) {
                map.set(normKey, {
                    name: resolvedName,
                    count: 0,
                    images: [],
                    subtitle: ""
                })
            }
            const data = map.get(normKey)!
            if (p.images && p.images.length > 0) {
                p.images.forEach((img) => {
                    if (img && !data.images.includes(img)) data.images.push(img)
                })
            }
        })

        // 3. Calculate actual product counts & subtitles strictly for inStock === true (exclude empty categories)
        return Array.from(map.values())
            .map((cat) => {
                const catProducts = products.filter((p) => p.inStock === true && isProductInCategory(p, cat.name, shopCategories))
                const productNames = catProducts.map((p) => p.name).slice(0, 3).join(", ")
                const inStockImages = catProducts
                    .flatMap((p) => (p.images && p.images.length > 0 ? p.images : []))
                    .filter(Boolean)
                const resolvedImages = inStockImages.length > 0 ? inStockImages : cat.images

                return {
                    ...cat,
                    images: resolvedImages,
                    count: catProducts.length,
                    subtitle: productNames ? `${productNames}...` : t.itemsCount(catProducts.length)
                }
            })
            .filter((cat) => cat.count > 0)
    }, [shopCategories, products, t])

    // Subcategories for current selected category
    const subCategoriesForCurrent = useMemo(() => {
        if (!selectedCategory) return []
        const catProducts = products.filter(
            (p) =>
                p.inStock === true &&
                (selectedCategory === "all" || isProductInCategory(p, selectedCategory, shopCategories))
        )

        // Check if products have explicit subCategory or tags in database
        const subSet = new Set<string>()
        catProducts.forEach((p: any) => {
            if (p.subCategory && typeof p.subCategory === "string" && p.subCategory.trim()) {
                subSet.add(p.subCategory.trim())
            }
            if (p.subcategory && typeof p.subcategory === "string" && p.subcategory.trim()) {
                subSet.add(p.subcategory.trim())
            }
            if (Array.isArray(p.tags)) {
                p.tags.forEach((tag: string) => {
                    if (tag && typeof tag === "string" && tag.trim()) subSet.add(tag.trim())
                })
            }
        })

        return Array.from(subSet)
    }, [selectedCategory, products, shopCategories])

    // Filter Products based on search, selectedCategory, and selectedSubCategory
    const filteredProducts = useMemo(() => {
        return products.filter((p) => {
            // Database me sirf wahi products show kare jiska inStock === true ho
            if (p.inStock !== true) return false

            const matchesSearch =
                !searchQuery ||
                p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                (p.categoryName && p.categoryName.toLowerCase().includes(searchQuery.toLowerCase())) ||
                (p.quantity && p.quantity.toLowerCase().includes(searchQuery.toLowerCase())) ||
                (p.description && p.description.toLowerCase().includes(searchQuery.toLowerCase()))

            if (!matchesSearch) return false

            if (selectedCategory && selectedCategory !== "all") {
                const isCatMatch = isProductInCategory(p, selectedCategory, shopCategories)
                if (!isCatMatch) return false
            }

            if (selectedSubCategory && selectedSubCategory !== "all") {
                const subLower = selectedSubCategory.toLowerCase()
                const pSub = ((p as any).subCategory || (p as any).subcategory || "").toLowerCase()
                const pTags = Array.isArray((p as any).tags) ? (p as any).tags.map((t: string) => t.toLowerCase()) : []

                return pSub === subLower || pTags.includes(subLower)
            }

            return true
        })
    }, [products, searchQuery, selectedCategory, selectedSubCategory, shopCategories])

    const addToCart = (productId: string, e?: React.MouseEvent) => {
        if (e) e.stopPropagation()
        setCartQuantities((prev) => ({
            ...prev,
            [productId]: (prev[productId] || 0) + 1
        }))
    }

    const decrementCart = (productId: string, e?: React.MouseEvent) => {
        if (e) e.stopPropagation()
        setCartQuantities((prev) => {
            const current = prev[productId] || 0
            if (current <= 1) {
                const copy = { ...prev }
                delete copy[productId]
                return copy
            }
            return {
                ...prev,
                [productId]: current - 1
            }
        })
    }

    const removeFromCart = (productId: string, e?: React.MouseEvent) => {
        if (e) e.stopPropagation()
        setCartQuantities((prev) => {
            const copy = { ...prev }
            delete copy[productId]
            return copy
        })
    }

    const clearCart = () => {
        setCartQuantities({})
    }

    // Extract business fields
    const businessName = shopProfile?.businessName || "Store Profile"
    const businessAddress = shopProfile?.businessAddress || ""
    const city = shopProfile?.city || ""
    const postalCode = shopProfile?.postalCode || ""
    const country = shopProfile?.country || "India"
    const businessPhone = shopProfile?.businessPhone || ""
    const businessEmail = shopProfile?.businessEmail || ""
    const websiteUrl = shopProfile?.websiteUrl || ""
    const openingHoursList: OpeningHourItem[] = shopProfile?.openingHoursList || []
    const isApproved = shopProfile?.status === "approved" || shopProfile?.status === "active"

    // Store / Business Images (from shopProfile.image and storePhotos)
    const shopImages: string[] = useMemo(() => {
        let imgs: string[] = []
        if (Array.isArray(shopProfile?.image) && shopProfile.image.length > 0) {
            imgs = shopProfile.image.filter(Boolean)
        } else if (Array.isArray((shopProfile as any)?.images) && (shopProfile as any).images.length > 0) {
            imgs = (shopProfile as any).images.filter(Boolean)
        } else if (typeof (shopProfile as any)?.image === "string" && (shopProfile as any).image.trim()) {
            imgs = [(shopProfile as any).image.trim()]
        }

        if (Array.isArray(shopProfile?.storePhotos) && shopProfile.storePhotos.length > 0) {
            const extras = shopProfile.storePhotos.filter(Boolean)
            extras.forEach((x) => {
                if (!imgs.includes(x)) imgs.push(x)
            })
        }

        // Strictly filter out any demo or placeholder Unsplash URLs
        imgs = imgs.filter(
            (img) =>
                !img.includes("images.unsplash.com/photo-1555396273-367ea4eb4db5") &&
                !img.includes("images.unsplash.com/photo-1505740420928-5e560c06d30e")
        )

        return imgs
    }, [shopProfile])

    const fullAddress = [businessAddress, postalCode, city, country].filter(Boolean).join(", ")
    const mapUrl = fullAddress
        ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddress)}`
        : ""

    // Social links
    const social = shopProfile?.socialMedia || {}
    const instagram = social.instagram || shopProfile?.instagram || ""
    const facebook = social.facebook || shopProfile?.facebook || ""
    const linkedin = social.linkedin || shopProfile?.linkedin || ""
    const youtube = social.youtube || shopProfile?.youtube || ""

    // Calculate today's status & hours
    const todayStatus: TodayStatus = useMemo(() => {
        const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
        const rawTodayName = dayNames[new Date().getDay()]
        const localizedTodayName =
            (t.days as Record<string, string>)[rawTodayName] || rawTodayName

        const todayHour = openingHoursList.find(
            (h) =>
                (h?.day && h.day.toLowerCase() === rawTodayName.toLowerCase()) ||
                (h?.id && h.id.toLowerCase() === rawTodayName.substring(0, 3).toLowerCase())
        )

        if (!todayHour || todayHour.status === "closed" || todayHour.from === "--") {
            return {
                isOpen: false,
                todayName: localizedTodayName,
                hoursText: t.closed,
                statusText: t.closedNow,
                text: t.closedToday(localizedTodayName)
            }
        }

        return {
            isOpen: true,
            todayName: localizedTodayName,
            hoursText: `${todayHour.from} - ${todayHour.to}`,
            statusText: t.openNow,
            text: `${todayHour.from} - ${todayHour.to}`
        }
    }, [openingHoursList, t])

    const handleShare = async () => {
        if (typeof window !== "undefined") {
            if (navigator?.share) {
                try {
                    await navigator.share({
                        title: businessName,
                        text: `${businessName} - Kiosk & Shop`,
                        url: window.location.href
                    })
                } catch {
                    // user cancelled
                }
            } else if (navigator?.clipboard?.writeText) {
                navigator.clipboard.writeText(window.location.href)
                    .then(() => toast.success(t.linkCopied))
                    .catch(() => {})
            }
        }
    }

    // Check 14-day free trial status
    const trial = checkTrialStatus(shopProfile)

    // Format phone for tel: link
    const phoneHref = businessPhone ? `tel:${businessPhone.replace(/[^0-9+]/g, "")}` : ""

    // Format website and social URLs so they open properly on click
    const websiteHref = useMemo(() => {
        if (!websiteUrl) return ""
        const clean = websiteUrl.trim()
        if (clean.startsWith("http://") || clean.startsWith("https://")) {
            return clean
        }
        return `https://${clean}`
    }, [websiteUrl])

    const instagramHref = useMemo(() => {
        if (!instagram) return ""
        const clean = instagram.trim()
        if (clean.startsWith("http://") || clean.startsWith("https://")) {
            return clean
        }
        return `https://instagram.com/${clean.replace(/^@/, "")}`
    }, [instagram])

    const facebookHref = useMemo(() => {
        if (!facebook) return ""
        const clean = facebook.trim()
        if (clean.startsWith("http://") || clean.startsWith("https://")) {
            return clean
        }
        return `https://facebook.com/${clean.replace(/^@/, "")}`
    }, [facebook])

    const youtubeHref = useMemo(() => {
        if (!youtube) return ""
        const clean = youtube.trim()
        if (clean.startsWith("http://") || clean.startsWith("https://")) {
            return clean
        }
        return `https://youtube.com/${clean.replace(/^@/, "")}`
    }, [youtube])

    const linkedinHref = useMemo(() => {
        if (!linkedin) return ""
        const clean = linkedin.trim()
        if (clean.startsWith("http://") || clean.startsWith("https://")) {
            return clean
        }
        return `https://linkedin.com/in/${clean.replace(/^@/, "")}`
    }, [linkedin])

    return {
        userId,
        lang,
        setLang,
        mounted,
        shopProfile,
        products,
        isProfileLoading,
        isProductsLoading,
        searchQuery,
        setSearchQuery,
        selectedCategory,
        setSelectedCategory,
        selectedSubCategory,
        setSelectedSubCategory,
        showCategorySearch,
        setShowCategorySearch,
        selectedProduct,
        setSelectedProduct,
        activeModalImageIndex,
        setActiveModalImageIndex,
        showHoursDropdown,
        setShowHoursDropdown,
        cartQuantities,
        setCartQuantities,
        showCartModal,
        setShowCartModal,
        showLangDropdown,
        setShowLangDropdown,
        viewMode,
        setViewMode,
        activeShopImgIdx,
        setActiveShopImgIdx,
        selectedShopImageModal,
        setSelectedShopImageModal,
        t,
        cartProducts,
        totalCartCount,
        cartTotalPrice,
        categoryMetadata,
        shopCategories,
        subCategoriesForCurrent,
        filteredProducts,
        addToCart,
        decrementCart,
        removeFromCart,
        clearCart,
        businessName,
        businessAddress,
        city,
        postalCode,
        country,
        businessPhone,
        businessEmail,
        websiteUrl,
        openingHoursList,
        isApproved,
        shopImages,
        fullAddress,
        mapUrl,
        social,
        instagram,
        facebook,
        linkedin,
        youtube,
        todayStatus,
        handleShare,
        trial,
        phoneHref,
        websiteHref,
        instagramHref,
        facebookHref,
        youtubeHref,
        linkedinHref
    }
}

export type ShopData = ReturnType<typeof useShopData>
