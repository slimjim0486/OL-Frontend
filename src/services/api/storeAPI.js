/**
 * Store API Service — DTC product packages
 * Handles product catalog, checkout, package management, and material actions
 */

import { teacherAPI } from './teacherAPI';

const DOWNLOAD_TIMEOUT_MS = 5 * 60 * 1000;

export const storeAPI = {
  // ─── Catalog ────────────────────────────────────────────────────────────
  getProducts: (params) => teacherAPI.get('/store/products', { params }),
  getProduct: (tier) => teacherAPI.get(`/store/products/${tier}`),
  getProductSamples: (tier) => teacherAPI.get(`/store/products/${tier}/samples`),

  // ─── Preview Plan ──────────────────────────────────────────────────────
  previewPlan: (data) => teacherAPI.post('/store/preview-plan', data, { timeout: 120000 }),

  // ─── Checkout ───────────────────────────────────────────────────────────
  createCheckout: (data) => teacherAPI.post('/store/checkout', data),

  // ─── My Packages ────────────────────────────────────────────────────────
  getMyPackages: (params) => teacherAPI.get('/store/my-packages', { params }),
  getPackage: (id) => teacherAPI.get(`/store/my-packages/${id}`),
  getPackageProgress: (id) => teacherAPI.get(`/store/my-packages/${id}/progress`),
  getDeliverySchedule: (id) => teacherAPI.get(`/store/my-packages/${id}/delivery-schedule`),

  // ─── Material Actions ───────────────────────────────────────────────────
  approveMaterial: (pkgId, matId) =>
    teacherAPI.post(`/store/my-packages/${pkgId}/materials/${matId}/approve`),
  editMaterial: (pkgId, matId, data) =>
    teacherAPI.patch(`/store/my-packages/${pkgId}/materials/${matId}`, data),
  regenerateMaterial: (pkgId, matId, data) =>
    teacherAPI.post(`/store/my-packages/${pkgId}/materials/${matId}/regenerate`, data),
  approveAllMaterials: (pkgId) =>
    teacherAPI.post(`/store/my-packages/${pkgId}/approve-all`),

  // ─── On-Demand Generation ────────────────────────────────────────────────
  generateMaterial: (pkgId, matId) =>
    teacherAPI.post(`/store/my-packages/${pkgId}/materials/${matId}/generate`, {}, { timeout: 60000 }),

  // ─── Export ─────────────────────────────────────────────────────────────
  downloadPackageZip: (pkgId, opts) =>
    teacherAPI.post(`/store/my-packages/${pkgId}/download-zip`, opts, { timeout: DOWNLOAD_TIMEOUT_MS }),
  downloadMaterial: (pkgId, matId) =>
    teacherAPI.get(`/store/my-packages/${pkgId}/materials/${matId}/download`, { timeout: DOWNLOAD_TIMEOUT_MS }),

  // ─── Recurring (Weekly Box) ─────────────────────────────────────────────
  cancelRecurring: (pkgId) =>
    teacherAPI.post(`/store/my-packages/${pkgId}/cancel`),
};
