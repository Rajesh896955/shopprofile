"use client"

import React, { useState, useEffect } from "react"
import {
    HelpCircle,
    Mail,
    Phone,
    Send,
    CheckCircle2,
    Clock,
    Sparkles,
    AlertCircle,
    User,
    Store,
    MessageSquare,
    ArrowLeft,
    Loader2,
    Globe
} from "lucide-react"
import { useAuth } from "@/hooks/use-auth"
import { toast } from "sonner"

export type Language = "en" | "de"

export interface NeedHelpViewProps {
    lang?: Language
    businessName?: string
    businessEmail?: string
    businessPhone?: string
    onBack?: () => void
    onNavigateToStore?: () => void
}

const CATEGORY_ITEMS = [
    { id: "store-setup" },
    { id: "products-catalog" },
    { id: "billing-plan" },
    { id: "qr-smart-links" },
    { id: "technical-bug" },
    { id: "general" },
]

const englishTexts = {
    badge: "Direct Merchant Support",
    title: "Need Help With Your Store?",
    subtitle: "Have questions about store setup, products, custom branding, or billing? Fill out the form below and our dedicated support team will get in touch with you.",
    responseTime: "Typical Response Time",
    within24Hours: "Within 24 Hours",
    ticketTitle: "Submit Your Support Ticket",
    ticketSubtitle: "Please share details about the issue or question you have. We are ready to help!",
    categoryLabel: "What do you need help with?",
    nameLabel: "Your Name",
    namePlaceholder: "e.g. Rajesh Kumar",
    emailLabel: "Your Email",
    emailPlaceholder: "e.g. name@example.com",
    phoneLabel: "Phone / WhatsApp Number",
    phonePlaceholder: "e.g. +91 98765 43210",
    storeNameLabel: "Store / Business Name",
    storeNamePlaceholder: "e.g. Organic Food Corner",
    subjectLabel: "Subject",
    subjectPlaceholder: "Brief summary of your question or issue",
    messageLabel: "Detailed Message",
    messagePlaceholder: "Please provide as much detail as possible (what were you doing, what happened, any error messages, etc.)...",
    characters: "characters",
    sentDirectlyTo: "Your message will be sent directly to",
    sendMessage: "Send Message",
    sendingEmail: "Sending Email...",
    successTitle: "Help Request Sent Successfully!",
    successMessage: "Thank you, {name}. Your message has been sent to our merchant support team at {email}.",
    categorySummary: "Category:",
    subjectSummary: "Subject:",
    replyEmailSummary: "Reply Email:",
    phoneSummary: "Phone:",
    successNotice: "We will review your inquiry and get back to you within 24 hours.",
    submitAnother: "Submit Another Request",
    backToStore: "Back to My Store",
    errorEnterName: "Please enter your name.",
    errorEnterEmail: "Please enter a valid email address.",
    errorEnterMessage: "Please describe what you need help with.",
    successToast: "Help request sent successfully! We'll reply shortly.",
    categories: {
        "store-setup": "Store Setup & Profile",
        "products-catalog": "Products & Catalog",
        "billing-plan": "Plan & Billing",
        "qr-smart-links": "QR Code & Smart Link",
        "technical-bug": "Technical Issue / Bug",
        "general": "General Inquiry"
    } as Record<string, string>
}

const TEXTS = {
    en: englishTexts,
    de: englishTexts
}

export const NeedHelpView: React.FC<NeedHelpViewProps> = ({
    lang = "en",
    businessName = "",
    businessEmail = "",
    businessPhone = "",
    onBack,
    onNavigateToStore
}) => {
    const { user } = useAuth()
    const [language, setLanguage] = useState<Language>("en")

    useEffect(() => {
        setLanguage("en")
    }, [lang])

    const t = TEXTS.en

    const initialName =
        user?.displayName ||
        (user?.email ? user.email.split("@")[0].replace(/[._]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) : "")

    const initialEmail = user?.email || businessEmail || ""

    const [name, setName] = useState(initialName)
    const [email, setEmail] = useState(initialEmail)
    const [phone, setPhone] = useState(businessPhone || "")
    const [storeName, setStoreName] = useState(businessName || "")
    const [categoryKey, setCategoryKey] = useState("store-setup")
    const [subject, setSubject] = useState("")
    const [message, setMessage] = useState("")

    const [isSubmitting, setIsSubmitting] = useState(false)
    const [isSubmitted, setIsSubmitted] = useState(false)
    const [errorMessage, setErrorMessage] = useState("")

    useEffect(() => {
        if (!name && initialName) setName(initialName)
        if (!email && initialEmail) setEmail(initialEmail)
        if (!storeName && businessName) setStoreName(businessName)
        if (!phone && businessPhone) setPhone(businessPhone)
    }, [initialName, initialEmail, businessName, businessPhone])

    const currentCategoryLabel = t.categories[categoryKey] || t.categories["general"]

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setErrorMessage("")

        if (!name.trim()) {
            setErrorMessage(t.errorEnterName)
            toast.error(t.errorEnterName)
            return
        }

        if (!email.trim() || !email.includes("@")) {
            setErrorMessage(t.errorEnterEmail)
            toast.error(t.errorEnterEmail)
            return
        }

        if (!message.trim()) {
            setErrorMessage(t.errorEnterMessage)
            toast.error(t.errorEnterMessage)
            return
        }

        const finalSubject = subject.trim() || `${currentCategoryLabel} - ${storeName || name}`

        setIsSubmitting(true)

        try {
            const res = await fetch("/api/need-help", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name: name.trim(),
                    email: email.trim(),
                    phone: phone.trim(),
                    storeName: storeName.trim(),
                    category: currentCategoryLabel,
                    subject: finalSubject,
                    message: message.trim(),
                    userId: user?.uid || ""
                })
            })

            const data = await res.json()

            if (!res.ok || !data.success) {
                throw new Error(data.error || "Failed to submit help request.")
            }

            setIsSubmitted(true)
            toast.success(t.successToast)
        } catch (err: any) {
            console.error("Error submitting need help form:", err)
            const msg = err.message || "Failed to send message. Please try again."
            setErrorMessage(msg)
            toast.error(msg)
        } finally {
            setIsSubmitting(false)
        }
    }

    const handleReset = () => {
        setIsSubmitted(false)
        setSubject("")
        setMessage("")
        setErrorMessage("")
    }

    return (
        <div className="w-full space-y-6 pb-12 animate-in fade-in duration-200">
            {/* ── TOP HERO BANNER ── */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B1536] via-[#0A2540] to-[#0052FF] p-5 sm:p-8 lg:p-10 text-white shadow-xl">
                {/* Background ambient decorative shapes */}
                <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/20 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
                <div className="absolute bottom-0 left-1/3 w-60 h-60 bg-indigo-500/15 rounded-full blur-2xl pointer-events-none" />

                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="space-y-3 max-w-2xl text-left">
                        {/* Top row with Badge + Language Switcher */}
                        <div className="flex flex-wrap items-center gap-2.5">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-200 text-xs font-bold tracking-wide">
                                <Sparkles className="w-3.5 h-3.5 text-blue-300" />
                                <span>{t.badge}</span>
                            </div>


                        </div>

                        <h1 className="text-[17px] min-[360px]:text-lg min-[410px]:text-xl sm:text-2xl md:text-3xl lg:text-4xl font-black tracking-tight text-white whitespace-nowrap">
                            {t.title}
                        </h1>

                        <p className="text-sm sm:text-base text-blue-100/90 leading-relaxed font-normal">
                            {t.subtitle}
                        </p>
                    </div>

                    {/* Quick Response Badge + Back Button */}
                    <div className="shrink-0 flex md:flex-col items-center md:items-end justify-between gap-3 pt-2 md:pt-0">
                        <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl px-3.5 py-2 sm:px-4 sm:py-2.5 text-left">
                            <div className="flex items-center gap-2 text-xs text-blue-200 font-semibold">
                                <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-400 shrink-0" />
                                <p className="text-xs sm:text-sm font-bold text-white">
                                    {t.within24Hours}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* ── MAIN FORM OR SUCCESS STATE ── */}
            {isSubmitted ? (
                <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200/80 shadow-2xs text-center max-w-2xl mx-auto space-y-6 animate-in zoom-in-95 duration-200">
                    <div className="w-20 h-20 rounded-full bg-emerald-50 border-4 border-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
                        <CheckCircle2 className="w-10 h-10" />
                    </div>

                    <div className="space-y-2">
                        <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                            {t.successTitle}
                        </h2>

                    </div>

                    {/* Summary box */}
                    <div className="bg-slate-50 rounded-2xl p-4 text-left border border-slate-100 space-y-2 text-xs">
                        <div className="flex justify-between py-1 border-b border-slate-200/60">
                            <span className="text-slate-500 font-medium">{t.categorySummary}</span>
                            <span className="text-slate-900 font-bold">{currentCategoryLabel}</span>
                        </div>
                        {subject && (
                            <div className="flex justify-between py-1 border-b border-slate-200/60">
                                <span className="text-slate-500 font-medium">{t.subjectSummary}</span>
                                <span className="text-slate-900 font-bold truncate max-w-[280px]">{subject}</span>
                            </div>
                        )}
                        <div className="flex justify-between py-1 border-b border-slate-200/60">
                            <span className="text-slate-500 font-medium">{t.replyEmailSummary}</span>
                            <span className="text-slate-900 font-bold">{email}</span>
                        </div>
                        {phone && (
                            <div className="flex justify-between py-1">
                                <span className="text-slate-500 font-medium">{t.phoneSummary}</span>
                                <span className="text-slate-900 font-bold">{phone}</span>
                            </div>
                        )}
                    </div>

                    <p className="text-xs text-slate-500 font-medium">
                        {t.successNotice}
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                        <button
                            type="button"
                            onClick={handleReset}
                            className="w-full sm:w-auto px-6 py-3 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs sm:text-sm transition-all cursor-pointer"
                        >
                            {t.submitAnother}
                        </button>

                        {onNavigateToStore && (
                            <button
                                type="button"
                                onClick={onNavigateToStore}
                                className="w-full sm:w-auto px-6 py-3 rounded-full bg-[#0052FF] hover:bg-blue-600 active:bg-blue-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-blue-500/20 transition-all cursor-pointer"
                            >
                                {t.backToStore}
                            </button>
                        )}
                    </div>
                </div>
            ) : (
                <div className="bg-white rounded-3xl p-4 sm:p-8 lg:p-10 border border-slate-200/80 shadow-2xs">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Section Header */}
                        <div className="text-left border-b border-slate-100 pb-4">
                            <h2 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
                                <MessageSquare className="w-5 h-5 text-[#0052FF]" />
                                <span>{t.ticketTitle}</span>
                            </h2>
                            <p className="text-xs sm:text-sm text-slate-500 mt-1">
                                {t.ticketSubtitle}
                            </p>
                        </div>

                        {/* Error Alert */}
                        {errorMessage && (
                            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-3">
                                <AlertCircle className="w-4 h-4 shrink-0" />
                                <span>{errorMessage}</span>
                            </div>
                        )}

                        {/* Category Selector */}
                        <div className="space-y-2 text-left">
                            <label className="text-xs sm:text-sm font-bold text-slate-800">
                                {t.categoryLabel} <span className="text-rose-500">*</span>
                            </label>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-2.5">
                                {CATEGORY_ITEMS.map((item) => {
                                    const isSelected = categoryKey === item.id
                                    const localizedLabel = t.categories[item.id] || item.id
                                    return (
                                        <button
                                            key={item.id}
                                            type="button"
                                            onClick={() => setCategoryKey(item.id)}
                                            className={`p-2.5 sm:p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-2 sm:gap-2.5 min-h-[52px] sm:min-h-[56px] ${isSelected
                                                    ? "bg-blue-50/70 border-[#0052FF] text-[#0052FF] shadow-xs ring-1 ring-[#0052FF]"
                                                    : "bg-white border-slate-200/80 text-slate-700 hover:bg-slate-50 hover:border-slate-300"
                                                }`}
                                        >

                                            <span className="text-[11px] sm:text-xs font-bold leading-tight sm:leading-snug whitespace-normal break-words">
                                                {localizedLabel}
                                            </span>
                                        </button>
                                    )
                                })}
                            </div>
                        </div>

                        {/* Inputs Grid: Name, Email, Phone, Store Name */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
                            {/* Contact Name */}
                            <div className="space-y-1.5">
                                <label className="text-xs sm:text-sm font-bold text-slate-800 flex items-center gap-1.5">
                                    <User className="w-3.5 h-3.5 text-slate-400" />
                                    <span>{t.nameLabel} <span className="text-rose-500">*</span></span>
                                </label>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder={t.namePlaceholder}
                                    required
                                    className="w-full px-4 py-3 rounded-2xl border border-slate-200/90 bg-white text-xs sm:text-sm font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#0052FF] focus:ring-2 focus:ring-blue-500/10 transition-all shadow-2xs"
                                />
                            </div>

                            {/* Contact Email */}
                            <div className="space-y-1.5">
                                <label className="text-xs sm:text-sm font-bold text-slate-800 flex items-center gap-1.5">
                                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                                    <span>{t.emailLabel} <span className="text-rose-500">*</span></span>
                                </label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder={t.emailPlaceholder}
                                    required
                                    className="w-full px-4 py-3 rounded-2xl border border-slate-200/90 bg-white text-xs sm:text-sm font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#0052FF] focus:ring-2 focus:ring-blue-500/10 transition-all shadow-2xs"
                                />
                            </div>

                            {/* Phone / WhatsApp */}
                            <div className="space-y-1.5">
                                <label className="text-xs sm:text-sm font-bold text-slate-800 flex items-center gap-1.5">
                                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                                    <span>{t.phoneLabel}</span>
                                </label>
                                <input
                                    type="tel"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    placeholder={t.phonePlaceholder}
                                    className="w-full px-4 py-3 rounded-2xl border border-slate-200/90 bg-white text-xs sm:text-sm font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#0052FF] focus:ring-2 focus:ring-blue-500/10 transition-all shadow-2xs"
                                />
                            </div>

                            {/* Store Name */}
                            <div className="space-y-1.5">
                                <label className="text-xs sm:text-sm font-bold text-slate-800 flex items-center gap-1.5">
                                    <Store className="w-3.5 h-3.5 text-slate-400" />
                                    <span>{t.storeNameLabel}</span>
                                </label>
                                <input
                                    type="text"
                                    value={storeName}
                                    onChange={(e) => setStoreName(e.target.value)}
                                    placeholder={t.storeNamePlaceholder}
                                    className="w-full px-4 py-3 rounded-2xl border border-slate-200/90 bg-white text-xs sm:text-sm font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#0052FF] focus:ring-2 focus:ring-blue-500/10 transition-all shadow-2xs"
                                />
                            </div>
                        </div>

                        {/* Subject */}
                        <div className="space-y-1.5 text-left">
                            <label className="text-xs sm:text-sm font-bold text-slate-800">
                                {t.subjectLabel} <span className="text-rose-500"></span>
                            </label>
                            <input
                                type="text"
                                value={subject}
                                onChange={(e) => setSubject(e.target.value)}
                                placeholder={t.subjectPlaceholder}
                                className="w-full px-4 py-3 rounded-2xl border border-slate-200/90 bg-white text-xs sm:text-sm font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#0052FF] focus:ring-2 focus:ring-blue-500/10 transition-all shadow-2xs"
                            />
                        </div>

                        {/* Detailed Message */}
                        <div className="space-y-1.5 text-left">
                            <label className="text-xs sm:text-sm font-bold text-slate-800 flex items-center justify-between">
                                <span>{t.messageLabel} <span className="text-rose-500"></span></span>
                                <span className="text-[11px] text-slate-400 font-normal">
                                    {message.length} {t.characters}
                                </span>
                            </label>
                            <textarea
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                rows={5}
                                placeholder={t.messagePlaceholder}
                                className="w-full px-4 py-3 rounded-2xl border border-slate-200/90 bg-white text-xs sm:text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#0052FF] focus:ring-2 focus:ring-blue-500/10 transition-all shadow-2xs resize-y"
                            />
                        </div>

                        {/* Submit Button */}
                        <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">


                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className={`w-full sm:w-auto px-8 py-3.5 rounded-full font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 shadow-md cursor-pointer ${isSubmitting
                                        ? "bg-blue-400 text-white cursor-not-allowed opacity-80"
                                        : "bg-gradient-to-r from-[#0052FF] to-[#3B82F6] hover:from-blue-600 hover:to-blue-700 active:scale-98 text-white shadow-blue-500/25"
                                    }`}
                            >
                                {isSubmitting ? (
                                    <>
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        <span>{t.sendingEmail}</span>
                                    </>
                                ) : (
                                    <>
                                        <Send className="w-4 h-4" />
                                        <span>{t.sendMessage}</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    )
}

export default NeedHelpView
