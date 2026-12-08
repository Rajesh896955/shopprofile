"use client"

import React, { useEffect, useRef, useState, useCallback } from "react"
import { createPortal } from "react-dom"
import { motion, AnimatePresence } from "framer-motion"
import { Camera, X, RotateCcw, Check, RefreshCw, AlertCircle, Loader2 } from "lucide-react"

export interface CameraCaptureModalProps {
    isOpen: boolean
    onClose: () => void
    onCapture: (file: File) => void
    lang?: "en" | "de"
    title?: string
    onFallbackToFile?: () => void
}

export const CameraCaptureModal: React.FC<CameraCaptureModalProps> = ({
    isOpen,
    onClose,
    onCapture,
    lang = "en",
    title,
    onFallbackToFile
}) => {
    const [mounted, setMounted] = useState(false)
    const [stream, setStream] = useState<MediaStream | null>(null)
    const [facingMode, setFacingMode] = useState<"environment" | "user">("environment")
    const [capturedImage, setCapturedImage] = useState<string | null>(null)
    const [capturedBlob, setCapturedBlob] = useState<Blob | null>(null)
    const [cameraError, setCameraError] = useState<string | null>(null)
    const [isLoading, setIsLoading] = useState<boolean>(true)

    const videoRef = useRef<HTMLVideoElement | null>(null)
    const canvasRef = useRef<HTMLCanvasElement | null>(null)
    const streamRef = useRef<MediaStream | null>(null)

    useEffect(() => {
        setMounted(true)
    }, [])

    const stopStream = useCallback(() => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach((track) => {
                track.stop()
            })
            streamRef.current = null
        }
        setStream(null)
    }, [])

    const startCamera = useCallback(async (facing: "environment" | "user") => {
        setIsLoading(true)
        setCameraError(null)
        setCapturedImage(null)
        setCapturedBlob(null)

        // Stop any running stream first
        if (streamRef.current) {
            streamRef.current.getTracks().forEach((track) => track.stop())
            streamRef.current = null
        }

        if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
            setCameraError(
                "Camera is not supported on this browser or device."
            )
            setIsLoading(false)
            return
        }

        try {
            // First attempt with desired facing mode
            const constraints: MediaStreamConstraints = {
                video: {
                    facingMode: { ideal: facing },
                    width: { ideal: 1920 },
                    height: { ideal: 1080 }
                },
                audio: false
            }
            const newStream = await navigator.mediaDevices.getUserMedia(constraints)
            streamRef.current = newStream
            setStream(newStream)

            if (videoRef.current) {
                videoRef.current.srcObject = newStream
                await videoRef.current.play().catch(() => { })
            }
            setIsLoading(false)
        } catch (err: any) {
            console.warn("Primary camera constraint failed, trying basic video:", err)
            try {
                // Fallback attempt: basic video device (webcam on desktop/laptop)
                const basicStream = await navigator.mediaDevices.getUserMedia({
                    video: true,
                    audio: false
                })
                streamRef.current = basicStream
                setStream(basicStream)

                if (videoRef.current) {
                    videoRef.current.srcObject = basicStream
                    await videoRef.current.play().catch(() => { })
                }
                setIsLoading(false)
            } catch (fallbackErr: any) {
                console.error("Camera access failed completely:", fallbackErr)
                setIsLoading(false)
                if (fallbackErr.name === "NotAllowedError" || fallbackErr.name === "PermissionDeniedError") {
                    setCameraError(
                        "Camera access was denied. Please allow camera permissions in your browser."
                    )
                } else if (fallbackErr.name === "NotFoundError" || fallbackErr.name === "DevicesNotFoundError") {
                    setCameraError(
                        "No camera device found on this system."
                    )
                } else {
                    setCameraError(
                        "Unable to start camera. Please check your camera permissions."
                    )
                }
            }
        }
    }, [lang])

    // Start camera whenever modal opens, cleanup on close
    useEffect(() => {
        if (isOpen) {
            startCamera(facingMode)
        } else {
            stopStream()
            setCapturedImage(null)
            setCapturedBlob(null)
            setCameraError(null)
        }

        return () => {
            stopStream()
        }
    }, [isOpen, startCamera, stopStream, facingMode])

    const handleFlipCamera = () => {
        const nextFacing = facingMode === "environment" ? "user" : "environment"
        setFacingMode(nextFacing)
        startCamera(nextFacing)
    }

    const handleTakePhoto = () => {
        if (!videoRef.current) return
        const video = videoRef.current
        const canvas = canvasRef.current || document.createElement("canvas")
        const width = video.videoWidth || 1280
        const height = video.videoHeight || 720

        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext("2d")
        if (!ctx) return

        // Flip horizontally if front camera so photo matches user mirror view
        if (facingMode === "user") {
            ctx.translate(width, 0)
            ctx.scale(-1, 1)
        }

        ctx.drawImage(video, 0, 0, width, height)

        const dataUrl = canvas.toDataURL("image/jpeg", 0.92)
        setCapturedImage(dataUrl)

        canvas.toBlob(
            (blob) => {
                if (blob) {
                    setCapturedBlob(blob)
                }
            },
            "image/jpeg",
            0.92
        )
    }

    const handleRetake = () => {
        setCapturedImage(null)
        setCapturedBlob(null)
        if (videoRef.current && streamRef.current) {
            videoRef.current.play().catch(() => { })
        }
    }

    const handleUsePhoto = () => {
        if (!capturedBlob && !capturedImage) return
        stopStream()

        const filename = `camera_${Date.now()}.jpg`

        if (capturedBlob) {
            const file = new File([capturedBlob], filename, { type: "image/jpeg" })
            onCapture(file)
        } else if (capturedImage) {
            const byteString = atob(capturedImage.split(",")[1])
            const mimeString = capturedImage.split(",")[0].split(":")[1].split(";")[0]
            const ab = new ArrayBuffer(byteString.length)
            const ia = new Uint8Array(ab)
            for (let i = 0; i < byteString.length; i++) {
                ia[i] = byteString.charCodeAt(i)
            }
            const blob = new Blob([ab], { type: mimeString })
            const file = new File([blob], filename, { type: mimeString })
            onCapture(file)
        }
        onClose()
    }

    const handleClose = () => {
        stopStream()
        onClose()
    }

    if (!mounted) return null

    const defaultTitle = "Take a photo"
    const displayTitle = title || defaultTitle

    return createPortal(
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100000] flex items-center justify-center p-0 sm:p-4 bg-black/85 backdrop-blur-md">
                    {/* Hidden canvas for snapshot rendering */}
                    <canvas ref={canvasRef} className="hidden" />

                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ type: "spring", damping: 26, stiffness: 300 }}
                        className="relative w-full max-w-xl h-full sm:h-auto sm:max-h-[90vh] bg-slate-950 sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-slate-800"
                    >
                        {/* Header bar */}
                        <div className="flex items-center justify-between px-5 py-3.5 bg-slate-900/90 border-b border-slate-800 text-white z-20">
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-full bg-blue-600/20 text-[#0052FF] flex items-center justify-center">
                                    <Camera className="w-4 h-4 text-blue-400" />
                                </div>
                                <h3 className="text-base font-bold text-white tracking-tight">
                                    {displayTitle}
                                </h3>
                            </div>

                            <div className="flex items-center gap-2">
                                {!capturedImage && !cameraError && (
                                    <button
                                        type="button"
                                        onClick={handleFlipCamera}
                                        title="Switch camera"
                                        className="p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all cursor-pointer"
                                    >
                                        <RefreshCw className="w-4 h-4" />
                                    </button>
                                )}
                                <button
                                    type="button"
                                    onClick={handleClose}
                                    title="Close"
                                    className="p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all cursor-pointer"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                        </div>

                        {/* Viewfinder / Live Feed / Review Screen */}
                        <div className="relative flex-1 bg-black flex items-center justify-center overflow-hidden min-h-[360px] sm:min-h-[440px]">
                            {/* Loading state */}
                            {isLoading && !capturedImage && (
                                <div className="absolute inset-0 flex flex-col items-center justify-center text-white z-10 bg-slate-950/70">
                                    <Loader2 className="w-10 h-10 animate-spin text-[#0052FF] mb-3" />
                                    <p className="text-sm font-semibold text-slate-300">
                                        <span>Starting camera...</span>
                                    </p>
                                </div>
                            )}

                            {/* Camera error state */}
                            {cameraError && !capturedImage ? (
                                <div className="p-6 text-center max-w-md mx-auto space-y-4">
                                    <div className="w-14 h-14 rounded-full bg-rose-500/10 text-rose-400 flex items-center justify-center mx-auto">
                                        <AlertCircle className="w-7 h-7" />
                                    </div>
                                    <div>
                                        <h4 className="text-base font-bold text-white mb-1">
                                            <span>Camera Error</span>
                                        </h4>
                                        <p className="text-xs text-slate-400 leading-relaxed">
                                            {cameraError}
                                        </p>
                                    </div>

                                    <div className="flex flex-col sm:flex-row gap-2.5 pt-2 justify-center">
                                        <button
                                            type="button"
                                            onClick={() => startCamera(facingMode)}
                                            className="px-4 py-2.5 rounded-full bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs cursor-pointer transition-all"
                                        >
                                            <span>Try Again</span>
                                        </button>
                                        {onFallbackToFile && (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    handleClose()
                                                    onFallbackToFile()
                                                }}
                                                className="px-4 py-2.5 rounded-full bg-[#0052FF] hover:bg-blue-600 text-white font-bold text-xs cursor-pointer transition-all shadow-md"
                                            >
                                                <span>Choose from files</span>
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ) : capturedImage ? (
                                /* Captured Image Review Frame */
                                <div className="relative w-full h-full flex items-center justify-center bg-black">
                                    <img
                                        src={capturedImage}
                                        alt="Captured preview"
                                        className="max-h-[65vh] w-auto object-contain select-none"
                                    />
                                    <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-xs text-white text-[11px] font-bold px-3 py-1.5 rounded-full">
                                        <span>Photo Preview</span>
                                    </div>
                                </div>
                            ) : (
                                /* Live Camera Video Feed */
                                <div className="relative w-full h-full flex items-center justify-center bg-black">
                                    <video
                                        ref={videoRef}
                                        playsInline
                                        autoPlay
                                        muted
                                        className={`w-full h-full max-h-[65vh] object-cover sm:object-contain ${facingMode === "user" ? "-scale-x-100" : ""
                                            }`}
                                    />

                                    {/* Viewfinder Target Framing Guides */}
                                    <div className="pointer-events-none absolute inset-6 sm:inset-10 border-2 border-white/25 rounded-2xl flex flex-col justify-between p-2">
                                        <div className="flex justify-between">
                                            <div className="w-5 h-5 border-t-2 border-l-2 border-white/80 rounded-tl-lg" />
                                            <div className="w-5 h-5 border-t-2 border-r-2 border-white/80 rounded-tr-lg" />
                                        </div>
                                        <div className="flex justify-between">
                                            <div className="w-5 h-5 border-b-2 border-l-2 border-white/80 rounded-bl-lg" />
                                            <div className="w-5 h-5 border-b-2 border-r-2 border-white/80 rounded-br-lg" />
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Bottom control panel */}
                        <div className="px-6 py-5 bg-slate-900/95 border-t border-slate-800 flex items-center justify-center z-20">
                            {capturedImage ? (
                                /* Post-Capture Buttons: Retake vs Use Photo */
                                <div className="flex items-center justify-between w-full max-w-sm gap-4">
                                    <button
                                        type="button"
                                        onClick={handleRetake}
                                        className="flex-1 py-3 px-5 rounded-full bg-slate-800 hover:bg-slate-700 active:scale-95 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer border border-slate-700"
                                    >
                                        <RotateCcw className="w-4 h-4 text-slate-300" />
                                        <span>Retake</span>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={handleUsePhoto}
                                        className="flex-1 py-3 px-5 rounded-full bg-[#0052FF] hover:bg-blue-600 active:scale-95 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-blue-500/25"
                                    >
                                        <Check className="w-4 h-4 text-white" />
                                        <span>Use Photo</span>
                                    </button>
                                </div>
                            ) : (
                                /* Live Camera Shutter Button */
                                <div className="flex items-center justify-center">
                                    <button
                                        type="button"
                                        disabled={isLoading || !!cameraError}
                                        onClick={handleTakePhoto}
                                        title="Capture photo"
                                        className="w-18 h-18 rounded-full border-4 border-white flex items-center justify-center p-1 cursor-pointer active:scale-95 hover:scale-105 transition-all shadow-xl disabled:opacity-40 disabled:cursor-not-allowed group"
                                    >
                                        <div className="w-full h-full rounded-full bg-white group-hover:bg-blue-500 group-active:bg-blue-600 transition-colors" />
                                    </button>
                                </div>
                            )}
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>,
        document.body
    )
}
