// User & Auth Types
export interface User {
  id: number
  name: string
  email: string
  phone: string
  role: 'customer' | 'staff' | 'admin'
  status: 'active' | 'locked'
  created_at: string
  avatar?: string
  address?: string
  date_of_birth?: string
  gender?: string
  loyalty_points?: number
  loyalty_tier?: string
  total_spent?: number
}

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  name: string
  email: string
  phone: string
  password: string
}

export interface AuthResponse {
  access_token: string
  refresh_token: string
  user: User
}

export interface ApiResponse<T = any> {
  message?: string
  error?: string
  data?: T
}

// Category & Dish Types
export interface Category {
  id: number
  name: string
  description: string
  created_at: string
}

export interface Dish {
  id: number
  category_id: number
  name: string
  description: string
  price: number
  image_url: string
  status: 'available' | 'unavailable'
  created_at: string
  category?: Category
}

export interface DishFormData {
  category_id: number
  name: string
  description: string
  price: number
  image_url: string
  status: 'available' | 'unavailable'
}

// Booking Types
export interface Booking {
  id: number
  user_id: number
  customer_name: string
  customer_phone?: string
  customer_email?: string
  booking_datetime: string
  booking_date: string
  booking_time: string
  number_of_guests: number
  guests: number
  notes?: string
  special_requests?: string
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed'
  created_at: string
  user?: User
}

export interface BookingFormData {
  customer_name: string
  customer_phone: string
  customer_email: string
  booking_date: string
  booking_time: string
  number_of_guests: number
  notes?: string
  booking_datetime?: string
}

// Order Types
export interface OrderItem {
  id: number
  order_id: number
  dish_id: number
  quantity: number
  price: number
  dish?: Dish
}

export interface Order {
  id: number
  user_id: number
  total_price: number
  total_amount: number
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'delivered' | 'cancelled' | 'completed' | 'processing'
  payment_status?: 'unpaid' | 'paid' | 'failed' | 'pending'
  payment_method?: string
  delivery_address?: string
  delivery_phone?: string
  delivery_name?: string
  notes?: string
  promotion_code?: string
  customer_name?: string  // Alias for display
  order_date?: string      // Alias for created_at
  created_at: string
  items?: OrderItem[]
  user?: User
}

export interface OrderFormData {
  items: Array<{
    dish_id: number
    quantity: number
  }>
  delivery_address?: string
  delivery_phone?: string
  notes?: string
}

// Review Types
export interface Review {
  id: number
  user_id: number
  dish_id: number
  rating: number
  comment: string
  sentiment?: string
  sentiment_score?: number
  created_at: string
  user?: User
  dish?: Dish
}

export interface ReviewFormData {
  dish_id: number
  rating: number
  comment: string
}

// Dashboard & Reports Types
export interface DashboardStats {
  today_orders: number
  today_bookings: number
  today_revenue: number
  dishes_available: number
  recent_orders: Order[]
  pending_bookings: Booking[]
}

export interface RevenueData {
  date: string
  revenue: number
}

export interface TopDish {
  dish_id: number
  dish_name: string
  total_orders: number
  total_quantity: number
  total_revenue: number
}

export interface SentimentAnalysis {
  total_reviews: number
  positive: number
  negative: number
  neutral: number
  average_sentiment_score: number
  recent_reviews: Array<{
    review_id: number
    rating: number
    comment: string
    sentiment: string
    sentiment_score: number
    created_at: string
  }>
}

// Admin Types
export interface SystemStats {
  total_users: number
  staff_count: number
  customer_count: number
  active_users: number
}

export interface UserFormData {
  name: string
  email: string
  phone: string
  password?: string
  role: 'customer' | 'staff' | 'admin'
  status: 'active' | 'locked'
}
