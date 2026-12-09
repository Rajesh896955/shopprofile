"use client"

import React, { useState, useRef, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import {
    Store,
    LayoutGrid,
    Sliders,
    Search,
    Bell,
    ChevronDown,
    CreditCard,
    Link2,
    LogOut,
    Menu,
    X,
    Sparkles,
    Layers,
    PlusCircle,
    HelpCircle
} from "lucide-react"
import { useAuth } from "@/hooks/use-auth"
import { StoreProfileTab } from "./types"

interface StoreSidebarProps {
    activeTab: StoreProfileTab
    setActiveTab: (tab: StoreProfileTab) => void
    viewMode: "builder" | "my-store" | "products" | "catalog-table" | "settings" | "need-help"
    setViewMode: (mode: "builder" | "my-store" | "products" | "catalog-table" | "settings" | "need-help") => void
    onManagePlan?: () => void
    isMobileOpen?: boolean
    setIsMobileOpen?: (open: boolean) => void
}

export const StoreSidebar: React.FC<StoreSidebarProps> = ({
    activeTab,
    setActiveTab,
    viewMode,
    setViewMode,
    onManagePlan,
    isMobileOpen = false,
    setIsMobileOpen
}) => {
    const { user } = useAuth()
    const [isPlanDropdownOpen, setIsPlanDropdownOpen] = useState(false)
    const [selectedNav, setSelectedNav] = useState<"create-store" | "my-store" | "products" | "settings" | "need-help">(
        viewMode === "builder" ? "create-store" : viewMode === "settings" ? "settings" : viewMode === "need-help" ? "need-help" : viewMode === "my-store" ? "my-store" : "products"
    )

    useEffect(() => {
        if (viewMode === "builder") {
            setSelectedNav("create-store")
        } else if (viewMode === "settings") {
            setSelectedNav("settings")
        } else if (viewMode === "my-store") {
            setSelectedNav("my-store")
        } else if (viewMode === "products" || viewMode === "catalog-table") {
            setSelectedNav("products")
        } else if (viewMode === "need-help") {
            setSelectedNav("need-help")
        }
    }, [viewMode])

    const displayName =
        user?.displayName ||
        (user?.email ? user.email.split("@")[0].replace(/[._]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) : "Rajesh")

    const userEmail = user?.email || "rajeshk.techg@gmail.com"

    const userInitials = (
        user?.displayName?.trim()?.[0] ||
        user?.email?.trim()?.[0] ||
        displayName.trim()?.[0] ||
        "R"
    ).toUpperCase()

    const isCreateStoreActive = selectedNav === "create-store"
    const isStoreActive = selectedNav === "my-store"
    const isProductsActive = selectedNav === "products"
    const isNeedHelpActive = selectedNav === "need-help"

    const sidebarContent = (
        <div className="h-full flex flex-col justify-between p-5 sm:p-6 overflow-y-auto no-scrollbar">
            {/* Top section: Logo & Nav items */}
            <div className="space-y-7 shrink-0">
                {/* Brand Logo matching header */}
                <div className="flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-2.5 group select-none">
                        <div className="relative h-9 w-9 overflow-hidden rounded-xl shadow-xs transition-transform duration-200 group-hover:scale-105 shrink-0">
                            <Image
                                src="/favicon.ico"
                                alt="ShopProfile"
                                fill
                                sizes="36px"
                                className="object-cover"
                            />
                        </div>
                        <div className="leading-none">
                            <span className="text-xl font-black tracking-tight text-slate-950">
                                Shop<span className="text-indigo-600">Profile</span>
                            </span>
                        </div>
                    </Link>

                    {setIsMobileOpen && (
                        <button
                            type="button"
                            onClick={() => setIsMobileOpen(false)}
                            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    )}
                </div>

                {/* Navigation Items matching screenshot */}
                <nav className="space-y-1.5">
                    {/* Create Store */}
                    <button
                        type="button"
                        onClick={() => {
                            setSelectedNav("create-store")
                            setViewMode("builder")
                            setActiveTab("business-info")
                            if (setIsMobileOpen) setIsMobileOpen(false)
                        }}
                        className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-2xl font-bold text-sm transition-all cursor-pointer text-left ${isCreateStoreActive
                                ? "bg-gradient-to-r from-[#0052FF] to-[#3B82F6] text-white shadow-md shadow-blue-500/25"
                                : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                            }`}
                    >
                        <PlusCircle className={`w-5 h-5 shrink-0 ${isCreateStoreActive ? "text-white" : "text-slate-500"}`} />
                        <span>Create Store</span>
                    </button>

                    {/* My Store */}
                    <button
                        type="button"
                        onClick={() => {
                            setSelectedNav("my-store")
                            setViewMode("my-store")
                            if (setIsMobileOpen) setIsMobileOpen(false)
                        }}
                        className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-2xl font-bold text-sm transition-all cursor-pointer text-left ${isStoreActive
                                ? "bg-gradient-to-r from-[#0052FF] to-[#3B82F6] text-white shadow-md shadow-blue-500/25"
                                : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                            }`}
                    >
                        <Store className={`w-5 h-5 shrink-0 ${isStoreActive ? "text-white" : "text-slate-500"}`} />
                        <span>My Store</span>
                    </button>

                    {/* Products */}
                    <button
                        type="button"
                        onClick={() => {
                            setSelectedNav("products")
                            setViewMode("products")
                            setActiveTab("product-details")
                            if (setIsMobileOpen) setIsMobileOpen(false)
                        }}
                        className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-2xl font-bold text-sm transition-all cursor-pointer text-left ${isProductsActive
                                ? "bg-gradient-to-r from-[#0052FF] to-[#3B82F6] text-white shadow-md shadow-blue-500/25"
                                : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                            }`}
                    >
                        <LayoutGrid className={`w-5 h-5 shrink-0 ${isProductsActive ? "text-white" : "text-slate-500"}`} />
                        <span>Products</span>
                    </button>

                    {/* Help Feedback */}
                    <button
                        type="button"
                        onClick={() => {
                            setSelectedNav("need-help")
                            setViewMode("need-help")
                            if (setIsMobileOpen) setIsMobileOpen(false)
                        }}
                        className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-2xl font-bold text-sm transition-all cursor-pointer text-left ${isNeedHelpActive
                                ? "bg-gradient-to-r from-[#0052FF] to-[#3B82F6] text-white shadow-md shadow-blue-500/25"
                                : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                            }`}
                    >
                        <HelpCircle className={`w-5 h-5 shrink-0 ${isNeedHelpActive ? "text-white" : "text-slate-500"}`} />
                        <span>Help Feedback</span>
                    </button>
                </nav>
            </div>

            {/* Bottom section: Your plan card & User profile */}
            <div className="space-y-4 pt-6 shrink-0">

                {/* User avatar & name/email (matching screenshot) */}
                <div className="flex items-center gap-3 px-1 pt-1">
                    <div className="w-10 h-10 rounded-xl bg-[#0052FF] text-white font-black text-xs flex items-center justify-center shrink-0 shadow-sm shadow-blue-500/20">
                        {userInitials}
                    </div>
                    <div className="min-w-0 flex-1 text-left">
                        <p className="text-xs font-bold text-slate-900 truncate">{displayName}</p>
                        <p className="text-[11px] text-slate-400 font-medium truncate">{userEmail}</p>
                    </div>
                </div>
            </div>
        </div>
    )

    return (
        <>
            {/* Desktop Fixed / Sticky Sidebar */}
            <aside className="hidden lg:block w-64 xl:w-72 shrink-0 self-start sticky top-6 z-30 h-[calc(100vh-3rem)] max-h-[calc(100vh-3rem)] bg-white rounded-3xl border border-slate-200/80 shadow-2xs overflow-hidden">
                {sidebarContent}
            </aside>

            {/* Mobile Drawer Overlay */}
            {isMobileOpen && (
                <div className="fixed inset-0 z-50 lg:hidden">
                    <div
                        className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity"
                        onClick={() => setIsMobileOpen && setIsMobileOpen(false)}
                    />
                    <div className="fixed inset-y-0 left-0 w-72 max-w-[85vw] bg-white shadow-2xl z-50 flex flex-col overflow-y-auto">
                        {sidebarContent}
                    </div>
                </div>
            )}
        </>
    )
}

// ── Top Header Navigation Bar (Search + Bell + User Pill Dropdown) ──
interface DashboardTopNavProps {
    onOpenMobileSidebar?: () => void
    searchQuery?: string
    setSearchQuery?: (q: string) => void
    placeholder?: string
    showSearch?: boolean
    showNotifications?: boolean
}

export const DashboardTopNav: React.FC<DashboardTopNavProps> = ({
    onOpenMobileSidebar,
    searchQuery = "",
    setSearchQuery,
    placeholder = "Search cards, contacts, reviews, products...",
    showSearch = true,
    showNotifications = true
}) => {
    const { user, logout } = useAuth()
    const [isDropdownOpen, setIsDropdownOpen] = useState(false)
    const dropdownRef = useRef<HTMLDivElement | null>(null)

    const displayName =
        user?.displayName ||
        (user?.email ? user.email.split("@")[0].replace(/[._]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) : "Rajesh")

    const userEmail = user?.email || "rajeshk.techg@gmail.com"

    const userInitial = (
        user?.displayName?.trim()?.[0] ||
        user?.email?.trim()?.[0] ||
        displayName.trim()?.[0] ||
        "R"
    ).toUpperCase()

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
                setIsDropdownOpen(false)
            }
        }
        document.addEventListener("mousedown", handleClickOutside)
        return () => document.removeEventListener("mousedown", handleClickOutside)
    }, [])

    return (
        <header className={`w-full flex items-center ${showSearch ? "justify-between" : (onOpenMobileSidebar ? "justify-between" : "justify-end")} gap-3 sm:gap-4 ${showSearch ? "pb-4" : "pb-0.5 sm:pb-1"}`}>
            {/* Mobile Hamburger Menu button */}
            {onOpenMobileSidebar && (
                <button
                    type="button"
                    onClick={onOpenMobileSidebar}
                    className="lg:hidden p-2.5 rounded-2xl bg-white border border-slate-200/80 text-slate-700 hover:bg-slate-50 shadow-2xs cursor-pointer"
                    title="Open Menu"
                >
                    <Menu className="w-5 h-5" />
                </button>
            )}

            {/* Search Input Bar (matching screenshot) - only when showSearch is true */}
            {showSearch && (
                <div className="relative flex-1 max-w-2xl">
                    <Search className="w-4 h-4 text-slate-400 absolute left-4.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery && setSearchQuery(e.target.value)}
                        placeholder={placeholder}
                        className="w-full pl-11 pr-10 py-3 bg-white text-xs sm:text-sm font-semibold text-slate-800 placeholder:text-slate-400 placeholder:font-normal rounded-full border border-slate-200/80 shadow-2xs focus:outline-none focus:border-[#0052FF] transition-all"
                    />
                    {searchQuery && (
                        <button
                            type="button"
                            onClick={() => setSearchQuery && setSearchQuery("")}
                            className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 rounded-full cursor-pointer transition-colors"
                            title="Clear search"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    )}
                </div>
            )}

            {/* Right: Bell & Profile Dropdown */}
        </header>
    )
}

// ── Dashboard Footer Card (matching screenshot) ──
export const DashboardFooterCard: React.FC = () => {
    return null
}

/* Removed old DashboardFooterCard JSX */
const _UnusedDashboardFooterCard: React.FC = () => {
    return (
        <footer className="w-full bg-white rounded-3xl px-5 sm:px-8 lg:px-9 pt-5 sm:pt-8 lg:pt-8 pb-1.5 sm:pb-2 border border-slate-200/80 shadow-2xs mt-3 sm:mt-6">
            {/* Top rounded handle bar matching mobile screenshot - only on mobile */}
            <div className="w-24 sm:w-28 h-1 bg-slate-300/80 rounded-full mx-auto mb-5 sm:mb-6 md:hidden" />

            <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 md:gap-8 lg:gap-14 pb-4 sm:pb-5 border-b border-slate-100 text-left">
                {/* Brand Column */}
                <div className="space-y-2.5 max-w-sm">
                    <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 lg:w-8 lg:h-8 rounded-lg border-2 border-[#0052FF] flex items-center justify-center font-black text-[#0052FF] text-xs lg:text-sm">
                            SP
                        </div>
                        <span className="text-lg lg:text-2xl font-black text-[#0A2540] tracking-tight">ShopProfile</span>
                    </div>
                    <p className="text-xs lg:text-sm text-slate-500 leading-relaxed font-normal">
                        Next-generation digital business identities.
                        <br />
                        Fast, clean, responsive, and completely secure.
                    </p>
                </div>

                {/* Columns: 2-columns on mobile (Product & Legal), 3 on tablet and desktop */}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-6 md:gap-8 lg:gap-14 pt-1 md:pt-0">
                    {/* Product Column */}
                    <div className="space-y-2 lg:space-y-3">
                        <h4 className="text-xs lg:text-sm font-bold text-slate-900 tracking-wider">Product</h4>
                        <ul className="space-y-1.5 lg:space-y-2.5 text-xs lg:text-sm text-slate-500 font-medium">
                            <li><Link href="/#features" className="hover:text-[#0052FF] transition-colors">Features</Link></li>
                            <li><Link href="/#how-it-works" className="hover:text-[#0052FF] transition-colors">How It Works</Link></li>
                            <li><Link href="/#industries" className="hover:text-[#0052FF] transition-colors">Industries We Serve</Link></li>
                            <li><Link href="/pricing" className="hover:text-[#0052FF] transition-colors">Pricing</Link></li>
                            <li><Link href="/review-connect" className="hover:text-[#0052FF] transition-colors">Review Corner</Link></li>
                            <li><Link href="/faq" className="hover:text-[#0052FF] transition-colors">FAQ & Knowledge Base</Link></li>
                        </ul>
                    </div>

                    {/* Legal Column */}
                    <div className="space-y-2 lg:space-y-3">
                        <h4 className="text-xs lg:text-sm font-bold text-slate-900 tracking-wider">Legal</h4>
                        <ul className="space-y-1.5 lg:space-y-2.5 text-xs lg:text-sm text-slate-500 font-medium">
                            <li><Link href="/imprint" className="hover:text-[#0052FF] transition-colors">Imprint</Link></li>
                            <li><Link href="/privacy" className="hover:text-[#0052FF] transition-colors">Privacy Policy</Link></li>
                        </ul>
                    </div>

                    {/* Contact Column (below Product & Legal on mobile, 3rd column on tablet and desktop) */}
                    <div className="col-span-2 md:col-span-1 space-y-2 lg:space-y-3 pt-2 md:pt-0">
                        <h4 className="text-xs lg:text-sm font-bold text-slate-900 tracking-wider">Contact</h4>
                        <ul className="space-y-1.5 lg:space-y-2.5 text-xs lg:text-sm text-slate-500 font-medium">
                            <li><a href="mailto:info@yoursoft.com" className="hover:text-[#0052FF] transition-colors">info@yoursoft.com</a></li>
                            <li><a href="tel:+491773254020" className="hover:text-[#0052FF] transition-colors">+491773254020</a></li>
                            <li>
                                <Link href="/contact" className="hover:text-[#0052FF] transition-colors">
                                    Contact Form & Support
                                </Link>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>

            <div className="pt-1.5 sm:pt-2 pb-0.5 text-xs lg:text-sm text-slate-400 font-medium text-left">
                © 2026. All rights reserved.
            </div>
        </footer>
    )
}
