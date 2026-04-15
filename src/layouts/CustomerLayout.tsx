import { Outlet, Link, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { UtensilsCrossed, ShoppingCart, LogOut, User, ChevronDown, Award, ShoppingBag, Calendar, Gift, MessageSquare, Menu, X } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import ChatBot from '@/components/ChatBot'
import { useState, useRef, useEffect } from 'react'

export default function CustomerLayout() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Mobile menu button */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setIsSidebarOpen(true)}
            >
              <Menu className="h-6 w-6" />
            </Button>

            {/* Logo - centered on mobile, left on desktop */}
            <Link to="/" className="flex items-center space-x-2 md:flex-none absolute left-1/2 transform -translate-x-1/2 md:relative md:left-auto md:transform-none">
              <UtensilsCrossed className="h-8 w-8 text-primary" />
              <span className="text-2xl font-bold text-gray-900">Nhà Hàng</span>
            </Link>

            <nav className="hidden md:flex space-x-8">
              <Link 
                to="/" 
                className="text-gray-700 hover:text-primary transition-colors"
              >
                Trang chủ
              </Link>
              <Link 
                to="/menu" 
                className="text-gray-700 hover:text-primary transition-colors"
              >
                Thực đơn
              </Link>
              <Link 
                to="/booking" 
                className="text-gray-700 hover:text-primary transition-colors"
              >
                Đặt bàn
              </Link>
              <Link 
                to="/reviews" 
                className="text-gray-700 hover:text-primary transition-colors"
              >
                Đánh giá
              </Link>
            </nav>

            <div className="flex items-center space-x-4">
              <Button 
                variant="ghost" 
                size="icon"
                onClick={() => navigate('/cart')}
              >
                <ShoppingCart className="h-5 w-5" />
              </Button>
              
              {/* User Dropdown Menu - Hidden on mobile */}
              <div className="hidden md:block relative" ref={dropdownRef}>
                <button
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <User className="h-5 w-5 text-gray-600" />
                  <span className="text-sm font-medium text-gray-900">{user?.name}</span>
                  <ChevronDown className={`h-4 w-4 text-gray-600 transition-transform ${
                    isDropdownOpen ? 'rotate-180' : ''
                  }`} />
                </button>

                {/* Dropdown Menu */}
                {isDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
                    {/* User Info Header */}
                    <div className="px-4 py-3 border-b border-gray-100">
                      <p className="text-sm font-semibold text-gray-900">{user?.name}</p>
                      <p className="text-xs text-gray-500">{user?.email}</p>
                    </div>

                    {/* Menu Items */}
                    <div className="py-2">
                      <button
                        onClick={() => {
                          navigate('/profile')
                          setIsDropdownOpen(false)
                        }}
                        className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-600 transition-colors"
                      >
                        <User className="h-4 w-4" />
                        <span>Thông tin cá nhân</span>
                      </button>

                      <button
                        onClick={() => {
                          navigate('/loyalty')
                          setIsDropdownOpen(false)
                        }}
                        className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-600 transition-colors"
                      >
                        <Award className="h-4 w-4" />
                        <span>Tích điểm</span>
                      </button>

                      <button
                        onClick={() => {
                          navigate('/orders')
                          setIsDropdownOpen(false)
                        }}
                        className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-600 transition-colors"
                      >
                        <ShoppingBag className="h-4 w-4" />
                        <span>Đơn hàng</span>
                      </button>

                      <button
                        onClick={() => {
                          navigate('/booking-history')
                          setIsDropdownOpen(false)
                        }}
                        className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-600 transition-colors"
                      >
                        <Calendar className="h-4 w-4" />
                        <span>Lịch đặt bàn</span>
                      </button>

                      <button
                        onClick={() => {
                          navigate('/promotions')
                          setIsDropdownOpen(false)
                        }}
                        className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-600 transition-colors"
                      >
                        <Gift className="h-4 w-4" />
                        <span>Khuyến mãi</span>
                      </button>

                      <button
                        onClick={() => {
                          navigate('/complaints')
                          setIsDropdownOpen(false)
                        }}
                        className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-600 transition-colors"
                      >
                        <MessageSquare className="h-4 w-4" />
                        <span>Liên hệ</span>
                      </button>
                    </div>

                    {/* Logout Button */}
                    <div className="border-t border-gray-100 pt-2">
                      <button
                        onClick={() => {
                          handleLogout()
                          setIsDropdownOpen(false)
                        }}
                        className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <LogOut className="h-4 w-4" />
                        <span>Đăng xuất</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Sidebar */}
      {isSidebarOpen && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
            onClick={() => setIsSidebarOpen(false)}
          />
          
          {/* Sidebar */}
          <div className="fixed top-0 left-0 h-full w-80 bg-white shadow-xl z-50 md:hidden transform transition-transform duration-300">
            <div className="h-full overflow-y-auto p-4">
              {/* Close button */}
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-2">
                  <UtensilsCrossed className="h-6 w-6 text-primary" />
                  <span className="text-xl font-bold">Menu</span>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsSidebarOpen(false)}
                >
                  <X className="h-6 w-6" />
                </Button>
              </div>

              {/* User Info */}
              <div className="px-4 py-3 bg-orange-50 rounded-lg mb-4">
                <p className="text-sm font-semibold text-gray-900">{user?.name}</p>
                <p className="text-xs text-gray-500">{user?.email}</p>
              </div>

              {/* Navigation Links */}
              <nav className="space-y-1 mb-6">
                <Link
                  to="/"
                  onClick={() => setIsSidebarOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-orange-50 hover:text-orange-600 rounded-lg transition-colors"
                >
                  <UtensilsCrossed className="h-5 w-5" />
                  <span>Trang chủ</span>
                </Link>
                <Link
                  to="/menu"
                  onClick={() => setIsSidebarOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-orange-50 hover:text-orange-600 rounded-lg transition-colors"
                >
                  <UtensilsCrossed className="h-5 w-5" />
                  <span>Thực đơn</span>
                </Link>
                <Link
                  to="/booking"
                  onClick={() => setIsSidebarOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-orange-50 hover:text-orange-600 rounded-lg transition-colors"
                >
                  <Calendar className="h-5 w-5" />
                  <span>Đặt bàn</span>
                </Link>
                <Link
                  to="/reviews"
                  onClick={() => setIsSidebarOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-orange-50 hover:text-orange-600 rounded-lg transition-colors"
                >
                  <MessageSquare className="h-5 w-5" />
                  <span>Đánh giá</span>
                </Link>
              </nav>

              {/* Divider */}
              <div className="border-t border-gray-200 my-4"></div>

              {/* User Menu Items */}
              <div className="space-y-1">
                <button
                  onClick={() => {
                    navigate('/profile')
                    setIsSidebarOpen(false)
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-orange-50 hover:text-orange-600 rounded-lg transition-colors"
                >
                  <User className="h-5 w-5" />
                  <span>Thông tin cá nhân</span>
                </button>

                <button
                  onClick={() => {
                    navigate('/loyalty')
                    setIsSidebarOpen(false)
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-orange-50 hover:text-orange-600 rounded-lg transition-colors"
                >
                  <Award className="h-5 w-5" />
                  <span>Tích điểm</span>
                </button>

                <button
                  onClick={() => {
                    navigate('/orders')
                    setIsSidebarOpen(false)
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-orange-50 hover:text-orange-600 rounded-lg transition-colors"
                >
                  <ShoppingBag className="h-5 w-5" />
                  <span>Đơn hàng</span>
                </button>

                <button
                  onClick={() => {
                    navigate('/booking-history')
                    setIsSidebarOpen(false)
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-orange-50 hover:text-orange-600 rounded-lg transition-colors"
                >
                  <Calendar className="h-5 w-5" />
                  <span>Lịch đặt bàn</span>
                </button>

                <button
                  onClick={() => {
                    navigate('/promotions')
                    setIsSidebarOpen(false)
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-orange-50 hover:text-orange-600 rounded-lg transition-colors"
                >
                  <Gift className="h-5 w-5" />
                  <span>Khuyến mãi</span>
                </button>

                <button
                  onClick={() => {
                    navigate('/complaints')
                    setIsSidebarOpen(false)
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-orange-50 hover:text-orange-600 rounded-lg transition-colors"
                >
                  <MessageSquare className="h-5 w-5" />
                  <span>Liên hệ</span>
                </button>
              </div>

              {/* Divider */}
              <div className="border-t border-gray-200 my-4"></div>

              {/* Logout */}
              <button
                onClick={() => {
                  handleLogout()
                  setIsSidebarOpen(false)
                }}
                className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                <LogOut className="h-5 w-5" />
                <span>Đăng xuất</span>
              </button>
            </div>
          </div>
        </>
      )}

      {/* Main content */}
      <main>
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-lg font-semibold mb-4">Về chúng tôi</h3>
              <p className="text-gray-400">
                Nhà hàng chuyên phục vụ các món ăn đặc sắc với chất lượng tuyệt vời.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Liên hệ</h3>
              <p className="text-gray-400">Email: contact@restaurant.com</p>
              <p className="text-gray-400">SĐT: 0123 456 789</p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Giờ mở cửa</h3>
              <p className="text-gray-400">Thứ 2 - Chủ nhật</p>
              <p className="text-gray-400">9:00 - 22:00</p>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-gray-700 text-center text-gray-400">
            <p>&copy; 2026 Nhà Hàng. All rights reserved.</p>
          </div>
        </div>
      </footer>

      {/* ChatBot */}
      <ChatBot />
    </div>
  )
}
