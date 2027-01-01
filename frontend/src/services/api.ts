import type { ApiCategory, ApiProduct, Product } from '../types'

const API_URL = (import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '/api' : 'http://localhost:5000/api')).replace(/\/$/, '')
const API_ORIGIN = API_URL.startsWith('/') ? window.location.origin : API_URL.replace(/\/api$/, '')

export function resolveApiUrl(url: string) {
  if (/^https?:\/\//i.test(url)) {
    const parsed = new URL(url)
    if (parsed.hostname === 'localhost' && parsed.port === '5173') {
      parsed.protocol = 'http:'
      parsed.port = '5000'
    }
    return parsed.toString()
  }
  const normalized = url.replace(/^\/+/, '')
  if (!normalized.includes('/')) {
    return new URL(`/uploads/custom/${encodeURIComponent(normalized)}`, API_ORIGIN).toString()
  }
  return new URL(`/${normalized}`, API_ORIGIN).toString()
}
let csrfToken = ''

export function setCsrfToken(token: string) {
  csrfToken = token
}

interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
}

export interface AuthUser {
  id: string
  name: string
  email: string
  phone?: string
  role: 'customer' | 'admin'
}

export interface PaymentSettings {
  accountName?: string
  bankName?: string
  accountNumber?: string
  phoneNumber?: string
  instructions?: string
}

export interface OrderReceipt {
  _id: string
  paymentStage: 'deposit' | 'balance'
  transactionReference: string
  receiptImage: string
  submittedAmount: number
  verificationStatus: 'pending_verification' | 'verified' | 'rejected'
  verifiedAt?: string
  rejectionReason?: string
}

export interface OrderData {
  _id: string
  orderNumber: string
  customer?: string | { _id: string; name: string; email: string }
  guestInformation?: { fullName?: string; email?: string; phone?: string }
  items: Array<{ product: string; name: string; price: number; quantity: number }>
  deliveryAddress: string
  deliveryFee: number
  subtotal: number
  totalAmount: number
  depositAmount: number
  remainingBalance: number
  totalPaid: number
  paymentStatus: string
  orderStatus: string
  paymentReceipts: OrderReceipt[]
  auditTrail?: Array<{ action: string; details?: string; createdAt?: string }>
  createdAt: string
}

interface ProductsData {
  products: ApiProduct[]
  total: number
  page: number
  totalPages: number
}

export interface ProductQuery {
  search?: string
  category?: string
  minPrice?: number
  maxPrice?: number
  sort?: 'price_asc' | 'price_desc' | 'newest'
  page?: number
  limit?: number
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const method = options?.method?.toUpperCase() || 'GET'
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
      ...(csrfToken && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)
        ? { 'x-csrf-token': csrfToken }
        : {}),
    },
  })
  const body = await response.json().catch(() => ({ success: false, message: 'Invalid server response' }))
  if (!response.ok) {
    throw new Error(body.message || `Request failed (${response.status})`)
  }

  return body as T
}

export async function getCsrfToken() {
  const response = await request<ApiResponse<{ csrfToken: string }>>('/auth/csrf')
  setCsrfToken(response.data.csrfToken)
  return response.data.csrfToken
}

export async function uploadProductImages(files: File[]) {
  const formData = new FormData()
  files.forEach((file) => formData.append('images', file))
  const response = await fetch(`${API_URL}/uploads/product-images`, {
    method: 'POST',
    credentials: 'include',
    headers: csrfToken ? { 'x-csrf-token': csrfToken } : {},
    body: formData,
  })
  const body = await response.json().catch(() => ({ success: false, message: 'Invalid server response' }))
  if (!response.ok) throw new Error(body.message || `Upload failed (${response.status})`)
  return body.data.urls.map((url: string) => new URL(url, API_ORIGIN).toString())
}

export async function uploadCategoryImage(file: File) {
  const formData = new FormData()
  formData.append('image', file)
  const response = await fetch(`${API_URL}/uploads/category-image`, {
    method: 'POST',
    credentials: 'include',
    headers: csrfToken ? { 'x-csrf-token': csrfToken } : {},
    body: formData,
  })
  const body = await response.json().catch(() => ({ success: false, message: 'Invalid server response' }))
  if (!response.ok) throw new Error(body.message || `Upload failed (${response.status})`)
  return new URL(body.data.url, API_ORIGIN).toString()
}

export async function registerCustomer(name: string, email: string, password: string) {
  const response = await request<ApiResponse<{ user: AuthUser }>>('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  })
  return response.data.user
}

export async function loginCustomer(email: string, password: string) {
  const response = await request<ApiResponse<{ user: AuthUser }>>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
  return response.data.user
}

export async function logoutCustomer() {
  await request<ApiResponse<null>>('/auth/logout', { method: 'POST' })
}

export async function getCurrentUser() {
  const response = await request<ApiResponse<{ user: AuthUser }>>('/auth/me')
  return response.data.user
}

export interface AdminSettingsData {
  businessName?: string
  logo?: string
  description?: string
  phone?: string
  email?: string
  whatsapp?: string
  instagram?: string
  requestsEnabled?: boolean
  confirmationMessage?: string
}

export async function getAdminSettings() {
  const response = await request<ApiResponse<AdminSettingsData>>('/admin-settings')
  return response.data
}

export async function getPublicAdminSettings() {
  const response = await request<ApiResponse<AdminSettingsData>>('/admin-settings/public')
  return response.data
}

export async function saveAdminSettings(settings: AdminSettingsData) {
  const response = await request<ApiResponse<AdminSettingsData>>('/admin-settings', {
    method: 'PUT',
    body: JSON.stringify(settings),
  })
  return response.data
}

export async function updateAdminProfile(name: string) {
  const response = await request<ApiResponse<{ user: AuthUser }>>('/auth/admin/profile', {
    method: 'PUT',
    body: JSON.stringify({ name }),
  })
  return response.data.user
}

export async function changeAdminPassword(currentPassword: string, newPassword: string) {
  await request<ApiResponse<null>>('/auth/admin/password', {
    method: 'PUT',
    body: JSON.stringify({ currentPassword, newPassword }),
  })
}

export async function getPublicPaymentSettings() {
  const response = await request<ApiResponse<PaymentSettings>>('/payment-settings/public')
  return response.data
}

export async function getAdminPaymentSettings() {
  const response = await request<ApiResponse<PaymentSettings>>('/payment-settings/admin')
  return response.data
}

export async function savePaymentSettings(settings: PaymentSettings) {
  const response = await request<ApiResponse<PaymentSettings>>('/payment-settings/admin', {
    method: 'PUT',
    body: JSON.stringify(settings),
  })
  return response.data
}

export async function createOrder(form: FormData) {
  await getCsrfToken()
  const response = await fetch(`${API_URL}/orders`, {
    method: 'POST',
    credentials: 'include',
    headers: csrfToken ? { 'x-csrf-token': csrfToken } : {},
    body: form,
  })
  const body = await response.json().catch(() => ({ success: false, message: 'Invalid server response' }))
  if (!response.ok) throw new Error(body.message || `Order submission failed (${response.status})`)
  return body.data as { order: OrderData; accessToken?: string; message: string }
}

export async function createOrderRequest(payload: Record<string, unknown>) {
  await getCsrfToken()
  const response = await request<ApiResponse<{ request: { _id: string; requestNumber: string }; message: string }>>('/order-requests', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
  return response.data
}

export async function getAdminOrderRequests() {
  const response = await request<ApiResponse<Array<Record<string, any>>>>('/order-requests/admin')
  return response.data
}

export async function getUnifiedActive(type = 'all', status = 'all') {
  const response = await request<ApiResponse<Array<Record<string, any>>>>(`/purchase-requests/active?type=${encodeURIComponent(type)}&status=${encodeURIComponent(status)}`)
  return response.data
}

export async function getUnifiedHistory() {
  const response = await request<ApiResponse<Array<Record<string, any>>>>('/purchase-requests/history')
  return response.data
}

export async function getUnifiedStats() {
  const response = await request<ApiResponse<Record<string, number>>>('/purchase-requests/stats')
  return response.data
}

export async function updateUnifiedStatus(requestType: 'purchase' | 'custom', id: string, payload: Record<string, unknown>) {
  const response = await request<ApiResponse<Record<string, any>>>(`/purchase-requests/${requestType}/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })
  return response.data
}

export async function createCustomRequest(form: FormData) {
  await getCsrfToken()
  const response = await fetch(`${API_URL}/custom-requests`, {
    method: 'POST',
    credentials: 'include',
    headers: csrfToken ? { 'x-csrf-token': csrfToken } : {},
    body: form,
  })
  const body = await response.json().catch(() => ({ success: false, message: 'Invalid server response' }))
  if (!response.ok) throw new Error(body.message || `Custom request failed (${response.status})`)
  return body.data
}

export async function getAcceptedOrderRequests() {
  const response = await request<ApiResponse<Array<Record<string, any>>>>('/order-requests/admin/history')
  return response.data
}

export async function getMyOrderRequests() {
  const response = await request<ApiResponse<Array<Record<string, any>>>>('/order-requests/mine')
  return response.data
}

export async function getOrderRequestStatus(requestNumber: string, phone = '', requestType: 'purchase' | 'custom' = 'purchase') {
  const path = requestType === 'custom'
    ? `/custom-requests/status/${encodeURIComponent(requestNumber)}`
    : `/order-requests/status/${encodeURIComponent(requestNumber)}`
  const response = await request<ApiResponse<Record<string, any>>>(path, {
    method: 'POST',
    body: JSON.stringify({ verification: phone }),
  })
  return response.data
}

export async function getCustomReferenceImage(requestNumber: string, index: number) {
  const response = await fetch(`${API_URL}/custom-requests/admin/${encodeURIComponent(requestNumber)}/reference-images/${index}`, {
    credentials: 'include',
  })
  if (!response.ok) throw new Error('Reference image unavailable')
  const blob = await response.blob()
  return URL.createObjectURL(blob)
}

export async function updateOrderRequestStatus(id: string, status: string, adminNotes?: string) {
  const response = await request<ApiResponse<Record<string, any>>>(`/order-requests/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status, adminNotes }),
  })
  return response.data
}

export async function previewOrder(items: Array<{ productId: string; quantity: number }>, deliveryFee = 180) {
  await getCsrfToken()
  const response = await request<ApiResponse<{ subtotal: number; deliveryFee: number; totalAmount: number; depositAmount: number; remainingBalance: number }>>('/orders/preview', {
    method: 'POST',
    body: JSON.stringify({ items, deliveryFee }),
  })
  return response.data
}

export async function getMyOrders() {
  const response = await request<ApiResponse<OrderData[]>>('/orders/mine')
  return response.data
}

export async function getAdminOrders() {
  const response = await request<ApiResponse<OrderData[]>>('/orders/admin')
  return response.data
}

export async function getOrderById(id: string, accessToken?: string) {
  const params = accessToken ? `?accessToken=${encodeURIComponent(accessToken)}` : ''
  const response = await request<ApiResponse<OrderData>>(`/orders/${id}${params}`)
  return response.data
}

export async function submitBalanceProof(orderId: string, receipt: File, transactionReference: string, accessToken?: string) {
  await getCsrfToken()
  const form = new FormData()
  form.append('receipt', receipt)
  form.append('transactionReference', transactionReference)
  const response = await fetch(`${API_URL}/orders/${orderId}/payment-receipts${accessToken ? `?accessToken=${encodeURIComponent(accessToken)}` : ''}`, {
    method: 'POST',
    credentials: 'include',
    headers: csrfToken ? { 'x-csrf-token': csrfToken } : {},
    body: form,
  })
  const body = await response.json().catch(() => ({ success: false, message: 'Invalid server response' }))
  if (!response.ok) throw new Error(body.message || `Balance proof failed (${response.status})`)
  return body.data as OrderData
}

export async function verifyPayment(orderId: string, receiptId: string, action: 'approve' | 'reject', rejectionReason?: string) {
  const response = await request<ApiResponse<OrderData>>(`/orders/${orderId}/payments/${receiptId}/verify`, {
    method: 'PATCH',
    body: JSON.stringify({ action, rejectionReason }),
  })
  return response.data
}

export async function updateOrderStatus(orderId: string, orderStatus: string) {
  const response = await request<ApiResponse<OrderData>>(`/orders/${orderId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ orderStatus }),
  })
  return response.data
}

export function getReceiptUrl(orderId: string, receiptId: string, accessToken?: string) {
  const params = accessToken ? `?accessToken=${encodeURIComponent(accessToken)}` : ''
  return `${API_URL}/orders/${orderId}/receipts/${receiptId}${params}`
}

export async function getReceiptBlob(orderId: string, receiptId: string, accessToken?: string) {
  const url = getReceiptUrl(orderId, receiptId, accessToken)
  const response = await fetch(url, { credentials: 'include' })
  if (!response.ok) throw new Error('Receipt access denied')
  return URL.createObjectURL(await response.blob())
}

export function mapApiProduct(product: ApiProduct): Product {
  const category = typeof product.category === 'object'
    ? product.category.name
    : product.category
  const categoryId = typeof product.category === 'object'
    ? product.category._id
    : product.category
  return {
    id: product._id,
    name: product.name,
    category,
    categoryId,
    price: product.price,
    stock: product.stock,
    description: product.description,
    images: product.images || [],
    materials: product.materials || [],
    dimensions: product.dimensions || '',
    featured: product.featured,
    customizationAvailable: product.customizationAvailable,
    paperType: product.paperType,
    numberOfPages: product.numberOfPages,
    coverMaterial: product.coverMaterial,
    colors: product.colors || [],
  }
}

export async function getProducts(query: ProductQuery = {}) {
  const params = new URLSearchParams()
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== '') params.set(key, String(value))
  })
  const response = await request<ApiResponse<ProductsData>>(`/products${params.size ? `?${params}` : ''}`)
  return {
    ...response.data,
    products: response.data.products.map(mapApiProduct),
  }
}

export async function getProductById(id: string) {
  const response = await request<ApiResponse<ApiProduct>>(`/products/${encodeURIComponent(id)}`)
  return mapApiProduct(response.data)
}

export async function getCategories(): Promise<ApiCategory[]> {
  const response = await request<ApiResponse<ApiCategory[]>>('/categories')
  return response.data
}

export async function createProduct(payload: Record<string, unknown>) {
  const response = await request<ApiResponse<ApiProduct>>('/products', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
  return mapApiProduct(response.data)
}

export async function updateProduct(id: string, payload: Record<string, unknown>) {
  const response = await request<ApiResponse<ApiProduct>>(`/products/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })
  return mapApiProduct(response.data)
}

export async function deleteProduct(id: string) {
  await request<ApiResponse<ApiProduct>>(`/products/${id}`, { method: 'DELETE' })
}

export async function createCategory(payload: Record<string, unknown>) {
  const response = await request<ApiResponse<ApiCategory>>('/categories', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
  return response.data
}

export async function updateCategory(id: string, payload: Record<string, unknown>) {
  const response = await request<ApiResponse<ApiCategory>>(`/categories/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })
  return response.data
}

export async function deleteCategory(id: string) {
  await request<ApiResponse<null>>(`/categories/${id}`, { method: 'DELETE' })
}
