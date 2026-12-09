"use client"

import React from "react"
import {
    ArrowLeft,
    ShoppingCart,
    ShoppingBag,
    Plus,
    Minus,
    Trash2,
    ChevronRight
} from "lucide-react"
import { toast } from "sonner"
import { ShopData } from "./shop-data"

interface ShopCartViewProps {
    data: ShopData
}

export function ShopCartView({ data }: ShopCartViewProps) {
    const {
        lang,
        t,
        setShowCartModal,
        cartProducts,
        cartQuantities,
        totalCartCount,
        cartTotalPrice,
        clearCart,
        addToCart,
        decrementCart,
        removeFromCart,
        businessPhone,
        businessName
    } = data

    return (
        <div className="min-h-screen bg-[#F8FAFC] text-slate-900 pb-28 animate-in fade-in duration-150 flex flex-col justify-between">
            {/* Sticky Top Header: [ ← ]   Cart (Count)   [ Clear All ] */}
            <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md px-4 py-3.5 sm:py-4 border-b border-slate-200/80 flex items-center justify-between gap-3 max-w-6xl mx-auto w-full shadow-2xs">
                <button
                    type="button"
                    onClick={() => setShowCartModal(false)}
                    className="w-10 h-10 rounded-full hover:bg-slate-100 active:bg-slate-200 flex items-center justify-center text-slate-900 transition-colors cursor-pointer shrink-0 -ml-1.5"
                    title="Back"
                >
                    <ArrowLeft className="w-6 h-6 text-slate-900" />
                </button>

                <div className="text-center flex-1 min-w-0">
                    <h1 className="text-lg sm:text-xl font-black text-[#0A2540] truncate tracking-tight">
                        {t.cartTitle}
                    </h1>
                    <p className="text-[11px] sm:text-xs text-slate-500 font-bold">
                        {t.itemsInCart(totalCartCount)}
                    </p>
                </div>

                <div className="w-10 shrink-0" />
            </div>

            {/* Main Content Area */}
            <div className="max-w-6xl mx-auto w-full px-4 pt-4 flex-1 space-y-4">
                {cartProducts.length === 0 ? (
                    /* Empty Cart State */
                    <div className="text-center py-16 px-4 bg-white rounded-3xl border border-dashed border-slate-200 shadow-2xs space-y-4 my-6">
                        <div className="w-16 h-16 rounded-3xl bg-blue-50 text-[#0052FF] flex items-center justify-center mx-auto shadow-sm">
                            <ShoppingCart className="w-8 h-8 text-[#0052FF]" />
                        </div>
                        <div className="space-y-1.5">
                            <h2 className="text-base sm:text-lg font-black text-[#0A2540]">
                                {t.emptyCart}
                            </h2>
                            <p className="text-xs sm:text-sm text-slate-500 max-w-xs mx-auto leading-relaxed font-medium">
                                {t.emptyCartDesc}
                            </p>
                        </div>
                        <div className="pt-2">
                            <button
                                type="button"
                                onClick={() => setShowCartModal(false)}
                                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#0052FF] hover:bg-blue-600 text-white font-black text-xs sm:text-sm transition-all shadow-md shadow-blue-500/20 active:scale-95 cursor-pointer"
                            >
                                <span>{t.continueShopping}</span>
                                <ChevronRight className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                ) : (
                    /* Cart Items & Order Summary */
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
                        {/* Left: Products List Card */}
                        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/90 shadow-2xs divide-y divide-slate-100 overflow-hidden p-3 sm:p-5">
                            {cartProducts.map((product) => {
                                const coverImg = product.images && product.images.length > 0 ? product.images[0] : ""
                                const subtitleText = product.quantity || product.description || ""
                                const qty = cartQuantities[product.id] || 1

                                return (
                                    <div
                                        key={product.id}
                                        className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                                    >
                                        {/* Image */}
                                        <div className="w-24 h-24 sm:w-36 sm:h-36 rounded-2xl bg-slate-50 border border-slate-200/80 overflow-hidden shrink-0 flex items-center justify-center p-1.5">
                                            {coverImg ? (
                                                <img
                                                    src={coverImg}
                                                    alt={product.name}
                                                    className="w-full h-full object-contain"
                                                />
                                            ) : (
                                                <ShoppingBag className="w-6 h-6 text-slate-300 stroke-1" />
                                            )}
                                        </div>

                                        {/* Details */}
                                        <div className="flex-1 min-w-0 pr-1">
                                            <h3 className="text-sm sm:text-base font-bold text-slate-900 truncate">
                                                {product.name}
                                            </h3>
                                            {subtitleText && (
                                                <p className="text-xs text-slate-400 font-medium truncate mt-0.5">
                                                    {subtitleText}
                                                </p>
                                            )}
                                            <div className="flex items-center gap-2 mt-1">
                                                <p className="text-sm sm:text-base font-extrabold text-[#0052FF]">
                                                    {product.price.startsWith("€") || product.price.startsWith("$") ? product.price : `€ ${product.price}`}
                                                </p>
                                                {qty > 1 && (
                                                    <span className="text-xs font-semibold text-slate-400">
                                                        (× {qty})
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        {/* Zepto Stepper [- qty +] & Delete */}
                                        <div className="flex items-center gap-2 shrink-0">
                                            <div className="flex items-center bg-[#0052FF] text-white rounded-xl shadow-xs overflow-hidden h-8 sm:h-9 border border-blue-400">
                                                <button
                                                    type="button"
                                                    onClick={() => decrementCart(product.id)}
                                                    className="w-7 sm:w-8 h-full flex items-center justify-center hover:bg-blue-700 active:bg-blue-800 text-white transition-colors cursor-pointer select-none"
                                                    title="Decrease"
                                                >
                                                    <Minus className="w-3.5 h-3.5 stroke-[2.5]" />
                                                </button>
                                                <span className="px-1.5 text-xs sm:text-sm font-black select-none min-w-[20px] text-center text-white">
                                                    {qty}
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() => addToCart(product.id)}
                                                    className="w-7 sm:w-8 h-full flex items-center justify-center hover:bg-blue-700 active:bg-blue-800 text-white transition-colors cursor-pointer select-none"
                                                    title="Increase"
                                                >
                                                    <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                                                </button>
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() => removeFromCart(product.id)}
                                                className="p-2 rounded-xl hover:bg-rose-50 text-slate-400 hover:text-rose-500 transition-colors cursor-pointer"
                                                title="Remove"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>

                        {/* Right: Order Receipt Summary */}
                        <div className="lg:col-span-5 lg:sticky lg:top-24 bg-white rounded-3xl border border-slate-200/90 shadow-2xs p-4 sm:p-5 space-y-3">
                            <h4 className="text-xs font-black text-slate-400 uppercase tracking-wider">
                                Order Summary
                            </h4>
                            <div className="space-y-2 text-xs sm:text-sm">
                                <div className="flex items-center justify-between text-slate-600">
                                    <span>Total items</span>
                                    <span className="font-bold text-slate-900">{totalCartCount}</span>
                                </div>

                                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-sm sm:text-base font-black text-[#0A2540]">
                                    <span>{t.totalAmount}</span>
                                    <span className="text-base sm:text-xl text-[#0052FF] font-black">
                                        {cartTotalPrice}
                                    </span>
                                </div>
                            </div>

                            {/* Desktop Actions (inline inside Order Summary card) */}
                            <div className="hidden lg:flex flex-col gap-2.5 pt-3 border-t border-slate-100">
                                {businessPhone ? (
                                    <a
                                        href={`https://wa.me/${businessPhone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                                            `Hello ${businessName}, I would like to order the following items:\n\n` +
                                            cartProducts.map((p) => `- ${cartQuantities[p.id]}x ${p.name} (${p.price})`).join("\n") +
                                            `\n\nTotal: ${cartTotalPrice}`
                                        )}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="w-full py-3.5 px-5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-black transition-all shadow-md shadow-emerald-600/20 active:scale-[0.99] text-center cursor-pointer flex items-center justify-center gap-2"
                                    >
                                        <span>Order via WhatsApp</span>
                                        <ChevronRight className="w-4 h-4" />
                                    </a>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            toast.success("Cart saved!")
                                            setShowCartModal(false)
                                        }}
                                        className="w-full py-3.5 px-5 rounded-2xl bg-[#0052FF] hover:bg-blue-600 text-white text-sm font-black transition-all shadow-md shadow-blue-500/20 active:scale-[0.99] text-center cursor-pointer"
                                    >
                                        Proceed with Order
                                    </button>
                                )}
                                <button
                                    type="button"
                                    onClick={() => setShowCartModal(false)}
                                    className="w-full py-3 px-4 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-bold transition-all active:scale-[0.99] cursor-pointer"
                                >
                                    {t.continueShopping}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Sticky Bottom Actions Bar (mobile/tablet only) */}
            {cartProducts.length > 0 && (
                <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200/90 py-3 px-4 shadow-lg">
                    <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
                        <button
                            type="button"
                            onClick={() => setShowCartModal(false)}
                            className="py-3 px-4 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs sm:text-sm font-bold transition-all active:scale-95 cursor-pointer"
                        >
                            {t.continueShopping}
                        </button>

                        {businessPhone ? (
                            <a
                                href={`https://wa.me/${businessPhone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                                    `Hello ${businessName}, I would like to order the following items:\n\n` +
                                    cartProducts.map((p) => `- ${cartQuantities[p.id]}x ${p.name} (${p.price})`).join("\n") +
                                    `\n\nTotal: ${cartTotalPrice}`
                                )}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex-1 py-3 px-5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-black transition-all shadow-md shadow-emerald-600/20 active:scale-95 text-center cursor-pointer flex items-center justify-center gap-2"
                            >
                                <span>Order via WhatsApp</span>
                                <ChevronRight className="w-4 h-4" />
                            </a>
                        ) : (
                            <button
                                type="button"
                                onClick={() => {
                                    toast.success("Cart saved!")
                                    setShowCartModal(false)
                                }}
                                className="flex-1 py-3 px-5 rounded-2xl bg-[#0052FF] hover:bg-blue-600 text-white text-xs sm:text-sm font-black transition-all shadow-md shadow-blue-500/20 active:scale-95 text-center cursor-pointer"
                            >
                                Proceed with Order
                            </button>
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}
