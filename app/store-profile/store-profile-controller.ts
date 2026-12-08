"use client"

import { useState, useEffect, useMemo, useRef } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/hooks/use-auth"
import { db } from "@/lib/firebase"
import {
    collection,
    addDoc,
    doc,
    getDocs,
    setDoc,
    onSnapshot,
    serverTimestamp,
    Timestamp,
    deleteField
} from "firebase/firestore"
import { toast } from "sonner"
import {
    OpeningHourItem,
    ShopProfile,
    SocialLinks,
    StoreProfileTab,
    INITIAL_OPENING_HOURS,
    TEXTS,
    getOrCreateGuestUserId,
    getLocalShopProfile,
    saveLocalShopProfile,
    getLocalProducts,
    compressImageFile,
    formatFirestoreTimestamp,
    useLocale
} from "./types"
import { useCategoryController } from "./use-category-controller"
import { useProductController } from "./use-product-controller"

export function useStoreProfileController() {
    const { user, loading: authLoading, logout } = useAuth()
    const router = useRouter()

    // ── Require login: redirect unauthenticated users to login ──
    useEffect(() => {
        if (!authLoading && !user) {
            router.push("/login?redirect=/store-profile")
        }
    }, [user, authLoading, router])

    // ── Active language (English) ──
    const lang: "en" | "de" = "en"
    const t = TEXTS.en

    // ── View Mode: "builder" | "my-store" | "products" | "catalog-table" | "settings" | "need-help" ──
    const [viewMode, setViewMode] = useState<"builder" | "my-store" | "products" | "catalog-table" | "settings" | "need-help">(() => {
        if (typeof window === "undefined") return "builder"
        try {
            const savedMode = localStorage.getItem("diiconnect_store_view_mode")
            if (savedMode === "catalog-table" || savedMode === "builder" || savedMode === "my-store" || savedMode === "products" || savedMode === "settings" || savedMode === "need-help") {
                return savedMode as any
            }
            const local = getLocalShopProfile()
            const prods = getLocalProducts()
            if (local?.businessName || (prods && prods.length > 0)) {
                return "my-store"
            }
        } catch {}
        return "builder"
    })

    const changeViewMode = (mode: "builder" | "my-store" | "products" | "catalog-table" | "settings" | "need-help") => {
        setViewMode(mode)
        if (typeof window !== "undefined") {
            try {
                localStorage.setItem("diiconnect_store_view_mode", mode)
            } catch {}
        }
    }

    useEffect(() => {
        try {
            const savedMode = localStorage.getItem("diiconnect_store_view_mode")
            if (savedMode === "catalog-table" || savedMode === "builder" || savedMode === "my-store" || savedMode === "products" || savedMode === "settings" || savedMode === "need-help") {
                setViewMode(savedMode as any)
                return
            }
            const local = getLocalShopProfile()
            const prods = getLocalProducts()
            if (local?.businessName || (prods && prods.length > 0)) {
                setViewMode("my-store")
                localStorage.setItem("diiconnect_store_view_mode", "my-store")
            }
        } catch {}
    }, [])

    const [activeTab, setActiveTab] = useState<StoreProfileTab>("business-info")
    const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false)
    const [isMobileUserDropdownOpen, setIsMobileUserDropdownOpen] = useState(false)
    const mobileUserDropdownRef = useRef<HTMLDivElement | null>(null)
    const mainContentRef = useRef<HTMLDivElement | null>(null)

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent | TouchEvent) => {
            if (mobileUserDropdownRef.current && !mobileUserDropdownRef.current.contains(e.target as Node)) {
                setIsMobileUserDropdownOpen(false)
            }
        }
        document.addEventListener("mousedown", handleClickOutside)
        document.addEventListener("touchstart", handleClickOutside)
        return () => {
            document.removeEventListener("mousedown", handleClickOutside)
            document.removeEventListener("touchstart", handleClickOutside)
        }
    }, [])

    // ── Shop Profile State ──
    const [shopProfile, setShopProfile] = useState<ShopProfile | null>(null)
    const [existingStoreProfiles, setExistingStoreProfiles] = useState<ShopProfile[]>([])
    const [, setIsProfileLoading] = useState(true)
    const [isSavingProfile, setIsSavingProfile] = useState(false)

    // Form inputs state
    const [businessName, setBusinessName] = useState("")
    const [businessAddress, setBusinessAddress] = useState("")
    const [postalCode, setPostalCode] = useState("")
    const [city, setCity] = useState("")
    const [country, setCountry] = useState("India")
    const [businessPhone, setBusinessPhone] = useState("")
    const [landlineNo, setLandlineNo] = useState("")
    const [businessEmail, setBusinessEmail] = useState("")
    const [websiteUrl, setWebsiteUrl] = useState("")
    const [image, setImage] = useState<string[]>([])
    const [storePhotos, setStorePhotos] = useState<string[]>([])

    // Social Media Handles
    const [activeSocialTab, setActiveSocialTab] = useState<string | null>(null)
    const [socialMedia, setSocialMedia] = useState<SocialLinks>({
        instagram: "",
        facebook: "",
        youtube: "",
        linkedin: ""
    })

    // Opening Hours Table State
    const [openingHours, setOpeningHours] = useState<OpeningHourItem[]>(INITIAL_OPENING_HOURS)

    // Upgrade Plan Modal
    const [showUpgradeModal, setShowUpgradeModal] = useState(false)

    // ── Helper to populate form fields from profile ──
    const populateFormFromProfile = (p: ShopProfile) => {
        setBusinessName(p.businessName || "")
        setBusinessAddress(p.businessAddress || "")
        setPostalCode(p.postalCode || "")
        setCity(p.city || "")
        setCountry(p.country || "India")
        setBusinessPhone(p.businessPhone || "")
        setLandlineNo(p.landlineNo || "")
        setBusinessEmail(p.businessEmail || "")
        setWebsiteUrl(p.websiteUrl || "")
        const initialImages =
            p.image && p.image.length > 0
                ? p.image.slice(0, 1)
                : (p as any).images && (p as any).images.length > 0
                    ? (p as any).images.slice(0, 1)
                    : []
        setImage(initialImages)
        setStorePhotos(initialImages)

        if (p.socialMedia) {
            setSocialMedia({
                instagram: (p.socialMedia.instagram || "").trim(),
                facebook: (p.socialMedia.facebook || "").trim(),
                youtube: (p.socialMedia.youtube || "").trim(),
                linkedin: (p.socialMedia.linkedin || "").trim()
            })
        } else if (p.instagram || p.facebook || p.youtube || p.linkedin) {
            setSocialMedia({
                instagram: (p.instagram || "").trim(),
                facebook: (p.facebook || "").trim(),
                youtube: (p.youtube || "").trim(),
                linkedin: (p.linkedin || "").trim()
            })
        }
        if (p.openingHoursList && p.openingHoursList.length > 0) {
            setOpeningHours(p.openingHoursList)
        }
    }

    // ── 1. Fetch & Sync Shop Profile from Firestore ──
    useEffect(() => {
        if (!user) return
        let isMounted = true
        let unsubscribe: (() => void) | undefined

        const cached = getLocalShopProfile()
        if (cached) {
            setShopProfile(cached)
            populateFormFromProfile(cached)
        }

        try {
            const currentUserId = user?.uid || getOrCreateGuestUserId()
            const profileCol = collection(db, "business-shop-profile")

            unsubscribe = onSnapshot(
                profileCol,
                (snapshot) => {
                    if (!isMounted) return
                    let matchedProfile: ShopProfile | null = null
                    const allProfiles: ShopProfile[] = []

                    snapshot.forEach((docSnap) => {
                        const data = docSnap.data()
                        allProfiles.push({
                            id: docSnap.id,
                            ...(data as ShopProfile)
                        })
                        if (user?.uid && data.userId === user.uid) {
                            matchedProfile = {
                                id: docSnap.id,
                                ...(data as ShopProfile),
                                status: data.status || "approved"
                            }
                        } else if (!matchedProfile && data.userId === currentUserId) {
                            matchedProfile = {
                                id: docSnap.id,
                                ...(data as ShopProfile),
                                status: data.status || "approved"
                            }
                        }
                    })

                    if (matchedProfile) {
                        const prof = matchedProfile as ShopProfile
                        setShopProfile(prof)
                        populateFormFromProfile(prof)
                        saveLocalShopProfile(prof)
                        const savedMode = typeof window !== "undefined" ? localStorage.getItem("diiconnect_store_view_mode") : null
                        if (!savedMode && prof.businessName) {
                            setViewMode("my-store")
                        }
                    }
                    setExistingStoreProfiles(allProfiles)
                    setIsProfileLoading(false)
                },
                (err) => {
                    console.warn("Shop profile read error:", err)
                    if (isMounted) setIsProfileLoading(false)
                }
            )
        } catch (e) {
            console.warn("Firestore error on shop profile:", e)
            if (isMounted) setIsProfileLoading(false)
        }

        return () => {
            isMounted = false
            if (unsubscribe) unsubscribe()
        }
    }, [user])

    // ── Opening Hours Handlers ──
    const handleToggleStatus = (id: string) => {
        setOpeningHours((prev) =>
            prev.map((item) => {
                if (item.id === id) {
                    const newStatus = item.status === "open" ? "closed" : "open"
                    return {
                        ...item,
                        status: newStatus,
                        from: newStatus === "open" ? (item.from !== "--" ? item.from : "09:00") : "--",
                        to: newStatus === "open" ? (item.to !== "--" ? item.to : "20:00") : "--"
                    }
                }
                return item
            })
        )
    }

    const handleChangeTime = (id: string, field: "from" | "to", value: string) => {
        setOpeningHours((prev) =>
            prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
        )
    }

    const handleDeleteOpeningHour = (id: string) => {
        setOpeningHours((prev) =>
            prev.map((item) => {
                if (item.id === id) {
                    return { ...item, status: "closed", from: "--", to: "--" }
                }
                return item
            })
        )
    }

    const handleAddOpeningHourSlot = () => {
        const newSlotId = "slot-" + Date.now()
        const newSlot: OpeningHourItem = {
            id: newSlotId,
            day: "Special Slot / Shift",
            dayDe: "Special Slot / Shift",
            status: "open",
            from: "12:00",
            to: "16:00"
        }
        setOpeningHours((prev) => [...prev, newSlot])
        toast.info("New opening hours row added")
    }

    // ── Duplicate Check ──
    const isStoreNameDuplicate = useMemo(() => {
        const trimmedInput = businessName.trim().toLowerCase()
        if (!trimmedInput) return false

        const currentGuestId = typeof window !== "undefined" ? localStorage.getItem("diiconnect_guest_user_id") : ""

        return existingStoreProfiles.some((p) => {
            const isSelf =
                (shopProfile?.id && p.id === shopProfile.id) ||
                (user?.uid && p.userId === user.uid) ||
                (currentGuestId && p.userId === currentGuestId && p.id === shopProfile?.id)

            if (isSelf) return false

            const existingName = (p.businessName || "").trim().toLowerCase()
            return existingName === trimmedInput
        })
    }, [businessName, existingStoreProfiles, shopProfile, user])

    // ── Save Business Profile ──
    const handleSaveBusinessInfo = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!businessName.trim()) {
            toast.error("Please enter Business Name")
            return
        }
        if (isStoreNameDuplicate) {
            toast.error(t.storeNameAlreadyExists || "Store name is already in use. Please change the store name.")
            return
        }
        if (!businessAddress.trim()) {
            toast.error("Please enter Street & House Number")
            return
        }
        if (!postalCode.trim()) {
            toast.error("Please enter Postal Code")
            return
        }
        if (!city.trim()) {
            toast.error("Please enter City")
            return
        }
        if (!businessPhone.trim()) {
            toast.error("Please enter Business Phone Number")
            return
        }
        if (!businessEmail.trim()) {
            toast.error("Please enter Business Email")
            return
        }

        setIsSavingProfile(true)
        const currentUserId = user?.uid || getOrCreateGuestUserId()
        const currentUserEmail = user?.email || businessEmail.trim()
        const now = new Date().toISOString()

        const trialStartTimestamp = shopProfile?.trialStartDate
            ? (shopProfile.trialStartDate instanceof Timestamp
                ? shopProfile.trialStartDate
                : Timestamp.fromDate(new Date(formatFirestoreTimestamp(shopProfile.trialStartDate))))
            : Timestamp.now()

        const trialEndTimestamp = shopProfile?.trialEndsAt
            ? (shopProfile.trialEndsAt instanceof Timestamp
                ? shopProfile.trialEndsAt
                : Timestamp.fromDate(new Date(formatFirestoreTimestamp(shopProfile.trialEndsAt))))
            : Timestamp.fromDate(new Date(Date.now() + 14 * 24 * 60 * 60 * 1000))

        const createdTimestamp = shopProfile?.createdAt
            ? (shopProfile.createdAt instanceof Timestamp
                ? shopProfile.createdAt
                : Timestamp.fromDate(new Date(formatFirestoreTimestamp(shopProfile.createdAt))))
            : serverTimestamp()

        const plan = shopProfile?.plan || "free_trial"
        const subscriptionStatus = shopProfile?.subscriptionStatus || "trial"

        const sanitizedSocialMedia = {
            facebook: (socialMedia.facebook || "").trim(),
            instagram: (socialMedia.instagram || "").trim(),
            linkedin: (socialMedia.linkedin || "").trim(),
            youtube: (socialMedia.youtube || "").trim()
        }

        const finalImage =
            Array.isArray(image) && image.length > 0
                ? image.slice(0, 1)
                : []

        const profilePayload = {
            businessAddress: businessAddress.trim(),
            businessEmail: businessEmail.trim(),
            businessName: businessName.trim(),
            businessPhone: businessPhone.trim(),
            city: city.trim(),
            country: country.trim() || "India",
            createdAt: createdTimestamp,
            image: finalImage,
            landlineNo: landlineNo.trim(),
            openingHoursList: openingHours || [],
            plan: plan,
            postalCode: postalCode.trim(),
            socialMedia: sanitizedSocialMedia,
            status: "approved",
            subscriptionStatus: subscriptionStatus,
            trialEndsAt: trialEndTimestamp,
            trialStartDate: trialStartTimestamp,
            updatedAt: serverTimestamp(),
            userEmail: currentUserEmail,
            userId: currentUserId,
            websiteUrl: websiteUrl.trim()
        }

        const localProfilePayload: ShopProfile = {
            businessAddress: businessAddress.trim(),
            businessEmail: businessEmail.trim(),
            businessName: businessName.trim(),
            businessPhone: businessPhone.trim(),
            city: city.trim(),
            country: country.trim() || "India",
            createdAt: formatFirestoreTimestamp(shopProfile?.createdAt) || now,
            image: finalImage,
            landlineNo: landlineNo.trim(),
            openingHoursList: openingHours || [],
            plan: plan,
            postalCode: postalCode.trim(),
            socialMedia: sanitizedSocialMedia,
            status: "approved",
            subscriptionStatus: subscriptionStatus,
            trialEndsAt: formatFirestoreTimestamp(trialEndTimestamp),
            trialStartDate: formatFirestoreTimestamp(trialStartTimestamp),
            updatedAt: now,
            userEmail: currentUserEmail,
            userId: currentUserId,
            websiteUrl: websiteUrl.trim()
        }

        try {
            try {
                const freshSnap = await getDocs(collection(db, "business-shop-profile"))
                const currentUid = user?.uid || currentUserId
                const duplicateDoc = freshSnap.docs.find((d) => {
                    const data = d.data() as ShopProfile
                    const isSelf =
                        (shopProfile?.id && d.id === shopProfile.id) ||
                        (currentUid && data.userId === currentUid)
                    if (isSelf) return false
                    return (data.businessName || "").trim().toLowerCase() === businessName.trim().toLowerCase()
                })

                if (duplicateDoc) {
                    toast.error(t.storeNameAlreadyExists || "Store name is already in use. Please change the store name.")
                    setIsSavingProfile(false)
                    return
                }
            } catch (checkErr) {
                console.warn("Could not pre-verify duplicate name from Firestore, continuing:", checkErr)
            }

            if (shopProfile?.id && !shopProfile.id.startsWith("local-")) {
                try {
                    await setDoc(doc(db, "business-shop-profile", shopProfile.id), {
                        ...profilePayload,
                        storePhotos: deleteField()
                    }, { merge: true })
                    const updated: ShopProfile = { id: shopProfile.id, ...localProfilePayload }
                    setShopProfile(updated)
                    saveLocalShopProfile(updated)
                    toast.success("Business Profile updated!")
                } catch (err) {
                    console.warn("Firestore update fallback to local:", err)
                    const updated: ShopProfile = { id: shopProfile.id, ...localProfilePayload }
                    setShopProfile(updated)
                    saveLocalShopProfile(updated)
                    toast.success("Business Profile saved!")
                }
            } else {
                try {
                    const docRef = await addDoc(collection(db, "business-shop-profile"), profilePayload)
                    const newProfile: ShopProfile = { id: docRef.id, ...localProfilePayload }
                    setShopProfile(newProfile)
                    saveLocalShopProfile(newProfile)
                    toast.success("Business Profile saved!")
                } catch (err) {
                    console.warn("Firestore addDoc fallback to local:", err)
                    const localProfile: ShopProfile = { id: "local-" + Date.now(), ...localProfilePayload }
                    setShopProfile(localProfile)
                    saveLocalShopProfile(localProfile)
                    toast.success("Business Profile saved!")
                }
            }
        } catch (error: any) {
            console.error("Failed to save shop profile:", error)
            toast.error("Failed to save profile: " + (error?.message || "Unknown error"))
        } finally {
            setIsSavingProfile(false)
        }
    }

    // ── Store Image Upload ──
    const handleStoreImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files
        if (!files || files.length === 0) return

        const file = files[0]
        try {
            const compressed = await compressImageFile(file, 1600, 900, 0.85)
            setImage([compressed])
            setStorePhotos([compressed])
            if (shopProfile?.id && !shopProfile.id.startsWith("local-")) {
                try {
                    await setDoc(doc(db, "business-shop-profile", shopProfile.id), {
                        image: [compressed],
                        storePhotos: deleteField(),
                        updatedAt: new Date().toISOString()
                    }, { merge: true })
                } catch (firestoreErr) {
                    console.warn("Could not save banner directly to Firestore:", firestoreErr)
                }
            }
            setShopProfile((prev) => {
                if (!prev) return prev
                const updated = {
                    ...prev,
                    image: [compressed]
                }
                saveLocalShopProfile(updated)
                return updated
            })
            toast.success("Store image uploaded successfully")
        } catch (err) {
            const reader = new FileReader()
            reader.onloadend = async () => {
                if (typeof reader.result === "string") {
                    const resultStr = reader.result
                    setImage([resultStr])
                    setStorePhotos([resultStr])
                    if (shopProfile?.id && !shopProfile.id.startsWith("local-")) {
                        try {
                            await setDoc(doc(db, "business-shop-profile", shopProfile.id), {
                                image: [resultStr],
                                storePhotos: deleteField(),
                                updatedAt: new Date().toISOString()
                            }, { merge: true })
                        } catch (firestoreErr) {
                            console.warn("Could not save banner directly to Firestore:", firestoreErr)
                        }
                    }
                    setShopProfile((prev) => {
                        if (!prev) return prev
                        const updated = {
                            ...prev,
                            image: [resultStr]
                        }
                        saveLocalShopProfile(updated)
                        return updated
                    })
                    toast.success("Store image uploaded successfully")
                }
            }
            reader.readAsDataURL(file)
        } finally {
            e.target.value = ""
        }
    }

    const handleRemoveStoreImage = (index?: number) => {
        setImage([])
        toast.success("Store image removed")
    }

    // ── Store Photos Upload ──
    const handleStorePhotosUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files
        if (!files || files.length === 0) return
        const compressedList: string[] = []
        for (let i = 0; i < files.length; i++) {
            try {
                const comp = await compressImageFile(files[i], 1200, 800, 0.8)
                compressedList.push(comp)
            } catch {
                const reader = new FileReader()
                const dataUrl = await new Promise<string>((resolve) => {
                    reader.onloadend = () => resolve(reader.result as string)
                    reader.readAsDataURL(files[i])
                })
                compressedList.push(dataUrl)
            }
        }
        if (compressedList.length > 0) {
            setImage([compressedList[0]])
            setStorePhotos((prev) => [...prev, ...compressedList])
            toast.success("Store image uploaded successfully")
        }
        e.target.value = ""
    }

    const handleRemoveStorePhoto = (index: number) => {
        setStorePhotos((prev) => {
            const removed = prev[index]
            const next = prev.filter((_, i) => i !== index)
            setImage((cur) => {
                if (cur && cur.length > 0 && cur[0] === removed) {
                    return next.length > 0 ? [next[0]] : []
                }
                return cur
            })
            return next
        })
        toast.success("Photo removed")
    }

    // ── 2. ISOLATED CATEGORY CONTROLLER ──
    const categoryCtrl = useCategoryController({
        user,
        shopProfile,
        businessName,
        lang
    })

    // ── 3. ISOLATED PRODUCT CONTROLLER ──
    const productCtrl = useProductController({
        user,
        shopProfile,
        categories: categoryCtrl.categories,
        activeCategoryTab: categoryCtrl.activeCategoryTab,
        handleAddCategoryName: categoryCtrl.handleAddCategoryName,
        lang
    })

    const handleOpenLiveShop = () => {
        const liveId = shopProfile?.userId || user?.uid || ""
        if (liveId) {
            window.open(`/shop/${liveId}`, "_blank")
            toast.success("Live store opened in new tab!")
        } else {
            toast.success("Store profile saved!")
        }
    }

    const handleNavigateToProducts = () => {
        changeViewMode("catalog-table")
        setActiveTab("product-details")
        if (mainContentRef.current) {
            mainContentRef.current.scrollTo({ top: 0, behavior: "smooth" })
        }
        if (typeof window !== "undefined") {
            window.scrollTo({ top: 0, behavior: "smooth" })
        }
    }

    const displayName =
        user?.displayName ||
        (user?.email ? user.email.split("@")[0].replace(/[._]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) : "Rajesh")

    const userInitials =
        (user?.displayName?.trim()?.[0] || user?.email?.trim()?.[0] || displayName.trim()?.[0] || "R").toUpperCase()

    return {
        // Auth & Navigation
        user,
        authLoading,
        logout,
        lang,
        t,
        viewMode,
        changeViewMode,
        activeTab,
        setActiveTab,
        isMobileSidebarOpen,
        setIsMobileSidebarOpen,
        isMobileUserDropdownOpen,
        setIsMobileUserDropdownOpen,
        mobileUserDropdownRef,
        mainContentRef,

        // Shop Profile & Info
        shopProfile,
        setShopProfile,
        isSavingProfile,
        businessName,
        setBusinessName,
        isStoreNameDuplicate,
        businessAddress,
        setBusinessAddress,
        postalCode,
        setPostalCode,
        city,
        setCity,
        country,
        setCountry,
        businessPhone,
        setBusinessPhone,
        landlineNo,
        setLandlineNo,
        businessEmail,
        setBusinessEmail,
        websiteUrl,
        setWebsiteUrl,
        image,
        setImage,
        storePhotos,
        setStorePhotos,
        socialMedia,
        setSocialMedia,
        activeSocialTab,
        setActiveSocialTab,

        // Opening Hours
        openingHours,
        setOpeningHours,
        handleToggleStatus,
        handleChangeTime,
        handleDeleteOpeningHour,
        handleAddOpeningHourSlot,
        handleSaveBusinessInfo,
        handleStoreImageUpload,
        handleRemoveStoreImage,
        handleStorePhotosUpload,
        handleRemoveStorePhoto,

        // Categories (from useCategoryController)
        categories: categoryCtrl.categories,
        setCategories: categoryCtrl.setCategories,
        activeCategoryTab: categoryCtrl.activeCategoryTab,
        setActiveCategoryTab: categoryCtrl.setActiveCategoryTab,
        showCategoryModal: categoryCtrl.showCategoryModal,
        setShowCategoryModal: categoryCtrl.setShowCategoryModal,
        editingCategory: categoryCtrl.editingCategory,
        setEditingCategory: categoryCtrl.setEditingCategory,
        openAddCategoryModal: categoryCtrl.openAddCategoryModal,
        openEditCategoryModal: categoryCtrl.openEditCategoryModal,
        isSavingCategory: categoryCtrl.isSavingCategory,
        categoryFormData: categoryCtrl.categoryFormData,
        setCategoryFormData: categoryCtrl.setCategoryFormData,
        handleCategoryImageUpload: categoryCtrl.handleCategoryImageUpload,
        handleSaveCategory: categoryCtrl.handleSaveCategory,
        handleDeleteCategory: categoryCtrl.handleDeleteCategory,
        handleAddCategoryName: categoryCtrl.handleAddCategoryName,
        categoryPendingDelete: categoryCtrl.categoryPendingDelete,
        setCategoryPendingDelete: categoryCtrl.setCategoryPendingDelete,
        isDeletingCategory: categoryCtrl.isDeletingCategory,
        onConfirmDeleteCategory: categoryCtrl.onConfirmDeleteCategory,

        // Products (from useProductController)
        products: productCtrl.products,
        setProducts: productCtrl.setProducts,
        searchQuery: productCtrl.searchQuery,
        setSearchQuery: productCtrl.setSearchQuery,
        isLoadingProducts: productCtrl.isLoadingProducts,
        showProductModal: productCtrl.showProductModal,
        setShowProductModal: productCtrl.setShowProductModal,
        editingProduct: productCtrl.editingProduct,
        isSavingProduct: productCtrl.isSavingProduct,
        productFormData: productCtrl.productFormData,
        setProductFormData: productCtrl.setProductFormData,
        handleProductImageUpload: productCtrl.handleProductImageUpload,
        openAddProductModal: productCtrl.openAddProductModal,
        openEditProductModal: productCtrl.openEditProductModal,
        handleSaveProduct: productCtrl.handleSaveProduct,
        handleDeleteProduct: productCtrl.handleDeleteProduct,
        handleSaveProductDirectly: productCtrl.handleSaveProductDirectly,
        handleToggleProductOnline: productCtrl.handleToggleProductOnline,
        productPendingDelete: productCtrl.productPendingDelete,
        setProductPendingDelete: productCtrl.setProductPendingDelete,
        isDeletingProduct: productCtrl.isDeletingProduct,
        onConfirmDeleteProduct: productCtrl.onConfirmDeleteProduct,

        // General Store Actions
        handleOpenLiveShop,
        handleNavigateToProducts,
        showUpgradeModal,
        setShowUpgradeModal,
        displayName,
        userInitials
    }
}
