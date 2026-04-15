import axios from 'axios'
import type { AxiosResponse } from 'axios'
import type {
  User,
  LoginRequest,
  RegisterRequest,
  AuthResponse,
  Category,
  Dish,
  DishFormData,
  Booking,
  BookingFormData,
  Order,
  OrderFormData,
  Review,
  ReviewFormData,
  DashboardStats,
  RevenueData,
  TopDish,
  SentimentAnalysis,
  SystemStats,
  UserFormData
} from '@/types'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor - thêm token vào header
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor - xử lý lỗi
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    // Nếu token hết hạn, thử refresh
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true

      try {
        const refreshToken = localStorage.getItem('refresh_token')
        const response = await axios.post(`${API_URL}/auth/refresh`, {}, {
          headers: {
            Authorization: `Bearer ${refreshToken}`
          }
        })

        const { access_token } = response.data
        localStorage.setItem('access_token', access_token)

        originalRequest.headers.Authorization = `Bearer ${access_token}`
        return api(originalRequest)
      } catch (refreshError) {
        // Refresh thất bại, đăng xuất
        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')
        localStorage.removeItem('user')
        window.location.href = '/login'
        return Promise.reject(refreshError)
      }
    }

    return Promise.reject(error)
  }
)

// Auth APIs
export const authAPI = {
  register: (data: RegisterRequest): Promise<AxiosResponse<AuthResponse>> =>
    api.post<AuthResponse>('/auth/register', data),
  
  login: (data: LoginRequest): Promise<AxiosResponse<AuthResponse>> =>
    api.post<AuthResponse>('/auth/login', data),
  
  getCurrentUser: (): Promise<AxiosResponse<{ user: User }>> =>
    api.get<{ user: User }>('/auth/me'),
  
  logout: (): void => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    localStorage.removeItem('user')
  }
}

// Customer APIs
export const customerAPI = {
  getMenu: (params?: { category_id?: number; search?: string }): Promise<AxiosResponse<{ dishes: Dish[] }>> =>
    api.get<{ dishes: Dish[] }>('/customer/menu', { params }),
  
  getCategories: (): Promise<AxiosResponse<{ categories: Category[] }>> =>
    api.get<{ categories: Category[] }>('/customer/categories'),
  
  createBooking: (data: BookingFormData): Promise<AxiosResponse<{ booking: Booking; message: string }>> =>
    api.post<{ booking: Booking; message: string }>('/customer/bookings', data),
  
  getBookings: (): Promise<AxiosResponse<{ bookings: Booking[] }>> =>
    api.get<{ bookings: Booking[] }>('/customer/bookings'),
  
  createOrder: (data: OrderFormData): Promise<AxiosResponse<{ order: Order; message: string; payment_url?: string }>> =>
    api.post<{ order: Order; message: string; payment_url?: string }>('/customer/orders', data),
  
  getOrders: (): Promise<AxiosResponse<{ orders: Order[] }>> =>
    api.get<{ orders: Order[] }>('/customer/orders'),
  
  getOrderDetail: (orderId: number): Promise<AxiosResponse<{ order: Order }>> =>
    api.get<{ order: Order }>(`/customer/orders/${orderId}`),
  
  cancelOrder: (orderId: number): Promise<AxiosResponse<{ order: Order; message: string }>> =>
    api.post<{ order: Order; message: string }>(`/customer/orders/${orderId}/cancel`),
  
  setCODPayment: (orderId: number): Promise<AxiosResponse<{ order: Order; message: string }>> =>
    api.post<{ order: Order; message: string }>(`/customer/orders/${orderId}/cod`),
  
  createReview: (data: ReviewFormData): Promise<AxiosResponse<{ review: Review; message: string }>> =>
    api.post<{ review: Review; message: string }>('/customer/reviews', data),
  
  getReviews: (): Promise<AxiosResponse<{ reviews: Review[] }>> =>
    api.get<{ reviews: Review[] }>('/customer/reviews'),
  
  getProfile: (): Promise<AxiosResponse<{ user: User }>> =>
    api.get<{ user: User }>('/customer/profile'),
  
  uploadAvatar: (formData: FormData): Promise<AxiosResponse<{ avatar_url: string; message: string }>> =>
    api.post<{ avatar_url: string; message: string }>('/customer/upload-avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
  
  updateProfile: (data: Partial<User>): Promise<AxiosResponse<{ user: User; message: string }>> =>
    api.put<{ user: User; message: string }>('/customer/profile', data),
  
  changePassword: (data: { current_password: string; new_password: string }): Promise<AxiosResponse<{ message: string }>> =>
    api.post<{ message: string }>('/customer/profile/change-password', data),
  
  validatePromotion: (data: { code: string; order_amount: number }): Promise<AxiosResponse<{ promotion: any; discount_amount: number }>> =>
    api.post<{ promotion: any; discount_amount: number }>('/customer/validate-promotion', data),
}

// Staff APIs
export const staffAPI = {
  getDashboard: (): Promise<AxiosResponse<{ stats: DashboardStats }>> =>
    api.get<{ stats: DashboardStats }>('/staff/dashboard'),
  
  getMenu: (): Promise<AxiosResponse<{ dishes: Dish[] }>> =>
    api.get<{ dishes: Dish[] }>('/staff/menu'),
  
  createDish: (data: DishFormData): Promise<AxiosResponse<{ dish: Dish; message: string }>> =>
    api.post<{ dish: Dish; message: string }>('/staff/menu', data),
  
  updateDish: (id: number, data: Partial<DishFormData>): Promise<AxiosResponse<{ dish: Dish; message: string }>> =>
    api.put<{ dish: Dish; message: string }>(`/staff/menu/${id}`, data),
  
  deleteDish: (id: number): Promise<AxiosResponse<{ message: string }>> =>
    api.delete<{ message: string }>(`/staff/menu/${id}`),
  
  getOrders: (params?: { status?: string }): Promise<AxiosResponse<{ orders: Order[] }>> =>
    api.get<{ orders: Order[] }>('/staff/orders', { params }),
  
  getOrderDetail: (orderId: number): Promise<AxiosResponse<{ order: Order }>> =>
    api.get<{ order: Order }>(`/staff/orders/${orderId}`),
  
  updateOrderStatus: (id: number, status: string): Promise<AxiosResponse<{ order: Order; message: string }>> =>
    api.put<{ order: Order; message: string }>(`/staff/orders/${id}/status`, { status }),
  
  getBookings: (params?: { status?: string }): Promise<AxiosResponse<{ bookings: Booking[] }>> =>
    api.get<{ bookings: Booking[] }>('/staff/bookings', { params }),
  
  updateBookingStatus: (id: number, status: string): Promise<AxiosResponse<{ booking: Booking; message: string }>> =>
    api.put<{ booking: Booking; message: string }>(`/staff/bookings/${id}/status`, { status }),
  
  // Reports
  getRevenue: (period: string = 'month'): Promise<AxiosResponse<any>> => {
    const daysMap: { [key: string]: number } = { week: 7, month: 30, year: 365 }
    const days = daysMap[period] || 30
    return api.get('/staff/reports/revenue', { params: { days } })
  },
  
  getTopDishes: (): Promise<AxiosResponse<{ top_dishes: TopDish[] }>> =>
    api.get<{ top_dishes: TopDish[] }>('/staff/reports/top-dishes'),
  
  getSentiment: (): Promise<AxiosResponse<any>> =>
    api.get('/staff/reports/sentiment'),
  
  getRevenueReport: (days: number = 30): Promise<AxiosResponse<{ revenue_data: RevenueData[] }>> =>
    api.get<{ revenue_data: RevenueData[] }>('/staff/reports/revenue', { params: { days } }),
  
  getSentimentAnalysis: (): Promise<AxiosResponse<SentimentAnalysis>> =>
    api.get<SentimentAnalysis>('/staff/reports/sentiment'),
  
  // Complaints Management (Staff can also handle complaints)
  getComplaints: (): Promise<AxiosResponse<{ complaints: any[] }>> =>
    api.get<{ complaints: any[] }>('/staff/complaints'),
  
  updateComplaint: (id: number, data: { status: string; admin_response?: string }): Promise<AxiosResponse<{ complaint: any; message: string }>> =>
    api.put<{ complaint: any; message: string }>(`/staff/complaints/${id}`, data),
}

// Admin APIs
export const adminAPI = {
  getUsers: (params?: { role?: string }): Promise<AxiosResponse<{ users: User[] }>> =>
    api.get<{ users: User[] }>('/admin/users', { params }),
  
  createUser: (data: UserFormData): Promise<AxiosResponse<{ user: User; message: string }>> =>
    api.post<{ user: User; message: string }>('/admin/users', data),
  
  updateUser: (id: number, data: Partial<UserFormData>): Promise<AxiosResponse<{ user: User; message: string }>> =>
    api.put<{ user: User; message: string }>(`/admin/users/${id}`, data),
  
  toggleUserStatus: (id: number): Promise<AxiosResponse<{ user: User; message: string }>> =>
    api.put<{ user: User; message: string }>(`/admin/users/${id}/toggle-status`),
  
  deleteUser: (id: number): Promise<AxiosResponse<{ message: string }>> =>
    api.delete<{ message: string }>(`/admin/users/${id}`),
  
  getStats: (): Promise<AxiosResponse<SystemStats>> =>
    api.get<SystemStats>('/admin/stats'),
  
  // Reviews Management
  getReviews: (): Promise<AxiosResponse<{ reviews: Review[] }>> =>
    api.get<{ reviews: Review[] }>('/admin/reviews'),
  
  deleteReview: (id: number): Promise<AxiosResponse<{ message: string }>> =>
    api.delete<{ message: string }>(`/admin/reviews/${id}`),
  
  // Bookings Management
  getBookings: (params?: { status?: string }): Promise<AxiosResponse<{ bookings: Booking[] }>> =>
    api.get<{ bookings: Booking[] }>('/admin/bookings', { params }),
  
  updateBooking: (id: number, data: { status?: string; notes?: string }): Promise<AxiosResponse<{ booking: Booking; message: string }>> =>
    api.put<{ booking: Booking; message: string }>(`/admin/bookings/${id}`, data),
  
  deleteBooking: (id: number): Promise<AxiosResponse<{ message: string }>> =>
    api.delete<{ message: string }>(`/admin/bookings/${id}`),
  
  // Categories Management
  getCategories: (): Promise<AxiosResponse<{ categories: Category[] }>> =>
    api.get<{ categories: Category[] }>('/admin/categories'),
  
  createCategory: (data: { name: string; description?: string }): Promise<AxiosResponse<{ category: Category; message: string }>> =>
    api.post<{ category: Category; message: string }>('/admin/categories', data),
  
  updateCategory: (id: number, data: { name?: string; description?: string }): Promise<AxiosResponse<{ category: Category; message: string }>> =>
    api.put<{ category: Category; message: string }>(`/admin/categories/${id}`, data),
  
  deleteCategory: (id: number): Promise<AxiosResponse<{ message: string }>> =>
    api.delete<{ message: string }>(`/admin/categories/${id}`),
  
  // Dishes Management
  getDishes: (params?: { category_id?: number; status?: string }): Promise<AxiosResponse<{ dishes: Dish[] }>> =>
    api.get<{ dishes: Dish[] }>('/admin/dishes', { params }),
  
  createDish: (data: DishFormData): Promise<AxiosResponse<{ dish: Dish; message: string }>> =>
    api.post<{ dish: Dish; message: string }>('/admin/dishes', data),
  
  updateDish: (id: number, data: Partial<DishFormData>): Promise<AxiosResponse<{ dish: Dish; message: string }>> =>
    api.put<{ dish: Dish; message: string }>(`/admin/dishes/${id}`, data),
  
  deleteDish: (id: number): Promise<AxiosResponse<{ message: string }>> =>
    api.delete<{ message: string }>(`/admin/dishes/${id}`),
  
  // Orders Management
  getOrders: (params?: { status?: string }): Promise<AxiosResponse<{ orders: Order[] }>> =>
    api.get<{ orders: Order[] }>('/admin/orders', { params }),
  
  getOrderDetail: (orderId: number): Promise<AxiosResponse<{ order: Order }>> =>
    api.get<{ order: Order }>(`/admin/orders/${orderId}`),
  
  updateOrderStatus: (id: number, status: string): Promise<AxiosResponse<{ order: Order; message: string }>> =>
    api.put<{ order: Order; message: string }>(`/admin/orders/${id}`, { status }),
  
  deleteOrder: (id: number): Promise<AxiosResponse<{ message: string }>> =>
    api.delete<{ message: string }>(`/admin/orders/${id}`),
  
  // Complaints Management
  getComplaints: (): Promise<AxiosResponse<{ complaints: any[] }>> =>
    api.get<{ complaints: any[] }>('/admin/complaints'),
  
  updateComplaint: (id: number, data: { status: string; admin_response?: string }): Promise<AxiosResponse<{ complaint: any; message: string }>> =>
    api.put<{ complaint: any; message: string }>(`/admin/complaints/${id}`, data),
  
  // Loyalty Management
  getLoyaltyTransactions: (userId: number): Promise<AxiosResponse<{ transactions: any[] }>> =>
    api.get<{ transactions: any[] }>(`/admin/loyalty/transactions/${userId}`),
  
  adjustLoyaltyPoints: (userId: number, data: { points: number; reason: string }): Promise<AxiosResponse<{ message: string }>> =>
    api.post<{ message: string }>(`/admin/loyalty/adjust/${userId}`, data),
  
  // Reports
  getRevenue: (period: string = 'month'): Promise<AxiosResponse<any>> => {
    const daysMap: { [key: string]: number } = { week: 7, month: 30, year: 365 }
    const days = daysMap[period] || 30
    return api.get('/admin/reports/revenue', { params: { days } })
  },
  
  getTopDishes: (): Promise<AxiosResponse<{ top_dishes: TopDish[] }>> =>
    api.get<{ top_dishes: TopDish[] }>('/admin/reports/top-dishes'),
  
  getSentiment: (): Promise<AxiosResponse<any>> =>
    api.get('/admin/reports/sentiment'),
}

// Payment API
export const paymentAPI = {
  createPayment: (data: { order_id: number; amount: number; order_desc?: string; bank_code?: string }): Promise<AxiosResponse<{ payment_url: string; order_id: number }>> =>
    api.post<{ payment_url: string; order_id: number }>('/payment/create', data),
  
  verifyPayment: (params: Record<string, string>): Promise<AxiosResponse<{ success: boolean; order_id: string; amount: number; message: string }>> =>
    api.get<{ success: boolean; order_id: string; amount: number; message: string }>('/payment/return', { params }),
}

// Promotions API
export const promotionsAPI = {
  getAvailable: (): Promise<AxiosResponse<any[]>> =>
    api.get('/promotions/available'),
  
  validate: (data: { code: string; order_amount: number }): Promise<AxiosResponse<any>> =>
    api.post('/promotions/validate', data),
  
  apply: (data: { order_id: number; promotion_code: string }): Promise<AxiosResponse<any>> =>
    api.post('/promotions/apply', data),
  
  getAll: (): Promise<AxiosResponse<any[]>> =>
    api.get('/promotions'),
  
  create: (data: any): Promise<AxiosResponse<any>> =>
    api.post('/promotions', data),
  
  update: (id: number, data: any): Promise<AxiosResponse<any>> =>
    api.put(`/promotions/${id}`, data),
  
  delete: (id: number): Promise<AxiosResponse<any>> =>
    api.delete(`/promotions/${id}`),
  
  getStats: (id: number): Promise<AxiosResponse<any>> =>
    api.get(`/promotions/${id}/stats`),
}

// Loyalty API
export const loyaltyAPI = {
  getProfile: (): Promise<AxiosResponse<any>> =>
    api.get('/loyalty/profile'),
  
  getTransactions: (): Promise<AxiosResponse<any[]>> =>
    api.get('/loyalty/transactions'),
  
  redeemPoints: (data: { points: number; order_id?: number }): Promise<AxiosResponse<any>> =>
    api.post('/loyalty/redeem', data),
  
  getUsers: (): Promise<AxiosResponse<any[]>> =>
    api.get('/loyalty/users'),
  
  adjustPoints: (data: { user_id: number; points: number; reason: string }): Promise<AxiosResponse<any>> =>
    api.post('/loyalty/adjust', data),
  
  giveBonus: (data: { user_id: number; points: number; reason: string }): Promise<AxiosResponse<any>> =>
    api.post('/loyalty/give-bonus', data),
  
  getTierInfo: (): Promise<AxiosResponse<any>> =>
    api.get('/loyalty/tiers/info'),
}

// Complaints API
export const complaintsAPI = {
  create: (data: { subject: string; description: string; order_id?: number; priority?: string }): Promise<AxiosResponse<any>> =>
    api.post('/complaints', data),
  
  getMy: (status?: string): Promise<AxiosResponse<any[]>> =>
    api.get('/complaints', { params: { status } }),
  
  getDetail: (id: number): Promise<AxiosResponse<any>> =>
    api.get(`/complaints/${id}`),
  
  update: (id: number, data: any): Promise<AxiosResponse<any>> =>
    api.put(`/complaints/${id}`, data),
  
  delete: (id: number): Promise<AxiosResponse<any>> =>
    api.delete(`/complaints/${id}`),
  
  getAll: (params?: { status?: string; priority?: string }): Promise<AxiosResponse<any[]>> =>
    api.get('/complaints/all', { params }),
  
  respond: (id: number, data: { response: string }): Promise<AxiosResponse<any>> =>
    api.post(`/complaints/${id}/respond`, data),
  
  resolve: (id: number, data?: { response?: string }): Promise<AxiosResponse<any>> =>
    api.post(`/complaints/${id}/resolve`, data),
  
  close: (id: number): Promise<AxiosResponse<any>> =>
    api.post(`/complaints/${id}/close`),
  
  updatePriority: (id: number, data: { priority: string }): Promise<AxiosResponse<any>> =>
    api.put(`/complaints/${id}/priority`, data),
  
  getStats: (): Promise<AxiosResponse<any>> =>
    api.get('/complaints/stats'),
}

export default api
