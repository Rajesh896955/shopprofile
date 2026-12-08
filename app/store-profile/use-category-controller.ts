"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { db } from "@/lib/firebase"
import {
    collection,
    doc,
    getDoc,
    getDocs,
    setDoc,
    deleteDoc,
    onSnapshot,
    serverTimestamp,
    deleteField
} from "firebase/firestore"
import { toast } from "sonner"
import {
    ProductCategory,
    CategoryFormData,
    ShopProfile,
    DEFAULT_CATEGORIES,
    getOrCreateGuestUserId,
    getLocalCategories,
    saveLocalCategories,
    compressImageFile,
    formatFirestoreTimestamp,
    TEXTS
} from "./types"

export interface UseCategoryControllerParams {
    user: any
    shopProfile: ShopProfile | null
    businessName?: string
    lang?: "en" | "de"
}

export function useCategoryController({
    user,
    shopProfile,
    businessName = "",
    lang = "en"
}: UseCategoryControllerParams) {
    const t = TEXTS[lang]

    // ── Categories State ──
    // Tracks categories explicitly deleted by user to prevent race conditions during realtime sync
    const deletedCategoryNamesRef = useRef<Set<string>>(new Set())
    // Tracks categories added or edited locally that are in-flight to Firestore
    const pendingCategoriesRef = useRef<Map<string, ProductCategory>>(new Map())

    const [categories, setCategories] = useState<ProductCategory[]>(() => {
        if (typeof window !== "undefined") {
            try {
                const cached = getLocalCategories()
                if (cached && cached.length > 0) {
                    return cached.filter((c) => c && c.name && c.name.trim().toLowerCase() !== "fruits")
                }
            } catch {}
        }
        return DEFAULT_CATEGORIES
    })

    const [activeCategoryTab, setActiveCategoryTab] = useState<string>("all")

    // Category Modal State
    const [showCategoryModal, setShowCategoryModal] = useState(false)
    const [editingCategory, setEditingCategory] = useState<ProductCategory | null>(null)
    const [isSavingCategory, setIsSavingCategory] = useState(false)
    const [categoryFormData, setCategoryFormData] = useState<CategoryFormData>({
        categoryName: "",
        productName: "",
        price: "",
        quantity: "",
        images: []
    })

    // Delete Category Confirmation Modal State
    const [categoryPendingDelete, setCategoryPendingDelete] = useState<{ id: string; name: string } | null>(null)
    const [isDeletingCategory, setIsDeletingCategory] = useState(false)

    // ── Instant Hydration Sync from Local Cache on Mount ──
    useEffect(() => {
        try {
            const cachedCats = getLocalCategories()
            if (cachedCats && cachedCats.length > 0) {
                const cleaned = cachedCats.filter((c) => c && c.name && c.name.trim().toLowerCase() !== "fruits")
                setCategories(cleaned)
            }
        } catch {}
    }, [])

    // ── Fetch & Sync Categories from Firestore (Completely Isolated Realtime Listener) ──
    useEffect(() => {
        if (!user) return
        let isMounted = true
        let unsubCats: (() => void) | undefined

        const currentUid = (user?.uid || "").trim()
        const currentEmail = (user?.email || "").toLowerCase().trim()
        const profileUid = (shopProfile?.userId || "").trim()
        const profileDocId = (shopProfile?.id || "").trim()
        const profileEmail = (shopProfile?.userEmail || "").toLowerCase().trim()
        const guestId = getOrCreateGuestUserId()

        try {
            const catsCol = collection(db, "products-category")
            unsubCats = onSnapshot(
                catsCol,
                (catSnapshot) => {
                    if (!isMounted) return
                    const fetchedCategories: ProductCategory[] = []

                    catSnapshot.forEach((docSnap) => {
                        const data = docSnap.data()
                        const cUid = (data.userId || "").trim()
                        const cEmail = (data.userEmail || "").toLowerCase().trim()
                        const cShopId = (data.shopId || data.id || "").trim()

                        const isUserMatch =
                            (currentUid && docSnap.id === currentUid) ||
                            (profileDocId && docSnap.id === profileDocId) ||
                            (cShopId && profileDocId && cShopId === profileDocId) ||
                            (currentUid && cUid === currentUid) ||
                            (currentEmail && cEmail && cEmail === currentEmail) ||
                            (profileUid && cUid === profileUid) ||
                            (profileDocId && cUid === profileDocId) ||
                            (profileEmail && cEmail && cEmail === profileEmail) ||
                            (!currentUid && !currentEmail && !profileUid && !profileDocId && !profileEmail && cUid === guestId)

                        if (!isUserMatch) return

                        // Support array of maps format (multiple categories per user document)
                        if (Array.isArray(data.categories)) {
                            data.categories.forEach((item: any, idx: number) => {
                                const cName = (item.name || item.categoryName || "").trim()
                                if (!cName || cName.toLowerCase() === "fruits") return
                                const singleImg = item.image || (Array.isArray(item.images) && item.images[0]) || ""
                                fetchedCategories.push({
                                    id: item.id || `${docSnap.id}-${idx}`,
                                    name: cName,
                                    image: singleImg,
                                    userId: cUid || currentUid,
                                    createdAt: item.createdAt || ""
                                })
                            })
                        } else {
                            // Backward compatibility: legacy single-category document
                            const cName = (data.name || data.categoryName || "").trim()
                            if (cName && cName.toLowerCase() !== "fruits") {
                                const singleImg = data.image || (Array.isArray(data.images) && data.images[0]) || ""
                                fetchedCategories.push({
                                    id: docSnap.id,
                                    name: cName,
                                    image: singleImg,
                                    userId: cUid || currentUid,
                                    createdAt: formatFirestoreTimestamp(data.createdAt)
                                })
                            }
                        }
                    })

                    setCategories(() => {
                        const uniqueMap = new Map<string, ProductCategory>()
                        uniqueMap.set("all products", { id: "cat-all", name: "All Products" })

                        // 1. Add fetched categories from Firestore (Single Source of Truth)
                        fetchedCategories.forEach((c) => {
                            const cName = (c?.name || "").trim().toLowerCase()
                            if (!cName || cName === "fruits") return
                            if (deletedCategoryNamesRef.current.has(cName)) return
                            if (c.id && deletedCategoryNamesRef.current.has(c.id.toLowerCase())) return

                            // Write confirmed in Firestore: remove from pending
                            if (pendingCategoriesRef.current.has(cName)) {
                                pendingCategoriesRef.current.delete(cName)
                            }
                            if (c.id && pendingCategoriesRef.current.has(c.id.toLowerCase())) {
                                pendingCategoriesRef.current.delete(c.id.toLowerCase())
                            }

                            const catImage = c.image || (Array.isArray(c.images) && c.images[0]) || ""
                            uniqueMap.set(cName, {
                                ...c,
                                id: c.id || `cat-${cName.replace(/[^a-z0-9]/g, "-")}`,
                                image: catImage
                            })
                        })

                        // 2. Only overlay categories currently pending write to Firestore (in-flight)
                        pendingCategoriesRef.current.forEach((c) => {
                            const cName = (c?.name || "").trim().toLowerCase()
                            if (!cName || cName === "fruits") return
                            if (deletedCategoryNamesRef.current.has(cName)) return
                            if (c.id && deletedCategoryNamesRef.current.has(c.id.toLowerCase())) return
                            if (!uniqueMap.has(cName)) {
                                uniqueMap.set(cName, c)
                            }
                        })

                        const updated = Array.from(uniqueMap.values())
                        saveLocalCategories(updated)
                        return updated
                    })
                },
                (err) => {
                    console.warn("products-category read error:", err)
                }
            )
        } catch (e) {
            console.warn("Firestore error on products-category:", e)
        }

        return () => {
            isMounted = false
            if (unsubCats) unsubCats()
        }
    }, [user?.uid, shopProfile?.id])

    // ── Auto-purge stale ghost "fruits" category from Firestore & localStorage ──
    useEffect(() => {
        const purgeStaleFruits = async () => {
            try {
                // 1. Purge from localStorage & state
                const local = getLocalCategories()
                const cleaned = local.filter((c) => c && c.name && c.name.trim().toLowerCase() !== "fruits")
                if (cleaned.length !== local.length) {
                    saveLocalCategories(cleaned)
                    setCategories(cleaned)
                }

                // 2. Purge from user's document in "products-category"
                const userDocId = (user?.uid || shopProfile?.userId || shopProfile?.id || getOrCreateGuestUserId()).trim()
                if (userDocId) {
                    const userCatDocRef = doc(db, "products-category", userDocId)
                    const snap = await getDoc(userCatDocRef)
                    if (snap.exists()) {
                        const data = snap.data()
                        if (Array.isArray(data.categories)) {
                            const hasFruit = data.categories.some(
                                (c: any) => (c.name || c.categoryName || "").trim().toLowerCase() === "fruits"
                            )
                            if (hasFruit) {
                                const filtered = data.categories.filter(
                                    (c: any) => (c.name || c.categoryName || "").trim().toLowerCase() === "fruits"
                                )
                                await setDoc(userCatDocRef, { categories: filtered, updatedAt: serverTimestamp() }, { merge: true })
                            }
                        }
                    }
                }

                // 3. Purge legacy standalone doc if exists
                try {
                    const legacyDoc = doc(db, "products-category", "FmLzVrRTPxH52WY2iSOQ")
                    const legSnap = await getDoc(legacyDoc)
                    if (legSnap.exists()) {
                        await deleteDoc(legacyDoc)
                    }
                } catch {}
            } catch (err) {
                console.warn("Could not purge ghost fruits category:", err)
            }
        }
        purgeStaleFruits()
    }, [user?.uid, shopProfile?.id])

    // ── Image Upload Validation Helpers ──
    const handleCategoryImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files
        if (!files || files.length === 0) return

        const currentImages = categoryFormData.images || []
        const MAX_IMAGES = 2
        const availableSlots = MAX_IMAGES - currentImages.length

        if (availableSlots <= 0) {
            toast.error(t.imageLimitReached || "Maximum of 2 images allowed per category.")
            e.target.value = ""
            return
        }

        const filesToProcess = Array.from(files).slice(0, availableSlots)
        if (files.length > availableSlots) {
            toast.warning(
                `Only the first ${availableSlots} image(s) processed (max 2 total).`
            )
        }

        const compressedList: string[] = []

        for (const file of filesToProcess) {
            try {
                // Compress to lightweight 360x360 square thumbnail (~15-20 KB) to prevent Firestore 1 MB document limit
                const compressed = await compressImageFile(file, 360, 360, 0.65, true)
                compressedList.push(compressed)
            } catch (err: any) {
                const errCode = err?.message || ""
                if (errCode === "FILE_TOO_LARGE") {
                    toast.error(t.imageTooLarge || "Image is too large! Maximum allowed size is 5 MB.")
                } else if (errCode === "INVALID_FORMAT") {
                    toast.error(t.imageInvalidType || "Invalid format! Only PNG, JPG, and WEBP images are allowed.")
                } else if (errCode === "BAD_ASPECT_RATIO") {
                    toast.error(t.imageBadRatio || "Invalid aspect ratio! Please upload a square (1:1) or standard product photo.")
                } else if (errCode === "RESOLUTION_TOO_LOW") {
                    toast.error(t.imageResolutionTooLow || "Image resolution is too low (minimum 80x80 pixels required).")
                } else {
                    toast.error(t.imageCorrupt || "Unable to load image. The file may be damaged or unsupported.")
                }
            }
        }

        if (compressedList.length > 0) {
            setCategoryFormData((prev) => ({
                ...prev,
                images: [...(prev.images || []), ...compressedList]
            }))
            toast.success(
                `${compressedList.length} image(s) uploaded successfully.`
            )
        }

        e.target.value = ""
    }

    // ── Open Add Category Modal ──
    const openAddCategoryModal = () => {
        setEditingCategory(null)
        setCategoryFormData({
            categoryName: "",
            productName: "",
            price: "",
            quantity: "",
            images: []
        })
        setShowCategoryModal(true)
    }

    // ── Open Edit Category Modal ──
    const openEditCategoryModal = (cat: ProductCategory) => {
        setEditingCategory(cat)
        const currentImages = cat.images && cat.images.length > 0 ? [...cat.images] : (cat.image ? [cat.image] : [])
        setCategoryFormData({
            categoryName: cat.name,
            productName: "",
            price: "",
            quantity: "",
            images: currentImages
        })
        setShowCategoryModal(true)
    }

    // ── Helper to get stable document ID (NEVER flips between user.uid and shopId) ──
    const getStableUserDocId = useCallback(() => {
        return (user?.uid || shopProfile?.userId || shopProfile?.id || getOrCreateGuestUserId()).trim()
    }, [user?.uid, shopProfile?.userId, shopProfile?.id])

    // ── Save Category to "products-category" Collection (Array-of-Maps Single Document Format) ──
    const handleSaveCategory = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!categoryFormData.categoryName.trim()) {
            toast.error("Please enter a category name")
            return
        }

        const currentUserId = user?.uid || getOrCreateGuestUserId()
        const currentUserEmail = user?.email || ""
        const now = new Date().toISOString()
        const catName = categoryFormData.categoryName.trim()
        const catImages: string[] =
            categoryFormData.images && categoryFormData.images.length > 0
                ? categoryFormData.images
                : []
        const catImage = catImages[0] || ""
        const userDocId = getStableUserDocId()

        const editTargetId = editingCategory?.id
        const normName = catName.toLowerCase()
        const targetId = editTargetId || `cat-${Date.now()}`

        // Ensure this category is marked active and NOT deleted
        deletedCategoryNamesRef.current.delete(normName)
        if (targetId) deletedCategoryNamesRef.current.delete(targetId.toLowerCase())
        if (editTargetId) deletedCategoryNamesRef.current.delete(editTargetId.toLowerCase())

        const categoryMapItem = {
            id: targetId,
            name: catName,
            categoryName: catName,
            image: catImage,
            createdAt: now
        }

        const newCat: ProductCategory = {
            id: targetId,
            name: catName,
            image: catImage,
            userId: currentUserId,
            createdAt: now
        }

        // Track in pending map for realtime snapshot protection
        pendingCategoriesRef.current.set(normName, newCat)

        // ── 1. INSTANT OPTIMISTIC UI UPDATE (Zero Lag, Instant Close!) ──
        setCategories((prev) => {
            const uniqueMap = new Map<string, ProductCategory>()
            prev.forEach((c) => {
                if (c && c.name && c.name.trim()) {
                    uniqueMap.set(c.name.trim().toLowerCase(), c)
                }
            })
            uniqueMap.set(normName, newCat)
            const updated = Array.from(uniqueMap.values())
            saveLocalCategories(updated)
            return updated
        })

        toast.success(
            editTargetId ? `Category "${catName}" updated!` : `Category "${catName}" added!`
        )

        // Close modal and reset form immediately so UI feels blazing fast
        setShowCategoryModal(false)
        setEditingCategory(null)
        setCategoryFormData({
            categoryName: "",
            productName: "",
            price: "",
            quantity: "",
            images: []
        })
        setIsSavingCategory(false)

        // ── 2. BACKGROUND FIRESTORE PERSISTENCE ──
        ;(async () => {
            try {
                const userCatDocRef = doc(db, "products-category", userDocId)
                let existingCategoriesList: any[] = []

                // Read existing categories from stable document
                try {
                    const snap = await getDoc(userCatDocRef)
                    if (snap.exists()) {
                        const data = snap.data()
                        if (Array.isArray(data.categories)) {
                            existingCategoriesList = [...data.categories]
                        }
                    } else if (shopProfile?.id && shopProfile.id !== userDocId) {
                        // Fallback check if categories were previously stored under shopProfile.id
                        const fallbackSnap = await getDoc(doc(db, "products-category", shopProfile.id))
                        if (fallbackSnap.exists() && Array.isArray(fallbackSnap.data()?.categories)) {
                            existingCategoriesList = [...fallbackSnap.data().categories]
                        }
                    }
                } catch (fetchErr) {
                    console.warn("Could not fetch user categories doc:", fetchErr)
                }

                // Merge in any other actively pending categories from current session
                pendingCategoriesRef.current.forEach((pendingCat, pendingKey) => {
                    if (pendingKey === normName || deletedCategoryNamesRef.current.has(pendingKey)) return
                    if (!existingCategoriesList.some((ec: any) => (ec.name || ec.categoryName || "").trim().toLowerCase() === pendingKey)) {
                        existingCategoriesList.push({
                            id: pendingCat.id,
                            name: pendingCat.name,
                            categoryName: pendingCat.name,
                            image: pendingCat.image || "",
                            images: pendingCat.image ? [pendingCat.image] : [],
                            createdAt: pendingCat.createdAt || now
                        })
                    }
                })

                const existingIdx = existingCategoriesList.findIndex((c: any) =>
                    (editTargetId && c.id === editTargetId) ||
                    ((c.name || c.categoryName) && (c.name || c.categoryName).trim().toLowerCase() === normName)
                )

                if (existingIdx >= 0) {
                    existingCategoriesList[existingIdx] = {
                        ...existingCategoriesList[existingIdx],
                        ...categoryMapItem,
                        createdAt: existingCategoriesList[existingIdx].createdAt || now
                    }
                } else {
                    existingCategoriesList.push(categoryMapItem)
                }

                // Optimize and keep only a single 'image' string field across all categories to prevent 1MB overflow
                const optimizedCategoriesList = existingCategoriesList.map((item: any) => {
                    const primaryImg = item.image || (Array.isArray(item.images) && item.images[0]) || ""
                    return {
                        id: item.id || `cat-${(item.name || item.categoryName || "").toLowerCase().replace(/[^a-z0-9]/g, "-")}`,
                        name: item.name || item.categoryName || "",
                        categoryName: item.categoryName || item.name || "",
                        image: primaryImg,
                        createdAt: item.createdAt || now
                    }
                })

                const targetShopId = (shopProfile?.id || "").trim()
                const categoryPayload: Record<string, any> = {
                    userId: currentUserId,
                    userEmail: currentUserEmail,
                    businessName: shopProfile?.businessName || businessName || "",
                    categories: optimizedCategoriesList,
                    updatedAt: serverTimestamp()
                }

                if (targetShopId) {
                    categoryPayload.shopId = targetShopId
                }
                categoryPayload.id = userDocId

                await setDoc(userCatDocRef, categoryPayload, { merge: true })
            } catch (catErr: any) {
                console.error("Background Firestore setDoc error on products-category:", catErr)
                if (catErr?.message?.includes("exceeds maximum allowed size") || catErr?.code === "resource-exhausted") {
                    toast.error(
                        "Category storage limit reached (Document size exceeded). Please upload smaller images."
                    )
                }
            }
        })()
    }

    // ── Delete Category ──
    const handleDeleteCategory = (catId: string, catName: string) => {
        setCategoryPendingDelete({ id: catId, name: catName })
    }

    const onConfirmDeleteCategory = async () => {
        if (!categoryPendingDelete) return
        const { id: catId, name: catName } = categoryPendingDelete
        const normName = catName.trim().toLowerCase()
        const userDocId = getStableUserDocId()

        deletedCategoryNamesRef.current.add(normName)
        if (catId) deletedCategoryNamesRef.current.add(catId.toLowerCase())
        pendingCategoriesRef.current.delete(normName)
        if (catId) pendingCategoriesRef.current.delete(catId.toLowerCase())

        // ── 1. INSTANT OPTIMISTIC UI UPDATE (Zero Lag, Instant Close!) ──
        setCategories((prev) => {
            const updated = prev.filter(
                (c) => c.id !== catId && c.name?.trim().toLowerCase() !== normName
            )
            saveLocalCategories(updated)
            return updated
        })
        if (
            activeCategoryTab === catId ||
            activeCategoryTab.toLowerCase() === normName ||
            activeCategoryTab === `cat-${normName.replace(/[^a-z0-9]/g, "-")}`
        ) {
            setActiveCategoryTab("all")
        }
        toast.success(`Category "${catName}" deleted`)
        setCategoryPendingDelete(null)
        setIsDeletingCategory(false)

        // ── 2. BACKGROUND FIRESTORE CLEANUP ──
        ;(async () => {
            try {
                // Remove from user document's categories array in "products-category"
                const userCatDocRef = doc(db, "products-category", userDocId)
                const snap = await getDoc(userCatDocRef)
                if (snap.exists()) {
                    const data = snap.data()
                    if (Array.isArray(data.categories)) {
                        const filtered = data.categories.filter((c: any) =>
                            c.id !== catId && (c.name || c.categoryName || "").trim().toLowerCase() !== normName
                        )
                        await setDoc(userCatDocRef, { categories: filtered, updatedAt: serverTimestamp() }, { merge: true })
                    }
                }

                // If legacy standalone document exists with this catId, delete it
                if (catId && !catId.startsWith("cat-")) {
                    try {
                        await deleteDoc(doc(db, "products-category", catId))
                    } catch {}
                }

                // Clean up legacy customCategories field from business-shop-profile if needed
                if (shopProfile?.id) {
                    try {
                        await setDoc(
                            doc(db, "business-shop-profile", shopProfile.id),
                            { customCategories: deleteField(), updatedAt: serverTimestamp() },
                            { merge: true }
                        )
                    } catch {}
                }
            } catch (err) {
                console.warn("Could not delete category from Firestore:", err)
            }
        })()
    }

    // ── Quick Helper: Add Category Name from Product flow or Wizard ──
    const handleAddCategoryName = async (name: string) => {
        const trimmed = name.trim()
        if (!trimmed) return
        const normKey = trimmed.toLowerCase()
        const catId = "cat-" + normKey.replace(/[^a-z0-9]/g, "-")
        const now = new Date().toISOString()

        deletedCategoryNamesRef.current.delete(normKey)
        deletedCategoryNamesRef.current.delete(catId.toLowerCase())

        const newCat: ProductCategory = {
            id: catId,
            name: trimmed,
            image: "",
            createdAt: now
        }

        pendingCategoriesRef.current.set(normKey, newCat)

        // ── 1. INSTANT OPTIMISTIC UI UPDATE ──
        setCategories((prev) => {
            const unique = new Map<string, ProductCategory>()
            prev.forEach((c) => {
                if (c?.name) unique.set(c.name.toLowerCase().trim(), c)
            })
            unique.set(normKey, newCat)
            const updated = Array.from(unique.values())
            saveLocalCategories(updated)
            return updated
        })
        toast.success(`Category "${trimmed}" added`)

        // ── 2. BACKGROUND FIRESTORE PERSISTENCE ──
        ;(async () => {
            const userDocId = getStableUserDocId()
            try {
                const userCatDocRef = doc(db, "products-category", userDocId)
                const snap = await getDoc(userCatDocRef)
                let existingCats: any[] = []
                if (snap.exists() && Array.isArray(snap.data()?.categories)) {
                    existingCats = [...snap.data().categories]
                }

                if (!existingCats.some((c: any) => (c.name || c.categoryName || "").trim().toLowerCase() === normKey)) {
                    existingCats.push({
                        id: catId,
                        name: trimmed,
                        categoryName: trimmed,
                        image: "",
                        createdAt: now
                    })
                }

                const optimizedCats = existingCats.map((item: any) => ({
                    id: item.id || `cat-${(item.name || item.categoryName || "").toLowerCase().replace(/[^a-z0-9]/g, "-")}`,
                    name: item.name || item.categoryName || "",
                    categoryName: item.categoryName || item.name || "",
                    image: item.image || (Array.isArray(item.images) && item.images[0]) || "",
                    createdAt: item.createdAt || now
                }))

                const targetShopId = (shopProfile?.id || "").trim()
                const quickPayload: Record<string, any> = {
                    userId: user?.uid || getOrCreateGuestUserId(),
                    userEmail: user?.email || "",
                    businessName: shopProfile?.businessName || businessName || "",
                    categories: optimizedCats,
                    updatedAt: serverTimestamp()
                }

                if (targetShopId) {
                    quickPayload.shopId = targetShopId
                }
                quickPayload.id = userDocId

                await setDoc(userCatDocRef, quickPayload, { merge: true })
            } catch (e) {
                console.warn("Could not save quick category to products-category:", e)
            }
        })()
    }

    return {
        categories,
        setCategories,
        activeCategoryTab,
        setActiveCategoryTab,
        showCategoryModal,
        setShowCategoryModal,
        editingCategory,
        setEditingCategory,
        openAddCategoryModal,
        openEditCategoryModal,
        isSavingCategory,
        categoryFormData,
        setCategoryFormData,
        handleCategoryImageUpload,
        handleSaveCategory,
        handleDeleteCategory,
        handleAddCategoryName,
        categoryPendingDelete,
        setCategoryPendingDelete,
        isDeletingCategory,
        onConfirmDeleteCategory,
        deletedCategoryNamesRef,
        pendingCategoriesRef
    }
}
