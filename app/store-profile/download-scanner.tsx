"use client"

import React, { useState, useEffect } from "react"
import { createPortal } from "react-dom"
import QRCode from "qrcode"
import {
    QrCode,
    Download,
    X,
    Smartphone,
    Loader2,
    Lock,
    Sparkles,
    Clock,
    AlertTriangle,
    Share2,
    Copy,
    Wallet
} from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { toast } from "sonner"
import { ShopProfile, ProductItem, getOrCreateGuestUserId, checkTrialStatus, TEXTS, useLocale } from "./types"

export interface DownloadScannerProps {
    isOpen?: boolean
    onClose?: () => void
    shopProfile: ShopProfile | null
    products: ProductItem[]
    userId?: string
    userEmail?: string
    onUpgradeClick?: () => void
}

export const DownloadScanner: React.FC<DownloadScannerProps> = ({
    isOpen = true,
    onClose,
    shopProfile,
    userId: propUserId,
    onUpgradeClick
}) => {
    const [mounted, setMounted] = useState<boolean>(false)
    const [qrDataUrl, setQrDataUrl] = useState<string>("")
    const [isGenerating, setIsGenerating] = useState<boolean>(true)
    const [showShareMenu, setShowShareMenu] = useState<boolean>(false)
    const [showGoogleWalletModal, setShowGoogleWalletModal] = useState<boolean>(false)

    const lang: "en" | "de" = "en"
    const t = TEXTS.en

    useEffect(() => {
        setMounted(true)
    }, [])

    // Check 14-day free trial status
    const trial = checkTrialStatus(shopProfile)

    // Resolve userId
    const activeUserId =
        propUserId ||
        shopProfile?.userId ||
        (typeof window !== "undefined" ? getOrCreateGuestUserId() : "kiosk_user")

    const businessName = shopProfile?.businessName || "My Store"

    // Public Customer-facing shop URL
    const [originUrl, setOriginUrl] = useState<string>("")
    useEffect(() => {
        if (typeof window !== "undefined") {
            setOriginUrl(window.location.origin)
        }
    }, [])

    const businessSlug = shopProfile?.businessName
        ? shopProfile.businessName.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")
        : ""
    const shopIdentifier = businessSlug || activeUserId

    const shopUrl = `${originUrl || "https://shopprofile.com"}/shop/${shopIdentifier}`

    // Generate High-Res QR Code Data URL
    useEffect(() => {
        let isMounted = true
        setIsGenerating(true)

        QRCode.toDataURL(
            shopUrl,
            {
                width: 600,
                margin: 2,
                color: {
                    dark: "#0A2540",
                    light: "#FFFFFF"
                },
                errorCorrectionLevel: "H"
            },
            (err, url) => {
                if (!isMounted) return
                if (err) {
                    console.error("QR Code generation error:", err)
                    toast.error("Failed to generate Scanner QR")
                } else {
                    setQrDataUrl(url)
                }
                setIsGenerating(false)
            }
        )

        return () => {
            isMounted = false
        }
    }, [shopUrl])

    // 1. Share via Social Apps
    const handleShareSocial = async () => {
        if (trial.isExpired) {
            toast.error("Free trial expired! Please upgrade your plan to activate and share your store.")
            if (onUpgradeClick) onUpgradeClick()
            return
        }

        if (typeof window !== "undefined") {
            if (navigator.share) {
                try {
                    await navigator.share({
                        title: businessName,
                        text: `Check out ${businessName} on ShopProfile:`,
                        url: shopUrl
                    })
                } catch {
                    // user cancelled share
                }
            } else {
                navigator.clipboard.writeText(shopUrl)
                toast.success("Profile link copied to clipboard! ✅")
            }
        }
    }

    // 2. Copy Profile Link
    const handleCopyProfileLink = () => {
        if (typeof window !== "undefined") {
            navigator.clipboard.writeText(shopUrl)
            toast.success("Store profile link copied to clipboard! ✅")
        }
    }

    // 3. Download Full Standee Image
    const handleDownloadImage = async () => {
        if (trial.isExpired) {
            toast.error("Free trial expired! Please upgrade your plan to download the store image.")
            if (onUpgradeClick) onUpgradeClick()
            return
        }

        if (!qrDataUrl) {
            toast.error("QR Code is not ready yet.")
            return
        }

        try {
            toast.info("Generating Store Standee Image...")
            const canvas = document.createElement("canvas")
            const width = 1080
            const height = 1680
            canvas.width = width
            canvas.height = height
            const ctx = canvas.getContext("2d")
            if (!ctx) return

            // White Background Fill
            ctx.fillStyle = "#FFFFFF"
            ctx.fillRect(0, 0, width, height)

            // Blue Corner Brackets (#0052FF)
            const bLen = 70
            const bRadius = 24
            const bThickness = 14
            const bPad = 60

            ctx.strokeStyle = "#0052FF"
            ctx.lineWidth = bThickness
            ctx.lineCap = "round"

            // Top-Left
            ctx.beginPath()
            ctx.moveTo(bPad + bLen, bPad)
            ctx.arcTo(bPad, bPad, bPad, bPad + bLen, bRadius)
            ctx.lineTo(bPad, bPad + bLen)
            ctx.stroke()

            // Top-Right
            ctx.beginPath()
            ctx.moveTo(width - bPad - bLen, bPad)
            ctx.arcTo(width - bPad, bPad, width - bPad, bPad + bLen, bRadius)
            ctx.lineTo(width - bPad, bPad + bLen)
            ctx.stroke()

            // Bottom-Left
            ctx.beginPath()
            ctx.moveTo(bPad + bLen, height - bPad)
            ctx.arcTo(bPad, height - bPad, bPad, height - bPad - bLen, bRadius)
            ctx.lineTo(bPad, height - bPad - bLen)
            ctx.stroke()

            // Bottom-Right
            ctx.beginPath()
            ctx.moveTo(width - bPad - bLen, height - bPad)
            ctx.arcTo(width - bPad, height - bPad, width - bPad, height - bPad - bLen, bRadius)
            ctx.lineTo(width - bPad, height - bPad - bLen)
            ctx.stroke()

            // Business Name (Header)
            ctx.fillStyle = "#0A2540"
            ctx.font = "bold 64px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
            ctx.textAlign = "center"
            ctx.fillText(businessName, width / 2, 280)

            // Subtitle / Location
            const locationText = shopProfile?.businessAddress
                ? `${shopProfile.businessAddress}${shopProfile.city ? `, ${shopProfile.city}` : ""}`
                : "Digital Store & Menu"
            ctx.fillStyle = "#64748B"
            ctx.font = "500 34px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
            ctx.fillText(locationText, width / 2, 350)

            // Load & Draw QR Code
            const qrImg = new Image()
            qrImg.crossOrigin = "anonymous"
            await new Promise<void>((resolve, reject) => {
                qrImg.onload = () => resolve()
                qrImg.onerror = reject
                qrImg.src = qrDataUrl
            })

            const qrSize = 560
            const qrX = (width - qrSize) / 2
            const qrY = 460

            // QR Light Blue Outline Box
            ctx.strokeStyle = "#93C5FD"
            ctx.lineWidth = 6
            if (typeof (ctx as any).strokeRoundRect === "function") {
                ;(ctx as any).strokeRoundRect(qrX - 20, qrY - 20, qrSize + 40, qrSize + 40, 36)
            } else {
                ctx.strokeRect(qrX - 20, qrY - 20, qrSize + 40, qrSize + 40)
            }

            ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize)

            // Bottom Call-to-action: "Scan to view menu"
            ctx.fillStyle = "#0052FF"
            ctx.font = "bold 44px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
            ctx.fillText("Scan with camera to view menu", width / 2, 1180)

            // Powered by ShopProfile
            ctx.fillStyle = "#64748B"
            ctx.font = "500 32px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
            ctx.fillText("Powered by ShopProfile", width / 2, 1250)

            // Convert to download link
            const dataUrl = canvas.toDataURL("image/png")
            const cleanName = businessName.toLowerCase().replace(/[^a-z0-9]/g, "-")
            const link = document.createElement("a")
            link.href = dataUrl
            link.download = `${cleanName}-store-standee.png`
            document.body.appendChild(link)
            link.click()
            document.body.removeChild(link)
            toast.success("Store standee image downloaded!")
        } catch (err) {
            console.error("Failed to generate store image:", err)
            toast.error("Failed to generate image download")
        }
    }

    // 4. Download Clean QR Code
    const handleDownload = () => {
        if (trial.isExpired) {
            toast.error("Free trial expired! Please upgrade your plan to download and activate the scanner.")
            if (onUpgradeClick) onUpgradeClick()
            return
        }

        if (!qrDataUrl) return
        const cleanName = businessName.toLowerCase().replace(/[^a-z0-9]/g, "-")
        const link = document.createElement("a")
        link.href = qrDataUrl
        link.download = `${cleanName}-scanner-qr.png`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        toast.success("QR code downloaded successfully!")
    }

    if (!isOpen) return null

    return (
        <div className="bg-white border border-slate-200/90 rounded-2xl sm:rounded-3xl p-4 sm:p-5 shadow-2xl w-full max-w-[340px] sm:max-w-sm text-center space-y-3.5 relative animate-in zoom-in-95 duration-150 mx-auto">
            {/* Header with Title & Close Button */}
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
                <div className="flex items-center gap-2 min-w-0 text-left">
                    <div className="w-8 h-8 rounded-xl bg-blue-50 text-[#0052FF] flex items-center justify-center shrink-0 border border-blue-100">
                        <QrCode className="w-4 h-4 text-[#0052FF]" />
                    </div>
                    <div className="min-w-0">
                        <h3 className="text-xs sm:text-sm font-black text-[#0A2540] truncate max-w-[190px] sm:max-w-[210px]">
                            {businessName}
                        </h3>
                        <p className="text-[10px] text-slate-400 font-bold leading-none">{t.qrCodeMenu}</p>
                    </div>
                </div>

                {onClose && (
                    <button
                        type="button"
                        onClick={onClose}
                        className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors flex items-center justify-center cursor-pointer shrink-0"
                        title={t.close}
                    >
                        <X className="w-4 h-4" />
                    </button>
                )}
            </div>

            {/* Trial Status Pill */}
            {trial.isExpired ? (
                <div className="flex items-center justify-between gap-1 px-2.5 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-bold">
                    <span className="flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                        <span>{t.trialExpired}</span>
                    </span>
                    <button
                        type="button"
                        onClick={onUpgradeClick}
                        className="underline hover:text-rose-900 cursor-pointer font-black"
                    >
                        {t.upgradeNow}
                    </button>
                </div>
            ) : trial.isTrial ? (
                <div className="flex items-center justify-between gap-1 px-2.5 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold">
                    <span className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <span>{t.trialDaysLeft.replace("{days}", String(trial.daysLeft))}</span>
                    </span>
                    <button
                        type="button"
                        onClick={onUpgradeClick}
                        className="text-[#0052FF] hover:underline cursor-pointer font-black"
                    >
                        {t.upgrade}
                    </button>
                </div>
            ) : (
                <div className="flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>{t.proPlanActive}</span>
                </div>
            )}

            {/* QR Scanner Display Box with Trial Expiry Guard */}
            <div className="relative bg-slate-50 border border-slate-200/80 p-3 sm:p-3.5 rounded-2xl shadow-inner inline-flex items-center justify-center mx-auto">
                {isGenerating ? (
                    <div className="w-44 h-44 sm:w-48 sm:h-48 flex flex-col items-center justify-center bg-white rounded-xl shadow-xs">
                        <Loader2 className="w-6 h-6 text-[#0052FF] animate-spin mb-2" />
                        <span className="text-[11px] font-bold text-slate-500">{t.generatingQr}</span>
                    </div>
                ) : qrDataUrl ? (
                    <div className="relative w-44 h-44 sm:w-48 sm:h-48 mx-auto">
                        <img
                            src={qrDataUrl}
                            alt={`Scanner for ${businessName}`}
                            className={`w-full h-full object-contain mx-auto rounded-xl bg-white p-2 shadow-xs transition-all ${
                                trial.isExpired ? "blur-xs opacity-30 grayscale" : ""
                            }`}
                        />

                        {/* Lock Overlay when Trial Expired */}
                        {trial.isExpired && (
                            <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/60 backdrop-blur-[2px] rounded-xl p-3 text-white text-center">
                                <div className="w-9 h-9 rounded-full bg-rose-500/90 text-white flex items-center justify-center mb-1.5 shadow-md">
                                    <Lock className="w-4 h-4" />
                                </div>
                                <span className="text-xs font-black tracking-tight leading-tight">{t.scannerInactive}</span>
                                <span className="text-[10px] text-slate-200 font-medium mt-0.5 leading-tight">
                                    {t.trialExpiredText}
                                </span>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="w-44 h-44 sm:w-48 sm:h-48 flex items-center justify-center bg-white rounded-xl text-xs text-slate-400">
                        {t.scannerUnavailable}
                    </div>
                )}
            </div>

            <p className="text-[11px] text-slate-500 font-medium flex items-center justify-center gap-1.5">
                <Smartphone className="w-3.5 h-3.5 text-[#0052FF] shrink-0" />
                <span>
                    {trial.isExpired
                        ? t.scannerDisabled
                        : t.scanWithPhone}
                </span>
            </p>

            {/* Action Buttons: Left = Download QR, Right = Share (with Menu Popup) */}
            <div className="pt-1">
                {trial.isExpired ? (
                    <button
                        type="button"
                        onClick={onUpgradeClick}
                        className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 active:scale-98 text-white text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-1.5 shadow-md shadow-blue-500/25 cursor-pointer animate-pulse"
                    >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>{t.upgradeReactivate}</span>
                    </button>
                ) : (
                    <div className="grid grid-cols-2 gap-2.5 relative">
                        {/* Left: Download QR Button */}
                        <button
                            type="button"
                            onClick={handleDownload}
                            disabled={!qrDataUrl || isGenerating}
                            className="py-2.5 px-3 rounded-xl bg-[#0052FF] hover:bg-blue-600 active:scale-95 disabled:opacity-50 text-white text-xs font-black transition-all flex items-center justify-center gap-1.5 shadow-sm shadow-blue-500/25 cursor-pointer select-none"
                        >
                            <Download className="w-3.5 h-3.5 shrink-0" />
                            <span>{t.downloadQr}</span>
                        </button>

                        {/* Right: Share Button with Popup Menu */}
                        <div className="relative">
                            <button
                                type="button"
                                onClick={() => setShowShareMenu(!showShareMenu)}
                                className={`w-full py-2.5 px-3 rounded-xl active:scale-95 border text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs select-none ${
                                    showShareMenu
                                        ? "bg-blue-50 border-[#0052FF] text-[#0052FF]"
                                        : "bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-200"
                                }`}
                            >
                                <Share2 className={`w-3.5 h-3.5 shrink-0 ${showShareMenu ? "text-[#0052FF]" : "text-slate-600"}`} />
                                <span>{t.share}</span>
                            </button>

                            {/* Share Options Popup Menu */}
                            <AnimatePresence>
                                {showShareMenu && (
                                    <>
                                        <div
                                            className="fixed inset-0 z-40 bg-black/10 sm:bg-transparent"
                                            onClick={() => setShowShareMenu(false)}
                                        />
                                        <motion.div
                                            initial={{ opacity: 0, scale: 0.95, y: 6 }}
                                            animate={{ opacity: 1, scale: 1, y: 0 }}
                                            exit={{ opacity: 0, scale: 0.95, y: 6 }}
                                            transition={{ duration: 0.12 }}
                                            className="absolute right-0 bottom-full mb-2 z-50 w-56 sm:w-60 bg-white border border-slate-200/90 rounded-2xl shadow-2xl py-1.5 text-xs font-semibold text-slate-700 divide-y divide-slate-100 overflow-hidden text-left"
                                        >
                                            {/* Section 1: Social & Copy */}
                                            <div className="py-1">
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setShowShareMenu(false)
                                                        handleShareSocial()
                                                    }}
                                                    className="w-full text-left flex items-center gap-2.5 px-3.5 py-2 hover:bg-blue-50/60 transition-colors text-slate-800 hover:text-[#0052FF] cursor-pointer"
                                                >
                                                    <Share2 className="w-4 h-4 text-[#0052FF] shrink-0" />
                                                    <span className="font-bold">{t.shareViaSocial}</span>
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setShowShareMenu(false)
                                                        handleCopyProfileLink()
                                                    }}
                                                    className="w-full text-left flex items-center gap-2.5 px-3.5 py-2 hover:bg-slate-50 transition-colors text-slate-800 cursor-pointer"
                                                >
                                                    <Copy className="w-4 h-4 text-slate-400 shrink-0" />
                                                    <span className="font-bold">{t.copyProfileLink}</span>
                                                </button>
                                            </div>

                                            {/* Section 2: Downloads & Wallet */}
                                            <div className="py-1">
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setShowShareMenu(false)
                                                        handleDownloadImage()
                                                    }}
                                                    className="w-full text-left flex items-center gap-2.5 px-3.5 py-2 hover:bg-slate-50 transition-colors text-slate-800 cursor-pointer"
                                                >
                                                    <Download className="w-4 h-4 text-[#0052FF] shrink-0" />
                                                    <span className="font-bold">{t.downloadImage}</span>
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setShowShareMenu(false)
                                                        handleDownload()
                                                    }}
                                                    className="w-full text-left flex items-center gap-2.5 px-3.5 py-2 hover:bg-slate-50 transition-colors text-slate-800 cursor-pointer"
                                                >
                                                    <QrCode className="w-4 h-4 text-slate-400 shrink-0" />
                                                    <span className="font-bold">{t.downloadQrCode}</span>
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setShowShareMenu(false)
                                                        setShowGoogleWalletModal(true)
                                                    }}
                                                    className="w-full text-left flex items-center gap-2.5 px-3.5 py-2 hover:bg-slate-50 transition-colors text-slate-800 cursor-pointer"
                                                >
                                                    <Wallet className="w-4 h-4 text-blue-600 shrink-0" />
                                                    <span className="font-bold">{t.googleWallet}</span>
                                                </button>
                                            </div>
                                        </motion.div>
                                    </>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>
                )}
            </div>

            {/* ── GOOGLE WALLET MODAL (PORTALED ABOVE ALL) ── */}
            {mounted &&
                createPortal(
                    <AnimatePresence>
                        {showGoogleWalletModal && (
                            <div className="fixed inset-0 z-[999999] flex items-center justify-center p-3.5 sm:p-4 overflow-y-auto">
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ duration: 0.15 }}
                                    onClick={() => setShowGoogleWalletModal(false)}
                                    className="fixed inset-0 bg-black/80 backdrop-blur-md z-0"
                                />

                                <motion.div
                                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.9, y: 20 }}
                                    className="relative w-full max-w-sm bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden p-5 my-auto flex flex-col items-center text-center space-y-4 z-10"
                                >
                                    {/* Close Button */}
                                    <button
                                        type="button"
                                        onClick={() => setShowGoogleWalletModal(false)}
                                        className="absolute top-4 right-4 p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer z-10"
                                        title={t.close}
                                    >
                                        <X className="w-5 h-5" />
                                    </button>

                                    {/* Header Bar with Colorful Google Accent */}
                                    <div className="w-full flex items-center justify-between pt-1 px-1">
                                        <div className="flex items-center gap-2">
                                            <div className="w-7 h-7 rounded-lg bg-black border border-slate-700 flex items-center justify-center">
                                                <Wallet className="w-4 h-4 text-blue-400" />
                                            </div>
                                            <span className="text-xs font-bold text-white tracking-wide">{t.googleWalletPass}</span>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <span className="w-2 h-2 rounded-full bg-blue-500 inline-block" />
                                            <span className="w-2 h-2 rounded-full bg-red-500 inline-block" />
                                            <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" />
                                            <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
                                        </div>
                                    </div>

                                    {/* Digital Pass Standee Card Container */}
                                    <div className="w-full bg-white border border-slate-200/90 rounded-[2rem] p-5 sm:p-6 shadow-xl relative select-none flex flex-col items-center text-center overflow-hidden">
                                        {/* 4 Corner Crop Brackets */}
                                        <div className="absolute top-3.5 left-3.5 w-6 h-6 border-t-[3px] border-l-[3px] border-[#0052FF] rounded-tl-lg pointer-events-none" />
                                        <div className="absolute top-3.5 right-3.5 w-6 h-6 border-t-[3px] border-r-[3px] border-[#0052FF] rounded-tr-lg pointer-events-none" />
                                        <div className="absolute bottom-3.5 left-3.5 w-6 h-6 border-b-[3px] border-l-[3px] border-[#0052FF] rounded-bl-lg pointer-events-none" />
                                        <div className="absolute bottom-3.5 right-3.5 w-6 h-6 border-b-[3px] border-r-[3px] border-[#0052FF] rounded-br-lg pointer-events-none" />

                                        {/* Company / Store Name */}
                                        <h3 className="text-[#0A2540] font-black text-lg sm:text-xl tracking-tight text-center mt-0.5">
                                            {businessName}
                                        </h3>

                                        {/* Subtitle */}
                                        <p className="text-slate-500 font-medium text-[11px] text-center mt-0.5 leading-snug max-w-xs px-2">
                                            {shopProfile?.businessAddress ? `${shopProfile.businessAddress}${shopProfile.city ? `, ${shopProfile.city}` : ""}` : t.digitalKioskMenu}
                                        </p>

                                        {/* QR Code Container with Light Blue Border */}
                                        <div className="my-3.5 bg-white border-2 border-[#93C5FD] rounded-[1.4rem] p-3 sm:p-4 shadow-xs inline-flex items-center justify-center">
                                            {qrDataUrl ? (
                                                <img src={qrDataUrl} alt={businessName} className="w-36 h-36 object-contain" />
                                            ) : (
                                                <div className="w-36 h-36 flex items-center justify-center text-xs text-slate-400">{t.generatingQr}</div>
                                            )}
                                        </div>

                                        {/* Footer Text */}
                                        <div className="space-y-0.5">
                                            <p className="text-[#0052FF] font-extrabold text-xs sm:text-sm tracking-tight">
                                                {t.scanToViewMenu}
                                            </p>
                                            <p className="text-[10px] font-medium text-slate-500">
                                                {t.poweredBy} <span className="font-extrabold text-[#0A2540]">ShopProfile</span>
                                            </p>
                                        </div>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="w-full pt-1 space-y-2">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                toast.success("Google Wallet Pass ready & saved!")
                                            }}
                                            className="w-full py-3 px-4 bg-black hover:bg-slate-800 text-white text-xs font-bold rounded-2xl border border-slate-700 shadow-xl flex items-center justify-center gap-2.5 transition-all cursor-pointer active:scale-95"
                                        >
                                            <Wallet className="w-4 h-4 text-blue-400" />
                                            <span>{t.addToGoogleWallet}</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setShowGoogleWalletModal(false)}
                                            className="w-full py-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors cursor-pointer"
                                        >
                                            {t.closePreview}
                                        </button>
                                    </div>
                                </motion.div>
                            </div>
                        )}
                    </AnimatePresence>,
                    document.body
                )}
        </div>
    )
}

export default DownloadScanner
