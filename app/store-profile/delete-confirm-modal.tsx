"use client"

import React, { useEffect, useState } from "react"
import { createPortal } from "react-dom"
import { motion, AnimatePresence } from "framer-motion"
import { Trash2, AlertTriangle, X, Loader2 } from "lucide-react"

export interface DeleteConfirmModalProps {
    isOpen: boolean
    title?: string
    itemName?: string
    description?: string
    confirmText?: string
    cancelText?: string
    isLoading?: boolean
    lang?: "en" | "de"
    onConfirm: () => void | Promise<void>
    onCancel: () => void
}

export const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({
    isOpen,
    title,
    itemName,
    description,
    confirmText,
    cancelText,
    isLoading = false,
    lang = "en",
    onConfirm,
    onCancel
}) => {
    const [mounted, setMounted] = useState(false)

    useEffect(() => {
        setMounted(true)
    }, [])

    if (!mounted) return null

    const defaultTitle = title || "Delete product?"
    const defaultConfirmText = confirmText || "Yes, Delete"
    const defaultCancelText = cancelText || "No, Cancel"

    return createPortal(
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100000] flex items-center justify-center p-3 sm:p-4">
                    {/* Backdrop */}
                    <motion.div
                        key="backdrop"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        onClick={!isLoading ? onCancel : undefined}
                        className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-0"
                    />

                    {/* Modal Card */}
                    <motion.div
                        key="modal"
                        initial={{ opacity: 0, scale: 0.95, y: 8 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 8 }}
                        transition={{ type: "spring", damping: 26, stiffness: 320 }}
                        className="relative z-10 w-[84%] max-w-[280px] sm:max-w-md bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 shadow-2xl border border-slate-200/90 text-center space-y-3 sm:space-y-5 overflow-hidden"
                    >
                        {/* Top Close (X) button */}
                        {!isLoading && (
                            <button
                                type="button"
                                onClick={onCancel}
                                className="absolute top-2.5 right-2.5 sm:top-4 sm:right-4 p-1 sm:p-1.5 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                                title="Close"
                            >
                                <X className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                            </button>
                        )}

                        {/* Red Warning Trash Icon Badge */}
                        <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-[#FFF0F2] border border-rose-100/90 flex items-center justify-center mx-auto text-[#E11D48] shadow-2xs">
                            <Trash2 className="w-5 h-5 sm:w-8 sm:h-8 text-[#E11D48] stroke-[2.2]" />
                        </div>

                        {/* Title and Description */}
                        <div className="space-y-1 sm:space-y-1.5">
                            <h3 className="text-base sm:text-2xl font-black text-[#0A2540] tracking-tight">
                                {defaultTitle}
                            </h3>
                            <p className="text-[11px] sm:text-sm text-slate-500 font-medium leading-relaxed px-1 sm:px-2">
                                {description || (
                                    itemName
                                        ? `Are you sure you want to delete "${itemName}"?`
                                        : "Are you sure you want to delete this product?"
                                )}
                            </p>
                        </div>

                        {/* Yes / No Action Buttons */}
                        <div className="flex items-center gap-2 sm:gap-3 pt-1 sm:pt-2">
                            {/* No / Cancel Button */}
                            <button
                                type="button"
                                disabled={isLoading}
                                onClick={onCancel}
                                className="flex-1 py-2 sm:py-2.5 px-3 sm:px-5 rounded-full border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-bold text-[11px] sm:text-sm transition-all cursor-pointer active:scale-95 disabled:opacity-50 whitespace-nowrap shadow-2xs"
                            >
                                {defaultCancelText}
                            </button>

                            {/* Yes / Delete Button */}
                            <button
                                type="button"
                                disabled={isLoading}
                                onClick={onConfirm}
                                className="flex-1 py-2 sm:py-2.5 px-3 sm:px-5 rounded-full bg-[#E11D48] hover:bg-rose-700 active:bg-rose-800 text-white font-bold text-[11px] sm:text-sm shadow-md shadow-rose-600/25 transition-all cursor-pointer active:scale-95 disabled:opacity-50 flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap"
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 animate-spin text-white" />
                                        <span>Deleting...</span>
                                    </>
                                ) : (
                                    <span>{defaultConfirmText}</span>
                                )}
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>,
        document.body
    )
}
