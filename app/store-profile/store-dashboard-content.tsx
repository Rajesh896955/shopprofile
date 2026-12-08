"use client"

import React from "react"
import {
    OpeningHourItem,
    ProductCategory,
    ProductItem,
    ShopProfile,
    SocialLinks,
    CategoryFormData,
    ProductFormData,
    StoreProfileTab,
    TEXTS
} from "./types"
import { MyStoreView } from "./my-store"
import { ProductCatalogView } from "./product"
import { CreateStoreView } from "./create-store"
import { StoreSettingsView } from "./store-settings"
import { NeedHelpView } from "./helpFeedback"
import { DashboardTopNav, DashboardFooterCard } from "./store_sidebar"
import { UpgradeFormModal } from "./upgrad-form"
import { DeleteConfirmModal } from "./delete-confirm-modal"

export interface StoreDashboardContentProps {
    mainContentRef: React.RefObject<HTMLDivElement | null>
    searchQuery: string
    setSearchQuery: (q: string) => void
    viewMode: "builder" | "my-store" | "products" | "catalog-table" | "settings" | "need-help"
    changeViewMode: (mode: "builder" | "my-store" | "products" | "catalog-table" | "settings" | "need-help") => void
    activeTab: StoreProfileTab
    setActiveTab: (tab: StoreProfileTab) => void
    shopProfile: ShopProfile | null
    image: string[]
    handleStoreImageUpload: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void>
    businessName: string
    businessAddress: string
    postalCode: string
    city: string
    country: string
    openingHours: OpeningHourItem[]
    products: ProductItem[]
    categories: ProductCategory[]
    lang: "en" | "de"
    t: (typeof TEXTS)["en"]
    showUpgradeModal: boolean
    setShowUpgradeModal: (show: boolean) => void
    activeCategoryTab: string
    setActiveCategoryTab: (tab: string) => void
    isLoadingProducts: boolean
    handleDeleteCategory: (id: string, name: string) => void
    handleDeleteProduct: (id: string, name?: string) => void
    showCategoryModal: boolean
    setShowCategoryModal: (show: boolean) => void
    editingCategory?: ProductCategory | null
    setEditingCategory?: (cat: ProductCategory | null) => void
    openAddCategoryModal?: () => void
    openEditCategoryModal?: (cat: ProductCategory) => void
    categoryFormData: CategoryFormData
    setCategoryFormData: React.Dispatch<React.SetStateAction<CategoryFormData>>
    handleCategoryImageUpload: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void>
    isSavingCategory: boolean
    handleSaveCategory: (e: React.FormEvent) => Promise<void>
    showProductModal: boolean
    setShowProductModal: (show: boolean) => void
    editingProduct: ProductItem | null
    openAddProductModal: (preselectedCategoryName?: string) => void
    openEditProductModal: (product: ProductItem) => void
    productFormData: ProductFormData
    setProductFormData: React.Dispatch<React.SetStateAction<ProductFormData>>
    handleProductImageUpload: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void>
    handleSaveProduct: (e: React.FormEvent) => Promise<void>
    isSavingProduct: boolean
    setBusinessName: (val: string) => void
    isStoreNameDuplicate: boolean
    setBusinessAddress: (val: string) => void
    setPostalCode: (val: string) => void
    setCity: (val: string) => void
    setCountry: (val: string) => void
    businessPhone: string
    setBusinessPhone: (val: string) => void
    businessEmail: string
    setBusinessEmail: (val: string) => void
    websiteUrl: string
    setWebsiteUrl: (val: string) => void
    socialMedia: SocialLinks
    setSocialMedia: React.Dispatch<React.SetStateAction<SocialLinks>>
    activeSocialTab: string | null
    setActiveSocialTab: (tab: string | null) => void
    handleToggleStatus: (id: string) => void
    handleChangeTime: (id: string, field: "from" | "to", value: string) => void
    handleDeleteOpeningHour: (id: string) => void
    handleAddOpeningHourSlot: () => void
    handleSaveBusinessInfo: (e: React.FormEvent) => Promise<void>
    isSavingProfile: boolean
    handleRemoveStoreImage: (index?: number) => void
    storePhotos: string[]
    handleStorePhotosUpload: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void>
    handleRemoveStorePhoto: (index: number) => void
    setOpeningHours: React.Dispatch<React.SetStateAction<OpeningHourItem[]>>
    setCategories: React.Dispatch<React.SetStateAction<ProductCategory[]>>
    setProducts: React.Dispatch<React.SetStateAction<ProductItem[]>>
    handleAddCategoryName: (name: string) => Promise<void>
    handleSaveProductDirectly: (e?: React.FormEvent) => Promise<void>
    handleNavigateToProducts: () => void
    handleOpenLiveShop: () => void
    handleToggleProductOnline?: (productId: string, requestedStatus?: boolean) => Promise<void> | void
    productPendingDelete: { id: string; name: string } | null
    setProductPendingDelete: (item: { id: string; name: string } | null) => void
    isDeletingProduct: boolean
    onConfirmDeleteProduct: () => Promise<void>
    categoryPendingDelete: { id: string; name: string } | null
    setCategoryPendingDelete: (item: { id: string; name: string } | null) => void
    isDeletingCategory: boolean
    onConfirmDeleteCategory: () => Promise<void>
}

export const StoreDashboardContent: React.FC<StoreDashboardContentProps> = ({
    mainContentRef,
    searchQuery,
    setSearchQuery,
    viewMode,
    changeViewMode,
    activeTab,
    setActiveTab,
    shopProfile,
    image,
    handleStoreImageUpload,
    businessName,
    businessAddress,
    postalCode,
    city,
    country,
    openingHours,
    products,
    categories,
    lang,
    t,
    showUpgradeModal,
    setShowUpgradeModal,
    activeCategoryTab,
    setActiveCategoryTab,
    isLoadingProducts,
    handleDeleteCategory,
    handleDeleteProduct,
    showCategoryModal,
    setShowCategoryModal,
    editingCategory,
    setEditingCategory,
    openAddCategoryModal,
    openEditCategoryModal,
    categoryFormData,
    setCategoryFormData,
    handleCategoryImageUpload,
    isSavingCategory,
    handleSaveCategory,
    showProductModal,
    setShowProductModal,
    editingProduct,
    openAddProductModal,
    openEditProductModal,
    productFormData,
    setProductFormData,
    handleProductImageUpload,
    handleSaveProduct,
    isSavingProduct,
    setBusinessName,
    isStoreNameDuplicate,
    setBusinessAddress,
    setPostalCode,
    setCity,
    setCountry,
    businessPhone,
    setBusinessPhone,
    businessEmail,
    setBusinessEmail,
    websiteUrl,
    setWebsiteUrl,
    socialMedia,
    setSocialMedia,
    activeSocialTab,
    setActiveSocialTab,
    handleToggleStatus,
    handleChangeTime,
    handleDeleteOpeningHour,
    handleAddOpeningHourSlot,
    handleSaveBusinessInfo,
    isSavingProfile,
    handleRemoveStoreImage,
    storePhotos,
    handleStorePhotosUpload,
    handleRemoveStorePhoto,
    setOpeningHours,
    setCategories,
    setProducts,
    handleAddCategoryName,
    handleSaveProductDirectly,
    handleToggleProductOnline,
    handleNavigateToProducts,
    handleOpenLiveShop,
    productPendingDelete,
    setProductPendingDelete,
    isDeletingProduct,
    onConfirmDeleteProduct,
    categoryPendingDelete,
    setCategoryPendingDelete,
    isDeletingCategory,
    onConfirmDeleteCategory
}) => {
    return (
        <div
            ref={mainContentRef}
            className="flex-1 min-w-0 h-full lg:overflow-y-auto no-scrollbar flex flex-col space-y-1 sm:space-y-1.5 pb-2 sm:pb-1 pr-1"
        >
            {/* ── DESKTOP DASHBOARD TOP NAV (NOTIFICATIONS + USER PILL DROPDOWN) ── */}
            <div className="hidden lg:block shrink-0">
                <DashboardTopNav
                    searchQuery={searchQuery}
                    setSearchQuery={setSearchQuery}
                    showSearch={false}
                    showNotifications={viewMode !== "products" && viewMode !== "catalog-table"}
                />
            </div>

            {/* ── HEADER KE NICHE: MY STORE (CARD ONLY) | PRODUCTS | SETTINGS | CREATE STORE ── */}
            {viewMode === "my-store" ? (
                <MyStoreView
                    shopProfile={shopProfile}
                    storeImage={image[0] || shopProfile?.image?.[0] || ""}
                    handleStoreImageUpload={handleStoreImageUpload}
                    businessName={businessName}
                    businessAddress={businessAddress}
                    postalCode={postalCode}
                    city={city}
                    country={country}
                    openingHours={openingHours}
                    onEditInfo={() => {
                        changeViewMode("settings")
                    }}
                    products={products}
                    lang={lang}
                    t={t}
                    showUpgradeModal={showUpgradeModal}
                    setShowUpgradeModal={setShowUpgradeModal}
                />
            ) : viewMode === "products" || viewMode === "catalog-table" ? (
                <ProductCatalogView
                    hideHeader={true}
                    shopProfile={shopProfile}
                    storeImage={image[0] || shopProfile?.image?.[0] || ""}
                    handleStoreImageUpload={handleStoreImageUpload}
                    businessName={businessName}
                    businessAddress={businessAddress}
                    postalCode={postalCode}
                    city={city}
                    country={country}
                    openingHours={openingHours}
                    onEditInfo={() => {
                        changeViewMode("settings")
                    }}
                    categories={categories}
                    activeCategoryTab={activeCategoryTab}
                    setActiveCategoryTab={setActiveCategoryTab}
                    products={products}
                    searchQuery={searchQuery}
                    setSearchQuery={setSearchQuery}
                    isLoadingProducts={isLoadingProducts}
                    handleDeleteCategory={handleDeleteCategory}
                    handleDeleteProduct={handleDeleteProduct}
                    showCategoryModal={showCategoryModal}
                    setShowCategoryModal={setShowCategoryModal}
                    editingCategory={editingCategory}
                    setEditingCategory={setEditingCategory}
                    openAddCategoryModal={openAddCategoryModal}
                    openEditCategoryModal={openEditCategoryModal}
                    categoryFormData={categoryFormData}
                    setCategoryFormData={setCategoryFormData}
                    handleCategoryImageUpload={handleCategoryImageUpload}
                    isSavingCategory={isSavingCategory}
                    handleSaveCategory={handleSaveCategory}
                    showProductModal={showProductModal}
                    setShowProductModal={setShowProductModal}
                    editingProduct={editingProduct}
                    openAddProductModal={openAddProductModal}
                    openEditProductModal={openEditProductModal}
                    productFormData={productFormData}
                    setProductFormData={setProductFormData}
                    handleProductImageUpload={handleProductImageUpload}
                    handleSaveProduct={handleSaveProduct}
                    handleToggleProductOnline={handleToggleProductOnline}
                    isSavingProduct={isSavingProduct}
                    showUpgradeModal={showUpgradeModal}
                    setShowUpgradeModal={setShowUpgradeModal}
                />
            ) : viewMode === "settings" ? (
                <StoreSettingsView
                    shopProfile={shopProfile}
                    lang={lang}
                    t={t}
                    businessName={businessName}
                    setBusinessName={setBusinessName}
                    isStoreNameDuplicate={isStoreNameDuplicate}
                    businessAddress={businessAddress}
                    setBusinessAddress={setBusinessAddress}
                    postalCode={postalCode}
                    setPostalCode={setPostalCode}
                    city={city}
                    setCity={setCity}
                    country={country}
                    setCountry={setCountry}
                    businessPhone={businessPhone}
                    setBusinessPhone={setBusinessPhone}
                    businessEmail={businessEmail}
                    setBusinessEmail={setBusinessEmail}
                    websiteUrl={websiteUrl}
                    setWebsiteUrl={setWebsiteUrl}
                    socialMedia={socialMedia}
                    setSocialMedia={setSocialMedia}
                    activeSocialTab={activeSocialTab}
                    setActiveSocialTab={setActiveSocialTab}
                    openingHours={openingHours}
                    handleToggleStatus={handleToggleStatus}
                    handleChangeTime={handleChangeTime}
                    handleDeleteOpeningHour={handleDeleteOpeningHour}
                    handleAddOpeningHourSlot={handleAddOpeningHourSlot}
                    handleSaveBusinessInfo={handleSaveBusinessInfo}
                    isSavingProfile={isSavingProfile}
                    image={image}
                    handleStoreImageUpload={handleStoreImageUpload}
                    handleRemoveStoreImage={handleRemoveStoreImage}
                    storePhotos={storePhotos}
                    handleStorePhotosUpload={handleStorePhotosUpload}
                    handleRemoveStorePhoto={handleRemoveStorePhoto}
                    setOpeningHours={setOpeningHours}
                    showUpgradeModal={showUpgradeModal}
                    setShowUpgradeModal={setShowUpgradeModal}
                    products={products}
                    onOpenLiveShop={handleOpenLiveShop}
                />
            ) : viewMode === "need-help" ? (
                <NeedHelpView
                    lang={lang}
                    businessName={businessName}
                    businessEmail={businessEmail}
                    businessPhone={businessPhone}
                    onBack={() => changeViewMode("my-store")}
                    onNavigateToStore={() => changeViewMode("my-store")}
                />
            ) : (
                <CreateStoreView
                    onStart={() => {
                        changeViewMode("builder")
                        setActiveTab("business-info")
                        if (mainContentRef.current) {
                            mainContentRef.current.scrollTo({ top: 180, behavior: "smooth" })
                        }
                        if (typeof window !== "undefined") {
                            window.scrollTo({ top: 180, behavior: "smooth" })
                        }
                    }}
                    shopProfile={shopProfile}
                    lang={lang}
                    t={t}
                    onBack={() => setActiveTab("business-info")}
                    businessName={businessName}
                    setBusinessName={setBusinessName}
                    isStoreNameDuplicate={isStoreNameDuplicate}
                    businessAddress={businessAddress}
                    setBusinessAddress={setBusinessAddress}
                    postalCode={postalCode}
                    setPostalCode={setPostalCode}
                    city={city}
                    setCity={setCity}
                    country={country}
                    setCountry={setCountry}
                    businessPhone={businessPhone}
                    setBusinessPhone={setBusinessPhone}
                    businessEmail={businessEmail}
                    setBusinessEmail={setBusinessEmail}
                    websiteUrl={websiteUrl}
                    setWebsiteUrl={setWebsiteUrl}
                    socialMedia={socialMedia}
                    setSocialMedia={setSocialMedia}
                    activeSocialTab={activeSocialTab}
                    setActiveSocialTab={setActiveSocialTab}
                    openingHours={openingHours}
                    handleToggleStatus={handleToggleStatus}
                    handleChangeTime={handleChangeTime}
                    handleDeleteOpeningHour={handleDeleteOpeningHour}
                    handleAddOpeningHourSlot={handleAddOpeningHourSlot}
                    handleSaveBusinessInfo={handleSaveBusinessInfo}
                    isSavingProfile={isSavingProfile}
                    image={image}
                    handleStoreImageUpload={handleStoreImageUpload}
                    handleRemoveStoreImage={handleRemoveStoreImage}
                    storePhotos={storePhotos}
                    handleStorePhotosUpload={handleStorePhotosUpload}
                    handleRemoveStorePhoto={handleRemoveStorePhoto}
                    setOpeningHours={setOpeningHours}
                    activeTab={activeTab}
                    setActiveTab={setActiveTab}
                    categories={categories}
                    setCategories={setCategories}
                    products={products}
                    setProducts={setProducts}
                    handleAddCategoryName={handleAddCategoryName}
                    handleDeleteCategory={handleDeleteCategory}
                    productFormData={productFormData}
                    setProductFormData={setProductFormData}
                    handleProductImageUpload={handleProductImageUpload}
                    handleSaveProductDirectly={handleSaveProductDirectly}
                    handleDeleteProduct={handleDeleteProduct}
                    isSavingProduct={isSavingProduct}
                    onNavigateToProducts={handleNavigateToProducts}
                    onOpenLiveShop={handleOpenLiveShop}
                />
            )}

            {/* ── CARD FOOTER ── */}
            <div className="pt-0">
                <DashboardFooterCard />
            </div>

            {/* ── UPGRADE TO STORE PRO MODAL ── */}
            <UpgradeFormModal
                isOpen={showUpgradeModal}
                onClose={() => setShowUpgradeModal(false)}
                shopProfile={shopProfile}
            />

            {/* ── DELETE PRODUCT CONFIRMATION MODAL ── */}
            <DeleteConfirmModal
                isOpen={!!productPendingDelete}
                itemName={productPendingDelete?.name}
                title="Delete product?"
                description={`Are you sure you want to delete "${productPendingDelete?.name}"?`}
                confirmText="Yes, Delete"
                cancelText="No, Cancel"
                isLoading={isDeletingProduct}
                lang="en"
                onConfirm={onConfirmDeleteProduct}
                onCancel={() => !isDeletingProduct && setProductPendingDelete(null)}
            />

            {/* ── DELETE CATEGORY CONFIRMATION MODAL ── */}
            <DeleteConfirmModal
                isOpen={!!categoryPendingDelete}
                itemName={categoryPendingDelete?.name}
                title="Delete category?"
                description={`Are you sure you want to delete category "${categoryPendingDelete?.name}"?`}
                confirmText="Yes, Delete"
                cancelText="No, Cancel"
                isLoading={isDeletingCategory}
                lang="en"
                onConfirm={onConfirmDeleteCategory}
                onCancel={() => !isDeletingCategory && setCategoryPendingDelete(null)}
            />
        </div>
    )
}
