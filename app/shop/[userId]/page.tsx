"use client"

import React, { use } from "react"
import { useParams } from "next/navigation"
import {
    ShopPageProps,
    useShopData,
    translations,
    toSlug,
    getCachedShopProfile,
    getCachedProducts
} from "./shop-data"
import { ShopStoreOverview } from "./shop-store-overview"
import { ShopCategoryView } from "./shop-category-view"
import { ShopCartView } from "./shop-cart-view"
import {
    ShopLoadingView,
    ShopTrialExpiredView,
    ShopModals
} from "./shop-modals"

// Re-export helpers and subcomponents for backward compatibility
export { translations, toSlug, getCachedShopProfile, getCachedProducts, useShopData }
export { ShopStoreOverview } from "./shop-store-overview"
export { ShopCategoryView } from "./shop-category-view"
export { ShopCartView } from "./shop-cart-view"
export { ShopModals, ShopLoadingView, ShopTrialExpiredView } from "./shop-modals"

export default function PublicShopPage({ params }: ShopPageProps) {
    const routeParams = useParams()
    let rawUserId = ""
    try {
        const resolvedParams = params && typeof (params as any).then === "function" ? use(params) : params
        rawUserId = (resolvedParams as any)?.userId || (routeParams?.userId as string) || ""
    } catch {
        rawUserId = (routeParams?.userId as string) || ""
    }

    let userId = ""
    try {
        userId = rawUserId ? decodeURIComponent(rawUserId) : ""
    } catch {
        userId = rawUserId
    }

    const data = useShopData(userId)

    // ── LOADING STATE: Display Store Profile Icon + 4 Dots 1-by-1 Slider Animation ──
    if (!data.mounted || (data.isProfileLoading && !data.shopProfile)) {
        return (
            <ShopLoadingView
                mounted={data.mounted}
                shopProfile={data.shopProfile}
                lang={data.lang}
            />
        )
    }

    // ── TRIAL EXPIRATION GUARD: Lock public shop if trial has expired ──
    if (data.shopProfile && data.trial.isExpired) {
        return (
            <ShopTrialExpiredView
                businessName={data.businessName}
                lang={data.lang}
                setLang={data.setLang}
            />
        )
    }

    const isCategoryView = Boolean(data.selectedCategory || data.searchQuery)

    return (
        <div className="min-h-screen bg-white text-slate-900 font-sans selection:bg-blue-100 selection:text-blue-900">
            {data.showCartModal ? (
                /* ══════════════════════════════════════════════════════════════════
                   SCREEN 3: DEDICATED CART PAGE VIEW (Full Page View)
                   ══════════════════════════════════════════════════════════════════ */
                <ShopCartView data={data} />
            ) : isCategoryView ? (
                /* ══════════════════════════════════════════════════════════════════
                   SCREEN 2: CATEGORY PRODUCTS VIEW (Exact Mobile Reference UI)
                   ══════════════════════════════════════════════════════════════════ */
                <ShopCategoryView data={data} />
            ) : (
                /* ══════════════════════════════════════════════════════════════════
                   SCREEN 1: STORE OVERVIEW (Hero, Store Card, Categories Grid)
                   ══════════════════════════════════════════════════════════════════ */
                <ShopStoreOverview data={data} />
            )}

            {/* ── MODALS: PRODUCT DETAILS & FULL-SCREEN SHOP PHOTO VIEWER ── */}
            <ShopModals data={data} />
        </div>
    )
}
