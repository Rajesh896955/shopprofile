"use client"

import React, { useEffect, useState } from "react"
import { createPortal } from "react-dom"
import { motion, AnimatePresence } from "framer-motion"
import { Camera, Image as ImageIcon, Folder } from "lucide-react"

export interface PhotoSourceModalProps {
    isOpen: boolean
    onClose: () => void
    title?: string
    browseSubtitle?: string
    lang?: "en" | "de"
    onSelectCamera: () => void
    onSelectGallery: () => void
    onSelectFiles: () => void
}

export const PhotoSourceModal: React.FC<PhotoSourceModalProps> = ({
    isOpen,
    onClose,
    title,
    browseSubtitle,
    lang = "en",
    onSelectCamera,
    onSelectGallery,
    onSelectFiles
}) => {
    const [mounted, setMounted] = useState(false)

    useEffect(() => {
        setMounted(true)
    }, [])

    if (!mounted) return null

    const defaultTitle = "Add photos"
    const displayTitle = title || defaultTitle

    return createPortal(
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[99999] flex items-end sm:items-center justify-center p-0 sm:p-4">
                    {/* Backdrop overlay */}
                    <motion.div
                        key="backdrop"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs z-0"
                    />

                    {/* Bottom sheet on mobile / centered card on desktop */}
                    <motion.div
                        key="sheet"
                        initial={{ y: "100%", opacity: 0.8 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: "100%", opacity: 0 }}
                        transition={{ type: "spring", damping: 28, stiffness: 320 }}
                        className="relative w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl z-10 p-5 sm:p-7 border border-slate-200/90 overflow-hidden"
                    >
                    {/* Top drag handle indicator */}
                    <div className="w-12 h-1 bg-slate-300/80 rounded-full mx-auto mb-4" />

                    {/* Header: Title on Left, Cancel on Right */}
                    <div className="flex items-center justify-between pb-3">
                        <h3 className="text-xl sm:text-2xl font-black text-[#0A2540]">
                            {displayTitle}
                        </h3>
                        <button
                            type="button"
                            onClick={onClose}
                            className="text-sm sm:text-base font-bold text-[#0052FF] hover:underline cursor-pointer"
                        >
                            Cancel
                        </button>
                    </div>

                    {/* Three Source Option Cards */}
                    <div className="space-y-3 pt-2">
                        {/* Option 1: Take a photo */}
                        <button
                            type="button"
                            onClick={() => {
                                onClose()
                                onSelectCamera()
                            }}
                            className="w-full p-4 rounded-2xl border border-slate-200 hover:border-[#0052FF] bg-white hover:bg-blue-50/20 flex items-center gap-4 cursor-pointer transition-all text-left group active:scale-[0.99]"
                        >
                            <div className="w-12 h-12 rounded-full bg-[#EEF4FF] text-[#0052FF] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                                <Camera className="w-5 h-5 text-[#0052FF]" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-[#0052FF] transition-colors">
                                    Take a photo
                                </p>
                                <p className="text-xs text-slate-500 font-medium mt-0.5">
                                    Use your camera
                                </p>
                            </div>
                        </button>

                        {/* Option 2: Choose from gallery */}
                        <button
                            type="button"
                            onClick={() => {
                                onClose()
                                onSelectGallery()
                            }}
                            className="w-full p-4 rounded-2xl border-2 border-[#0052FF] bg-blue-50/25 hover:bg-blue-50/45 flex items-center gap-4 cursor-pointer transition-all text-left group active:scale-[0.99] shadow-2xs"
                        >
                            <div className="w-12 h-12 rounded-full bg-[#EEF4FF] text-[#0052FF] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                                <ImageIcon className="w-5 h-5 text-[#0052FF]" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-[#0052FF] transition-colors">
                                    Choose from gallery
                                </p>
                                <p className="text-xs text-slate-500 font-medium mt-0.5">
                                    Pick photos from your phone
                                </p>
                            </div>
                        </button>

                        {/* Option 3: Browse files */}
                        <button
                            type="button"
                            onClick={() => {
                                onClose()
                                onSelectFiles()
                            }}
                            className="w-full p-4 rounded-2xl border border-slate-200 hover:border-[#0052FF] bg-white hover:bg-blue-50/20 flex items-center gap-4 cursor-pointer transition-all text-left group active:scale-[0.99]"
                        >
                            <div className="w-12 h-12 rounded-full bg-[#EEF4FF] text-[#0052FF] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                                <Folder className="w-5 h-5 text-[#0052FF]" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-[#0052FF] transition-colors">
                                    Browse files
                                </p>
                                <p className="text-xs text-slate-500 font-medium mt-0.5 truncate">
                                    {browseSubtitle || "PNG, JPG, WEBP • Max. 5 MB"}
                                </p>
                            </div>
                        </button>
                    </div>
                </motion.div>
            </div>
            )}
        </AnimatePresence>,
        document.body
    )
}
