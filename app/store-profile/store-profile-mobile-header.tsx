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

            </div>
        </div>
    )
}
