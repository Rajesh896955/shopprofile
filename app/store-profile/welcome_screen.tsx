"use client"

import React from "react"
import { TEXTS, StoreProfileTab } from "./types"

export interface WelcomeScreenProps {
    t: (typeof TEXTS)["en"]
    onStart?: () => void
    buttonText?: string
    activeTab?: StoreProfileTab
    lang?: "en" | "de"
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
    activeTab = "business-info",
    lang = "en",
    onStart,
    buttonText
}) => {
    const getStepSubtitle = () => {
        switch (activeTab) {
            case "business-info":
                return "Step 1 of 4 · Add Business Information"
            case "opening-hours":
                return "Step 2 of 4 · Add your opening hours"
            case "store-images":
                return "Step 3 of 4 · Upload Store Image"
            case "product-details":
                return "Step 4 of 4 · Add Product Details"
            default:
                return "Step 1 of 4 · Add Business Information"
        }
    }

    return (
        <div className="w-full">
            {/* ── MOBILE BANNER (PRESERVED 100% FOR MOBILE < md) ── */}
            <div className="md:hidden bg-gradient-to-r from-[#1956DB] via-[#1E62F5] to-[#2563EB] text-white rounded-2xl px-4.5 py-3 shadow-md relative overflow-hidden">
                <h1 className="text-base font-black text-white tracking-tight">
                    Create Store Profile
                </h1>
                <p className="text-xs text-blue-100/90 font-medium mt-0.5">
                    {getStepSubtitle()}
                </p>
            </div>

            {/* ── TABLET & DESKTOP BANNER (MATCHING SCREENSHOTS) ── */}
            <div className="hidden md:flex items-center justify-between bg-gradient-to-r from-[#114CD4] via-[#155DF0] to-[#1E66FF] text-white rounded-3xl p-6 md:p-8 xl:p-9 shadow-md relative overflow-hidden">
                {/* Background decorative glows */}
                <div className="absolute top-0 right-1/4 w-80 h-80 bg-blue-400/20 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute bottom-0 left-1/3 w-64 h-64 bg-indigo-500/15 rounded-full blur-2xl pointer-events-none" />

                <div className="relative z-10 max-w-xl">
                    <span className="bg-white/20 text-white rounded-full px-3.5 py-1 text-xs font-semibold inline-block mb-3 backdrop-blur-xs">
                        Interactive Digital profile
                    </span>
                    <h1 className="text-2xl md:text-3xl xl:text-4xl font-black text-white tracking-tight leading-tight mb-2">
                        Create Store Profile
                    </h1>
                    <p className="text-blue-100/90 text-xs sm:text-sm leading-relaxed mb-5 font-normal">
                        Set up your shop profile with business address, phone, email, and opening hours. Then organize categories, upload products and showcase your digital menu.
                    </p>
                    <button
                        type="button"
                        onClick={onStart}
                        className="bg-white hover:bg-slate-50 text-slate-900 font-bold px-4 py-2 rounded-full text-xs shadow-sm transition-all cursor-pointer active:scale-95"
                    >
                        {buttonText || "Create Your Profile"}
                    </button>
                </div>

                {/* Right: Floating 3D QR Code Card */}
                <div className="relative z-10 hidden md:flex items-center justify-center shrink-0 pr-4">
                    <div className="w-40 h-48 bg-gradient-to-b from-[#2E7BFB] to-[#1762EB] rounded-2xl p-3.5 shadow-2xl border border-white/20 rotate-3 flex flex-col items-center justify-between transform hover:rotate-0 transition-transform duration-300">
                        {/* White QR Code Square */}
                        <div className="w-28 h-28 bg-white rounded-xl p-2 shadow-inner flex items-center justify-center">
                            <svg viewBox="0 0 100 100" className="w-full h-full text-slate-900" fill="currentColor">
                                <rect x="10" y="10" width="30" height="30" rx="3" fill="#0A2540" />
                                <rect x="16" y="16" width="18" height="18" rx="2" fill="white" />
                                <rect x="21" y="21" width="8" height="8" rx="1" fill="#0A2540" />
                                <rect x="60" y="10" width="30" height="30" rx="3" fill="#0A2540" />
                                <rect x="66" y="16" width="18" height="18" rx="2" fill="white" />
                                <rect x="71" y="21" width="8" height="8" rx="1" fill="#0A2540" />
                                <rect x="10" y="60" width="30" height="30" rx="3" fill="#0A2540" />
                                <rect x="16" y="66" width="18" height="18" rx="2" fill="white" />
                                <rect x="21" y="71" width="8" height="8" rx="1" fill="#0A2540" />
                                <rect x="46" y="14" width="8" height="8" rx="1" fill="#0A2540" />
                                <rect x="46" y="30" width="8" height="8" rx="1" fill="#0A2540" />
                                <rect x="14" y="46" width="8" height="8" rx="1" fill="#0A2540" />
                                <rect x="30" y="46" width="8" height="8" rx="1" fill="#0A2540" />
                                <rect x="46" y="46" width="8" height="8" rx="1" fill="#0A2540" />
                                <rect x="60" y="46" width="8" height="8" rx="1" fill="#0A2540" />
                                <rect x="76" y="46" width="8" height="8" rx="1" fill="#0A2540" />
                                <rect x="46" y="62" width="8" height="8" rx="1" fill="#0A2540" />
                                <rect x="62" y="62" width="14" height="8" rx="1" fill="#0A2540" />
                                <rect x="46" y="78" width="14" height="8" rx="1" fill="#0A2540" />
                                <rect x="70" y="78" width="14" height="8" rx="1" fill="#0A2540" />
                            </svg>
                        </div>
                        {/* Two horizontal accent lines */}
                        <div className="w-full space-y-1.5 px-2">
                            <div className="h-1.5 bg-blue-100/50 rounded-full w-4/5 mx-auto" />
                            <div className="h-1.5 bg-blue-100/30 rounded-full w-3/5 mx-auto" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
