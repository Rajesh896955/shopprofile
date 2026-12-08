"use client"

import React from "react"
import {
    Clock,
    Plus,
    Trash2,
    Edit3,
    Loader2,
    ArrowRight,
    ChevronDown
} from "lucide-react"
import { OpeningHourItem, TIME_OPTIONS, TEXTS } from "./types"

export interface OpeningHoursTabProps {
    lang: "en" | "de"
    t: (typeof TEXTS)["en"]
    openingHours: OpeningHourItem[]
    handleToggleStatus: (id: string) => void
    handleChangeTime: (id: string, field: "from" | "to", value: string) => void
    handleDeleteOpeningHour: (id: string) => void
    handleAddOpeningHourSlot: () => void
    handleApplySameHoursAllDays: () => void
    isSavingProfile: boolean
    onOpeningHoursSubmit: (e: React.FormEvent) => Promise<void>
}

export const OpeningHoursTab: React.FC<OpeningHoursTabProps> = ({
    lang,
    t,
    openingHours,
    handleToggleStatus,
    handleChangeTime,
    handleDeleteOpeningHour,
    handleAddOpeningHourSlot,
    handleApplySameHoursAllDays,
    isSavingProfile,
    onOpeningHoursSubmit
}) => {
    return (
        <form onSubmit={onOpeningHoursSubmit} className="space-y-3">
            {/* ── MOBILE COMPACT OPENING HOURS TABLE (< md, PRESERVED 100%) ── */}
            <div className="md:hidden bg-white border border-slate-200/90 rounded-3xl px-2.5 sm:px-6 py-3.5 sm:py-6 shadow-2xs space-y-3">
                {/* Header: Title + Same hours all days button */}
                <div className="flex items-center justify-between pb-0.5 px-0.5">
                    <h3 className="text-sm sm:text-lg font-black text-slate-900">
                        Opening Hours
                    </h3>
                    <button
                        type="button"
                        onClick={handleApplySameHoursAllDays}
                        className="text-[10px] sm:text-xs font-bold text-[#0052FF] bg-[#EEF4FF] hover:bg-blue-100 px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full transition-colors cursor-pointer"
                    >
                        <span>Same hours all days</span>
                    </button>
                </div>

                {/* Table matching mobile columns: DAY | STATUS | OPEN HOURS */}
                <div className="w-full overflow-hidden">
                    <table className="w-full text-left border-collapse table-auto">
                        <thead>
                            <tr className="border-b border-slate-100 text-[9px] sm:text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                                <th className="py-2 px-1 sm:px-2.5 w-[23%] sm:w-[25%]">DAY</th>
                                <th className="py-2 px-1 sm:px-2.5 w-[27%] sm:w-[30%]">STATUS</th>
                                <th className="py-2 px-1 sm:px-2.5 w-[44%] sm:w-[39%]">OPEN HOURS</th>
                                <th className="py-2 px-0.5 sm:px-1 text-right w-[6%]"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100/80">
                            {openingHours.map((slot) => {
                                const isOpen = slot.status === "open"
                                                const dayDisplay = slot.day

                                return (
                                    <tr key={slot.id} className="hover:bg-slate-50/60 transition-colors">
                                        {/* Day Name */}
                                        <td className="py-2 sm:py-2.5 px-1 sm:px-2.5 text-[11px] sm:text-sm font-bold text-slate-800 whitespace-nowrap">
                                            {dayDisplay}
                                        </td>

                                        {/* Status Badge Toggle */}
                                        <td className="py-2 sm:py-2.5 px-0.5 sm:px-2">
                                            <button
                                                type="button"
                                                onClick={() => handleToggleStatus(slot.id)}
                                                className={`inline-flex items-center justify-between gap-1 px-1.5 sm:px-3 py-1 sm:py-1.5 rounded-full text-[10px] sm:text-xs font-bold transition-all cursor-pointer w-full max-w-[76px] sm:max-w-[96px] ${isOpen
                                                    ? "bg-[#D1FADF] text-[#027A48] border border-[#A6F4C5] hover:bg-[#bcf2ce]"
                                                    : "bg-[#FEE4E2] text-[#D92D20] border border-[#FECDCA] hover:bg-[#fad0cd]"
                                                    }`}
                                            >
                                                <span className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full shrink-0 ${isOpen ? "bg-[#12B76A]" : "bg-[#F04438]"}`} />
                                                <span className="truncate text-[10px] sm:text-xs">{isOpen ? "Open" : "Closed"}</span>
                                                <ChevronDown className="w-2.5 h-2.5 sm:w-3 sm:h-3 opacity-70 shrink-0" />
                                            </button>
                                        </td>

                                        {/* Open Hours Pill */}
                                        <td className="py-2 sm:py-2.5 px-0.5 sm:px-2">
                                            {isOpen ? (
                                                <div className="inline-flex items-center justify-between bg-white border border-slate-200/90 rounded-full px-1.5 sm:px-2.5 py-1 sm:py-1.5 text-[10px] sm:text-xs font-bold text-slate-800 shadow-2xs w-full max-w-[114px] sm:max-w-[140px]">
                                                    <select
                                                        value={slot.from}
                                                        onChange={(e) => handleChangeTime(slot.id, "from", e.target.value)}
                                                        className="bg-transparent border-none text-[10px] sm:text-xs font-bold text-slate-800 outline-none cursor-pointer appearance-none text-center p-0"
                                                    >
                                                        {TIME_OPTIONS.map((time) => (
                                                            <option key={time} value={time}>{time}</option>
                                                        ))}
                                                    </select>
                                                    <span className="text-slate-400 font-semibold px-0.5 text-[10px] sm:text-xs">–</span>
                                                    <select
                                                        value={slot.to}
                                                        onChange={(e) => handleChangeTime(slot.id, "to", e.target.value)}
                                                        className="bg-transparent border-none text-[10px] sm:text-xs font-bold text-slate-800 outline-none cursor-pointer appearance-none text-center p-0"
                                                    >
                                                        {TIME_OPTIONS.map((time) => (
                                                            <option key={time} value={time}>{time}</option>
                                                        ))}
                                                    </select>
                                                    <ChevronDown className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-slate-400 shrink-0 ml-0.5" />
                                                </div>
                                            ) : (
                                                <div className="inline-flex items-center justify-center bg-[#F2F4F7] rounded-full px-1.5 sm:px-3 py-1 sm:py-1.5 text-[10px] sm:text-xs font-semibold text-[#667085] w-full max-w-[114px] sm:max-w-[140px] whitespace-nowrap">
                                                    Closed all day
                                                </div>
                                            )}
                                        </td>

                                        {/* Actions (3-dots menu) */}
                                        <td className="py-2 sm:py-2.5 px-0.5 sm:px-1 text-right">
                                            <button
                                                type="button"
                                                onClick={() => handleToggleStatus(slot.id)}
                                                className="p-0.5 sm:p-1 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                                                title="Toggle status"
                                            >
                                                <span className="font-bold text-xs sm:text-sm tracking-tighter">⋮</span>
                                            </button>
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Centered helper text on mobile */}
            <p className="md:hidden text-xs text-slate-400 font-medium text-center py-1">
                Tap a status or time to change it
            </p>

            {/* ── TABLET & DESKTOP 5-COLUMN TABLE (MATCHING IMAGE 2 EXACTLY) ── */}
            <div className="hidden md:block bg-white border border-slate-200/90 rounded-3xl p-6 lg:p-8 shadow-2xs space-y-5">
                <div className="w-full overflow-hidden">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-slate-100 text-xs font-bold text-slate-400 uppercase tracking-wider">
                                <th className="pb-3.5 px-3 w-[26%]">DAY</th>
                                <th className="pb-3.5 px-3 w-[22%]">STATUS</th>
                                <th className="pb-3.5 px-3 w-[22%]">FROM</th>
                                <th className="pb-3.5 px-3 w-[22%]">TO</th>
                                <th className="pb-3.5 px-3 text-right w-[8%]">ACTIONS</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {openingHours.map((slot) => {
                                const isOpen = slot.status === "open"
                                                const dayDisplay = slot.day

                                return (
                                    <tr key={slot.id} className="hover:bg-slate-50/70 transition-colors">
                                        {/* Day Name */}
                                        <td className="py-3.5 px-3 text-sm font-bold text-slate-900">
                                            {dayDisplay}
                                        </td>

                                        {/* Status Pill Toggle */}
                                        <td className="py-3.5 px-3">
                                            <button
                                                type="button"
                                                onClick={() => handleToggleStatus(slot.id)}
                                                className={`inline-flex items-center justify-between gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${isOpen
                                                    ? "bg-[#D1FADF] text-[#027A48] border border-[#A6F4C5] hover:bg-[#bcf2ce]"
                                                    : "bg-[#FEE4E2] text-[#D92D20] border border-[#FECDCA] hover:bg-[#fad0cd]"
                                                    }`}
                                            >
                                                <span className={`w-2 h-2 rounded-full shrink-0 ${isOpen ? "bg-[#12B76A]" : "bg-[#F04438]"}`} />
                                                <span>{isOpen ? "Open" : "Closed"}</span>
                                                <ChevronDown className="w-3 h-3 opacity-70 shrink-0" />
                                            </button>
                                        </td>

                                        {/* FROM Dropdown */}
                                        <td className="py-3.5 px-3">
                                            <div className="relative inline-block w-28">
                                                <select
                                                    value={slot.from}
                                                    onChange={(e) => handleChangeTime(slot.id, "from", e.target.value)}
                                                    disabled={!isOpen}
                                                    className="w-full appearance-none bg-white border border-slate-200/90 rounded-xl px-3 py-1.5 pr-7 text-xs font-bold text-slate-800 outline-none focus:border-[#0052FF] cursor-pointer shadow-2xs disabled:bg-slate-50 disabled:text-slate-400"
                                                >
                                                    {TIME_OPTIONS.map((time) => (
                                                        <option key={time} value={time}>{time}</option>
                                                    ))}
                                                </select>
                                                <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                            </div>
                                        </td>

                                        {/* TO Dropdown */}
                                        <td className="py-3.5 px-3">
                                            <div className="relative inline-block w-28">
                                                <select
                                                    value={slot.to}
                                                    onChange={(e) => handleChangeTime(slot.id, "to", e.target.value)}
                                                    disabled={!isOpen}
                                                    className="w-full appearance-none bg-white border border-slate-200/90 rounded-xl px-3 py-1.5 pr-7 text-xs font-bold text-slate-800 outline-none focus:border-[#0052FF] cursor-pointer shadow-2xs disabled:bg-slate-50 disabled:text-slate-400"
                                                >
                                                    {TIME_OPTIONS.map((time) => (
                                                        <option key={time} value={time}>{time}</option>
                                                    ))}
                                                </select>
                                                <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                            </div>
                                        </td>

                                        {/* Actions: Edit & Trash */}
                                        <td className="py-3.5 px-3 text-right">
                                            <div className="inline-flex items-center gap-2 justify-end">
                                                <button
                                                    type="button"
                                                    onClick={() => handleToggleStatus(slot.id)}
                                                    className="p-1.5 text-slate-400 hover:text-[#0052FF] hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                                                    title="Edit"
                                                >
                                                    <Edit3 className="w-4 h-4" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleDeleteOpeningHour(slot.id)}
                                                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                                                    title="Delete"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>

                {/* + Add Opening Hours Button */}
                <div className="pt-2">
                    <button
                        type="button"
                        onClick={handleAddOpeningHourSlot}
                        className="inline-flex items-center gap-1.5 px-4 py-2 border border-dashed border-blue-400 hover:border-[#0052FF] text-[#0052FF] bg-blue-50/20 hover:bg-blue-50/60 rounded-xl text-xs font-bold transition-all cursor-pointer"
                    >
                        <Plus className="w-3.5 h-3.5" />
                        <span>+ Add Opening Hours</span>
                    </button>
                </div>
            </div>

            {/* Save & Continue Blue Pill Button */}
            <div className="flex justify-end pt-1">
                <button
                    type="submit"
                    disabled={isSavingProfile}
                    className="w-full md:w-auto px-8 py-3.5 sm:py-4 rounded-full bg-[#2563EB] hover:bg-blue-600 active:bg-blue-700 text-white font-bold text-sm sm:text-base shadow-md shadow-blue-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99] disabled:opacity-50"
                >
                    {isSavingProfile ? (
                        <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>{t.saving}</span>
                        </>
                    ) : (
                        <>
                            <span>Save & Continue</span>
                            <ArrowRight className="w-4 h-4" />
                        </>
                    )}
                </button>
            </div>
        </form>
    )
}

export default OpeningHoursTab
