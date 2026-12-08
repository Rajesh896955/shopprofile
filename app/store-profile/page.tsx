"use client"

import React from "react"
import { Loader2 } from "lucide-react"
import { StoreSidebar } from "./store_sidebar"
import { useStoreProfileController } from "./store-profile-controller"
import { StoreProfileMobileHeader } from "./store-profile-mobile-header"
import { StoreDashboardContent } from "./store-dashboard-content"

export default function StoreProfilePage() {
    const store = useStoreProfileController()

    if (store.authLoading || !store.user) {
        return (
            <div className="min-h-[calc(100vh-4rem)] bg-[#F8FAFC] flex items-center justify-center">
                <Loader2 className="w-10 h-10 text-[#0052FF] animate-spin" />
            </div>
        )
    }

    return (
        <div className="min-h-[calc(100vh-4rem)] bg-[#EEF4FB] text-slate-900 flex flex-col font-sans selection:bg-blue-100 selection:text-blue-900">
            {/* ── MOBILE & TABLET APP HEADER ── */}
            <StoreProfileMobileHeader
                setIsMobileSidebarOpen={store.setIsMobileSidebarOpen}
                mobileUserDropdownRef={store.mobileUserDropdownRef}
                isMobileUserDropdownOpen={store.isMobileUserDropdownOpen}
                setIsMobileUserDropdownOpen={store.setIsMobileUserDropdownOpen}
                userInitials={store.userInitials}
                displayName={store.displayName}
                userEmail={store.user?.email}
                changeViewMode={store.changeViewMode}
                setActiveTab={store.setActiveTab}
                logout={store.logout}
                showNotifications={store.viewMode !== "products" && store.viewMode !== "catalog-table"}
            />

            {/* ── MAIN CONTAINER WITH SIDEBAR & CONTENT ── */}
            <div className="flex-1 pt-1 sm:pt-2 lg:pt-3 pb-4 sm:pb-6 lg:pb-6 px-3 sm:px-6 lg:px-8 max-w-[1560px] mx-auto w-full flex gap-4 lg:gap-6 items-start">
                {/* ── LEFT SIDEBAR ── */}
                <StoreSidebar
                    activeTab={store.activeTab}
                    setActiveTab={store.setActiveTab}
                    viewMode={store.viewMode}
                    setViewMode={store.changeViewMode}
                    onManagePlan={() => store.setShowUpgradeModal(true)}
                    isMobileOpen={store.isMobileSidebarOpen}
                    setIsMobileOpen={store.setIsMobileSidebarOpen}
                />

                {/* ── RIGHT MAIN DASHBOARD CONTENT AREA & MODALS ── */}
                <StoreDashboardContent {...store} />
            </div>
        </div>
    )
}
