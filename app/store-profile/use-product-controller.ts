"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { db } from "@/lib/firebase"
import {
    collection,
    doc,
    setDoc,
    deleteDoc,
    deleteField,
    onSnapshot,
    serverTimestamp
} from "firebase/firestore"
import { toast } from "sonner"
import {
    ProductItem,
    ProductFormData,
    ProductCategory,
    ShopProfile,
    getOrCreateGuestUserId,
    getLocalProducts,
    saveLocalProducts,
    compressImageFile,
    formatFirestoreTimestamp,
    TEXTS
} from "./types"

export interface UseProductControllerParams {
    user: any
    shopProfile: ShopProfile | null
    categories: ProductCategory[]
    activeCategoryTab?: string
    handleAddCategoryName?: (name: string) => Promise<void>
    lang?: "en" | "de"
}

export function useProductController({
    user,
    shopProfile,
    categories,
    activeCategoryTab = "all",
    handleAddCategoryName,
    lang = "en"
}: UseProductControllerParams) {
    const t = TEXTS[lang]

    // ── Products State ──
    const [products, setProducts] = useState<ProductItem[]>(() => {
        if (typeof window !== "undefined") {
            try {
                const cached = getLocalProducts()
                if (cached && cached.length > 0) return cached
            } catch {}
        }
        return []
    })

    const [searchQuery, setSearchQuery] = useState("")

    const [isLoadingProducts, setIsLoadingProducts] = useState<boolean>(() => {
        if (typeof window !== "undefined") {
            try {
                const cached = getLocalProducts()
                if (cached && cached.length > 0) return false
            } catch {}
        }
        return true
    })

    // Product Modal State
    const [showProductModal, setShowProductModal] = useState(false)
    const [editingProduct, setEditingProduct] = useState<ProductItem | null>(null)
    const [isSavingProduct, setIsSavingProduct] = useState(false)
    const [productFormData, setProductFormData] = useState<ProductFormData>({
        categoryName: "",
        name: "",
        price: "",
        quantity: "",
        images: []
    })

    // Delete Product Confirmation Modal State
    const [productPendingDelete, setProductPendingDelete] = useState<{ id: string; name: string } | null>(null)
    const [isDeletingProduct, setIsDeletingProduct] = useState(false)

    // ── Instant Hydration Sync from Local Cache on Mount ──
    useEffect(() => {
        try {
            const cachedProds = getLocalProducts()
            if (cachedProds && cachedProds.length > 0) {
                setProducts(cachedProds)
                setIsLoadingProducts(false)
            }
        } catch {}
    }, [])

    // ── Fetch & Sync Products from Firestore (Completely Isolated Realtime Listener) ──
    useEffect(() => {
        if (!user) {
            setIsLoadingProducts(false)
            return
        }
        let isMounted = true
        let unsubProds: (() => void) | undefined

        const currentUid = user?.uid || ""
        const currentEmail = (user?.email || "").toLowerCase().trim()
        const profileUid = (shopProfile?.userId || "").trim()
        const profileDocId = (shopProfile?.id || "").trim()
        const profileEmail = (shopProfile?.userEmail || "").toLowerCase().trim()
        const guestId = getOrCreateGuestUserId()

        try {
            const prodsCol = collection(db, "shopProducts")
            unsubProds = onSnapshot(
                prodsCol,
                (snapshot) => {
                    if (!isMounted) return
                    const uniqueProdsMap = new Map<string, ProductItem>()

                    snapshot.forEach((docSnap) => {
                        const data = docSnap.data()
                        const pUid = (data.userId || "").trim()
                        const pEmail = (data.userEmail || "").toLowerCase().trim()

                        const isUserMatch =
                            (currentUid && pUid === currentUid) ||
                            (currentEmail && pEmail && pEmail === currentEmail) ||
                            (profileUid && pUid === profileUid) ||
                            (profileDocId && pUid === profileDocId) ||
                            (profileEmail && pEmail && pEmail === profileEmail) ||
                            (!currentUid && !currentEmail && !profileUid && !profileDocId && !profileEmail && pUid === guestId)

                        if (!isUserMatch) return

                        let imgArray: string[] = []
                        if (Array.isArray(data.images) && data.images.length > 0) {
                            imgArray = data.images.filter(Boolean)
                        } else if (data.image) {
                            imgArray = [data.image]
                        }

                        const isProductInStock = Boolean(data.inStock === true)

                        uniqueProdsMap.set(docSnap.id, {
                            id: docSnap.id,
                            name: data.name || "",
                            price: data.price || "€0.00",
                            quantity: data.quantity || "",
                            description: data.description || "",
                            images: imgArray,
                            categoryName: data.categoryName || "",
                            categoryId: data.categoryId || "",
                            userId: data.userId || "",
                            userEmail: data.userEmail || "",
                            inStock: isProductInStock,
                            createdAt: formatFirestoreTimestamp(data.createdAt),
                            updatedAt: formatFirestoreTimestamp(data.updatedAt)
                        })
                    })

                    const fetchedProds = Array.from(uniqueProdsMap.values())
                    fetchedProds.sort((a, b) => {
                        const timeA = a.createdAt ? new Date(formatFirestoreTimestamp(a.createdAt)).getTime() : 0
                        const timeB = b.createdAt ? new Date(formatFirestoreTimestamp(b.createdAt)).getTime() : 0
                        return timeB - timeA
                    })

                    setProducts(fetchedProds)
                    saveLocalProducts(fetchedProds)
                    setIsLoadingProducts(false)
                },
                (err) => {
                    console.warn("Products read error:", err)
                    if (isMounted) setIsLoadingProducts(false)
                }
            )
        } catch (e) {
            console.warn("Firestore error on products:", e)
            if (isMounted) setIsLoadingProducts(false)
        }

        return () => {
            isMounted = false
            if (unsubProds) unsubProds()
        }
    }, [user?.uid, shopProfile?.id])

    // ── Image Upload Validation Helpers ──
    const handleProductImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files
        if (!files || files.length === 0) return

        const currentImages = productFormData.images || []
        const MAX_IMAGES = 5
        const availableSlots = MAX_IMAGES - currentImages.length

        if (availableSlots <= 0) {
            toast.error(t.imageLimitReached || "Maximum of 5 images allowed per product.")
            e.target.value = ""
            return
        }

        const filesToProcess = Array.from(files).slice(0, availableSlots)
        if (files.length > availableSlots) {
            toast.warning(
                `Only the first ${availableSlots} images were processed (max 5 total).`
            )
        }

        const compressedList: string[] = []

        for (const file of filesToProcess) {
            try {
                const compressed = await compressImageFile(file, 800, 800, 0.8)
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
            setProductFormData((prev) => ({
                ...prev,
                images: [...(prev.images || []), ...compressedList]
            }))
            toast.success(
                `${compressedList.length} image(s) uploaded successfully.`
            )
        }

        e.target.value = ""
    }

    // ── Open Add Product Modal ──
    const openAddProductModal = (preselectedCategoryName?: string) => {
        setEditingProduct(null)

        let defaultCatName = ""

        if (preselectedCategoryName && preselectedCategoryName !== "all" && preselectedCategoryName !== "cat-all") {
            const found = categories.find(
                (c) =>
                    c.id === preselectedCategoryName ||
                    c.id.toLowerCase() === preselectedCategoryName.toLowerCase() ||
                    c.name.toLowerCase().trim() === preselectedCategoryName.toLowerCase().trim()
            )
            defaultCatName = found ? found.name : preselectedCategoryName.replace(/^cat-/, "")
        } else if (activeCategoryTab !== "all" && activeCategoryTab !== "cat-all") {
            const currentCat = categories.find(
                (c) =>
                    c.id === activeCategoryTab ||
                    c.id.toLowerCase() === activeCategoryTab.toLowerCase() ||
                    c.name.toLowerCase().trim() === activeCategoryTab.toLowerCase().trim()
            )
            if (currentCat) {
                defaultCatName = currentCat.name
            }
        }

        setProductFormData({
            categoryName: defaultCatName,
            name: "",
            price: "",
            quantity: "",
            images: []
        })
        setShowProductModal(true)
        if (typeof window !== "undefined") {
            setTimeout(() => {
                const el = document.getElementById("catalog-action-bar")
                if (el) {
                    el.scrollIntoView({ behavior: "smooth", block: "start" })
                }
            }, 60)
        }
    }

    // ── Open Edit Product Modal ──
    const openEditProductModal = (product: ProductItem) => {
        setEditingProduct(product)
        const currentImages = product.images || []

        setProductFormData({
            categoryName: product.categoryName || "",
            name: product.name,
            price: product.price,
            quantity: product.quantity || "",
            images: currentImages
        })
        setShowProductModal(true)
        if (typeof window !== "undefined") {
            setTimeout(() => {
                const el = document.getElementById("catalog-action-bar")
                if (el) {
                    el.scrollIntoView({ behavior: "smooth", block: "start" })
                }
            }, 60)
        }
    }

    // ── Save Product (Ultra-Fast Optimistic UI) ──
    const handleSaveProduct = async (e?: React.FormEvent) => {
        if (e && typeof e.preventDefault === "function") {
            e.preventDefault()
        }
        if (!productFormData.name.trim()) {
            toast.error("Please enter a product name")
            return
        }

        const currentUserId = user?.uid || getOrCreateGuestUserId()
        const currentUserEmail = user?.email || ""
        const now = new Date().toISOString()
        const currentShopId = (shopProfile?.id || "").trim()

        const rawCatInput = (productFormData.categoryName || "").trim()
        const matchedCat = categories.find(
            (c) =>
                c.id === rawCatInput ||
                c.id.toLowerCase() === rawCatInput.toLowerCase() ||
                c.name.toLowerCase().trim() === rawCatInput.toLowerCase()
        )
        const matchedCatName = matchedCat ? matchedCat.name : (rawCatInput.startsWith("cat-") ? rawCatInput.replace(/^cat-/, "") : rawCatInput)
        const matchedCatId = matchedCat ? matchedCat.id : ""

        const prodImages: string[] =
            productFormData.images && productFormData.images.length > 0
                ? productFormData.images
                : []

        const isEditing = Boolean(editingProduct && editingProduct.id)
        const targetProdId = isEditing
            ? editingProduct!.id
            : doc(collection(db, "shopProducts")).id

        const isProductInStock = isEditing ? Boolean(editingProduct?.inStock === true) : true

        const localProductPayload: ProductItem = {
            id: targetProdId,
            name: productFormData.name.trim(),
            price: productFormData.price.trim() || "₹0",
            quantity: productFormData.quantity.trim() || "",
            description: productFormData.description?.trim() || "",
            images: prodImages,
            categoryName: matchedCatName || "",
            categoryId: matchedCatId,
            shopId: currentShopId,
            userId: currentUserId,
            userEmail: currentUserEmail,
            inStock: isProductInStock,
            createdAt: formatFirestoreTimestamp(editingProduct?.createdAt) || now,
            updatedAt: now
        }

        // ── 1. INSTANT OPTIMISTIC UI UPDATE (Zero Lag, Instant Close!) ──
        setProducts((prev) => {
            let updated: ProductItem[]
            if (isEditing) {
                updated = prev.map((p) => (p.id === targetProdId ? { ...p, ...localProductPayload } : p))
            } else {
                updated = [localProductPayload, ...prev.filter((p) => p.id !== targetProdId)]
            }
            saveLocalProducts(updated)
            return updated
        })

        // If user typed a brand-new custom category, delegate cleanly to Category Controller
        if (!matchedCat && matchedCatName && !["general", "all products", "all", "cat-all"].includes(matchedCatName.toLowerCase().trim())) {
            if (handleAddCategoryName) {
                handleAddCategoryName(matchedCatName.trim()).catch(() => {})
            }
        }

        toast.success(
            isEditing
                ? "Product updated successfully!"
                : "Product saved successfully!"
        )

        // Close modal and reset form immediately for instantaneous user feedback
        setShowProductModal(false)
        setEditingProduct(null)
        setProductFormData({
            categoryName: "",
            name: "",
            price: "",
            quantity: "",
            description: "",
            images: []
        })
        setIsSavingProduct(false)

        // ── 2. BACKGROUND FIRESTORE PERSISTENCE ──
        ;(async () => {
            try {
                const productPayload: Record<string, any> = {
                    name: localProductPayload.name,
                    price: localProductPayload.price,
                    quantity: localProductPayload.quantity,
                    description: localProductPayload.description || "",
                    images: prodImages,
                    categoryName: matchedCatName || "",
                    categoryId: matchedCatId,
                    userId: currentUserId,
                    userEmail: currentUserEmail,
                    inStock: isProductInStock,
                    online: deleteField(),
                    updatedAt: serverTimestamp()
                }
                if (currentShopId) {
                    productPayload.shopId = currentShopId
                }
                if (!isEditing) {
                    productPayload.createdAt = serverTimestamp()
                }

                await setDoc(doc(db, "shopProducts", targetProdId), productPayload, { merge: true })
            } catch (err: any) {
                console.warn("Background Firestore setDoc error on products:", err)
            }
        })()
    }

    // ── Delete Product ──
    const handleDeleteProduct = (id: string, name?: string) => {
        const prod = products.find((p) => p.id === id)
        const displayName = name || prod?.name || "Product"
        setProductPendingDelete({ id, name: displayName })
    }

    const onConfirmDeleteProduct = async () => {
        if (!productPendingDelete) return
        const { id, name } = productPendingDelete

        // ── 1. INSTANT OPTIMISTIC UI UPDATE (Zero Lag!) ──
        setProducts((prev) => {
            const updated = prev.filter((p) => p.id !== id)
            saveLocalProducts(updated)
            return updated
        })
        toast.success("Product deleted successfully")
        setProductPendingDelete(null)
        setIsDeletingProduct(false)

        // ── 2. BACKGROUND FIRESTORE DELETION ──
        ;(async () => {
            try {
                if (!id.startsWith("prod-")) {
                    await deleteDoc(doc(db, "shopProducts", id))
                }
            } catch (err: any) {
                console.warn("Background Firestore delete product error:", err)
            }
        })()
    }

    // ── Direct Save Product for Setup Wizard (Ultra-Fast Optimistic UI) ──
    const handleSaveProductDirectly = async (e?: React.FormEvent) => {
        if (e && typeof e.preventDefault === "function") {
            e.preventDefault()
        }
        if (!productFormData.name.trim()) {
            toast.error("Please enter a product name")
            return
        }

        const currentUserId = user?.uid || getOrCreateGuestUserId()
        const currentUserEmail = user?.email || ""
        const now = new Date().toISOString()
        const currentShopId = (shopProfile?.id || "").trim()

        const rawCatInput = (productFormData.categoryName || "").trim()
        const matchedCat = categories.find(
            (c) =>
                c.id === rawCatInput ||
                c.id.toLowerCase() === rawCatInput.toLowerCase() ||
                c.name.toLowerCase().trim() === rawCatInput.toLowerCase()
        )
        let catName = matchedCat ? matchedCat.name : (rawCatInput.startsWith("cat-") ? rawCatInput.replace(/^cat-/, "") : rawCatInput)
        if (!catName) {
            const nonAll = categories.filter((c) => c.id !== "cat-all" && c.name?.toLowerCase() !== "all products")
            catName = nonAll.length > 0 ? nonAll[0].name : "General"
        }
        const catId = matchedCat ? matchedCat.id : ""
        const prodImages = productFormData.images && productFormData.images.length > 0 ? productFormData.images : []

        const targetProdId = doc(collection(db, "shopProducts")).id

        const localProductPayload: ProductItem = {
            id: targetProdId,
            name: productFormData.name.trim(),
            price: productFormData.price.trim() || "₹0",
            quantity: productFormData.quantity?.trim() || "",
            description: productFormData.description?.trim() || "",
            images: prodImages,
            categoryName: catName,
            categoryId: catId,
            shopId: currentShopId,
            userId: currentUserId,
            userEmail: currentUserEmail,
            inStock: true,
            createdAt: now,
            updatedAt: now
        }

        // ── 1. INSTANT OPTIMISTIC UI UPDATE (Zero Lag!) ──
        setProducts((prev) => {
            const updated = [localProductPayload, ...prev.filter((p) => p.id !== targetProdId)]
            saveLocalProducts(updated)
            return updated
        })

        // Delegate to Category Controller if custom new category
        if (!matchedCat && catName && !["general", "all products", "all", "cat-all"].includes(catName.toLowerCase().trim())) {
            if (handleAddCategoryName) {
                handleAddCategoryName(catName.trim()).catch(() => {})
            }
        }

        toast.success(`Product "${localProductPayload.name}" added!`)
        setProductFormData({
            categoryName: catName,
            name: "",
            price: "",
            quantity: "",
            description: "",
            images: []
        })
        setIsSavingProduct(false)

        // ── 2. BACKGROUND FIRESTORE PERSISTENCE ──
        ;(async () => {
            try {
                const productPayload: Record<string, any> = {
                    name: localProductPayload.name,
                    price: localProductPayload.price,
                    quantity: localProductPayload.quantity,
                    description: localProductPayload.description || "",
                    images: prodImages,
                    categoryName: catName,
                    categoryId: catId,
                    userId: currentUserId,
                    userEmail: currentUserEmail,
                    inStock: true,
                    createdAt: serverTimestamp(),
                    updatedAt: serverTimestamp()
                }
                if (currentShopId) {
                    productPayload.shopId = currentShopId
                }
                await setDoc(doc(db, "shopProducts", targetProdId), productPayload)
            } catch (err) {
                console.warn("Background Firestore save product error:", err)
            }
        })()
    }

    // ── Toggle Product Stock Status (Instant Optimistic UI + Direct Firestore sync) ──
    const handleToggleProductOnline = async (productId: string, requestedStatus?: boolean) => {
        const currentProd = products.find((p) => p.id === productId)
        const currentStatus = Boolean(currentProd?.inStock === true)
        const nextStatus = requestedStatus !== undefined ? requestedStatus : !currentStatus

        // 1. Instant optimistic state update
        setProducts((prev) => {
            const updated = prev.map((p) =>
                p.id === productId ? { ...p, inStock: nextStatus } : p
            )
            saveLocalProducts(updated)
            return updated
        })

        toast.success(
            nextStatus
                ? "Marked as in stock"
                : "Marked as out of stock"
        )

        // 2. Direct Firestore update (inStock only, delete online field if present)
        try {
            await setDoc(
                doc(db, "shopProducts", productId),
                {
                    inStock: nextStatus,
                    online: deleteField(),
                    updatedAt: serverTimestamp()
                },
                { merge: true }
            )
        } catch (err) {
            console.warn("Firestore error updating product stock status:", err)
            toast.error("Failed to update product status in database")
        }
    }

    return {
        products,
        setProducts,
        searchQuery,
        setSearchQuery,
        isLoadingProducts,
        showProductModal,
        setShowProductModal,
        editingProduct,
        setEditingProduct,
        isSavingProduct,
        productFormData,
        setProductFormData,
        handleProductImageUpload,
        openAddProductModal,
        openEditProductModal,
        handleSaveProduct,
        handleDeleteProduct,
        handleSaveProductDirectly,
        handleToggleProductOnline,
        productPendingDelete,
        setProductPendingDelete,
        isDeletingProduct,
        onConfirmDeleteProduct
    }
}
