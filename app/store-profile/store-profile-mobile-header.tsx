"use client"

import React from "react"
import Link from "next/link"
import Image from "next/image"
import { Menu, Bell, ChevronDown, CreditCard, Store, Link2, LogOut, Sliders, HelpCircle } from "lucide-react"
import { StoreProfileTab } from "./types"

export interface StoreProfileMobileHeaderProps {
    setIsMobileSidebarOpen: (open: boolean) => void
    mobileUserDropdownRef: React.RefObject<HTMLDivElement | null>
    isMobileUserDropdownOpen: boolean
    setIsMobileUserDropdownOpen: React.Dispatch<React.SetStateAction<boolean>>
    userInitials: string
    displayName: string
    userEmail?: string | null
    changeViewMode: (mode: "builder" | "my-store" | "products" | "catalog-table" | "settings" | "need-help") => void
    setActiveTab: (tab: StoreProfileTab) => void
    logout: () => Promise<void> | void
    showNotifications?: boolean
}

export const StoreProfileMobileHeader: React.FC<StoreProfileMobileHeaderProps> = ({
    setIsMobileSidebarOpen,
    mobileUserDropdownRef,
    isMobileUserDropdownOpen,
    setIsMobileUserDropdownOpen,
    userInitials,
    displayName,
    userEmail,
    changeViewMode,
    setActiveTab,
    logout,
    showNotifications = true
}) => {
    return (
        <div className="lg:hidden sticky top-0 z-40 bg-[#EEF4FB] px-3 pt-3 pb-1">
            <div className="bg-white rounded-3xl px-4 py-2.5 border border-slate-200/80 shadow-2xs flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={() => setIsMobileSidebarOpen(true)}
                        className="p-1 text-slate-700 hover:text-slate-900 cursor-pointer"
                        aria-label="Open Menu"
                    >
                        <Menu className="w-5 h-5" />
                    </button>
                    <div className="flex items-center gap-2">
                        <div className="relative h-6 w-6 overflow-hidden rounded-md shadow-xs shrink-0">
                            <Image
                                src="/favicon.ico"
                                alt="ShopProfile"
                                fill
                                sizes="24px"
                                className="object-cover"
                            />
                        </div>
                        <span className="text-base font-black text-slate-950 tracking-tight">
                            Shop<span className="text-indigo-600">Profile</span>
                        </span>
                    </div>
                </div>

                <div className="flex items-center gap-2.5">
                    {showNotifications && (
                        <button
                            type="button"
                            className="w-8 h-8 rounded-full bg-slate-50 border border-slate-200/80 flex items-center justify-center text-slate-600 hover:text-slate-900 shadow-2xs cursor-pointer"
                            aria-label="Notifications"
                        >
                            <Bell className="w-4 h-4" />
                        </button>
                    )}

                    <div className="relative" ref={mobileUserDropdownRef}>
                        {/* Mobile Avatar Button (< md) - Clickable initials button */}
                        <button
                            type="button"
                            onClick={() => setIsMobileUserDropdownOpen((prev) => !prev)}
                            className="md:hidden w-8 h-8 rounded-full bg-[#0052FF] text-white font-black text-xs flex items-center justify-center shadow-xs cursor-pointer active:scale-95 transition-transform"
                            aria-label="User profile menu"
                        >
                            {userInitials}
                        </button>

                        {/* Tablet User Pill (md to < lg) */}
                        <button
                            type="button"
                            onClick={() => setIsMobileUserDropdownOpen((prev) => !prev)}
                            className="hidden md:flex items-center gap-2 bg-slate-50/80 hover:bg-slate-100/80 border border-slate-200/80 rounded-full pl-1.5 pr-3 py-1 shadow-2xs transition-all cursor-pointer active:scale-98"
                        >
                            <div className="w-7 h-7 rounded-full bg-[#0052FF] text-white font-black text-[11px] flex items-center justify-center shrink-0 shadow-xs">
                                {userInitials}
                            </div>
                            <div className="text-left leading-tight">
                                <p className="text-xs font-bold text-slate-800 truncate max-w-[130px]">
                                    {displayName}
                                </p>
                                <p className="text-[10px] text-slate-400 font-medium truncate max-w-[130px]">
                                    {userEmail || "user@example.com"}
                                </p>
                            </div>
                            <ChevronDown className={`w-3.5 h-3.5 text-slate-400 shrink-0 ml-0.5 transition-transform ${isMobileUserDropdownOpen ? "rotate-180" : ""}`} />
                        </button>

                        {/* User Dropdown Menu */}
                        {isMobileUserDropdownOpen && (
                            <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                                {/* Mobile User Header (Avatar + Name + Email) */}
                                <div className="md:hidden px-4 py-2.5 border-b border-slate-100 flex items-center gap-2.5 mb-1">
                                    <div className="w-8 h-8 rounded-full bg-[#0052FF] text-white font-black text-xs flex items-center justify-center shrink-0 shadow-xs">
                                        {userInitials}
                                    </div>
                                    <div className="text-left min-w-0">
                                        <p className="text-xs font-bold text-slate-800 truncate">
                                            {displayName}
                                        </p>
                                        <p className="text-[10px] text-slate-400 font-medium truncate">
                                            {userEmail || "user@example.com"}
                                        </p>
                                    </div>
                                </div>

                                <Link
                                    href="/my-cards"
                                    className="flex items-center gap-3 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors"
                                    onClick={() => setIsMobileUserDropdownOpen(false)}
                                >
                                    <CreditCard className="w-4 h-4 text-slate-400 shrink-0" />
                                    <span>My digital Identity Profile</span>
                                </Link>

                                <button
                                    type="button"
                                    onClick={() => {
                                        changeViewMode("builder")
                                        setActiveTab("business-info")
                                        setIsMobileUserDropdownOpen(false)
                                    }}
                                    className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-bold text-[#0052FF] bg-blue-50/60 hover:bg-blue-50 transition-colors text-left cursor-pointer"
                                >
                                    <Store className="w-4 h-4 text-[#0052FF] shrink-0" />
                                    <span>My Store</span>
                                </button>

                                <Link
                                    href="/my-cards"
                                    className="flex items-center gap-3 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors"
                                    onClick={() => setIsMobileUserDropdownOpen(false)}
                                >
                                    <Link2 className="w-4 h-4 text-slate-400 shrink-0" />
                                    <span>My Smart link</span>
                                </Link>

                                <button
                                    type="button"
                                    onClick={() => {
                                        changeViewMode("settings")
                                        setIsMobileUserDropdownOpen(false)
                                    }}
                                    className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors text-left cursor-pointer"
                                >
                                    <Sliders className="w-4 h-4 text-slate-400 shrink-0" />
                                    <span>Settings</span>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => {
                                        changeViewMode("need-help")
                                        setIsMobileUserDropdownOpen(false)
                                    }}
                                    className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors text-left cursor-pointer"
                                >
                                    <HelpCircle className="w-4 h-4 text-slate-400 shrink-0" />
                                    <span>Help Feedback</span>
                                </button>

                                <div className="h-px bg-slate-100 my-1" />

                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsMobileUserDropdownOpen(false)
                                        logout()
                                    }}
                                    className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-bold text-rose-600 hover:bg-rose-50 transition-colors text-left cursor-pointer"
                                >
                                    <LogOut className="w-4 h-4 text-rose-500 shrink-0" />
                                    <span>Logout</span>
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
