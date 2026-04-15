import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ShoppingCart, Plus, Minus, Trash2, ArrowLeft } from 'lucide-react'
import { customerAPI } from '@/services/api'
import type { Dish } from '@/types'

interface CartItem {
  dish: Dish
  quantity: number
}

export default function CartPage() {
  const navigate = useNavigate()
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadCart()
  }, [])

  const loadCart = async () => {
    try {
      setLoading(true)
      // Load cart từ localStorage
      const savedCart = localStorage.getItem('cart')
      if (!savedCart) {
        setLoading(false)
        return
      }

      const cart: { [key: number]: number } = JSON.parse(savedCart)
      
      // Load thông tin món ăn từ API
      const response = await customerAPI.getMenu()
      const allDishes = response.data.dishes
      
      const items: CartItem[] = Object.entries(cart).map(([dishId, quantity]) => {
        const dish = allDishes.find((d: Dish) => d.id === parseInt(dishId))
        return { dish: dish!, quantity }
      }).filter(item => item.dish) // Loại bỏ món không tồn tại

      setCartItems(items)
    } catch (error) {
      console.error('Error loading cart:', error)
    } finally {
      setLoading(false)
    }
  }

  const updateQuantity = (dishId: number, change: number) => {
    setCartItems(prev => {
      const newItems = prev.map(item => {
        if (item.dish.id === dishId) {
          const newQuantity = item.quantity + change
          return { ...item, quantity: Math.max(1, newQuantity) }
        }
        return item
      })
      
      // Cập nhật localStorage
      const cart: { [key: number]: number } = {}
      newItems.forEach(item => {
        cart[item.dish.id] = item.quantity
      })
      localStorage.setItem('cart', JSON.stringify(cart))
      
      return newItems
    })
  }

  const removeItem = (dishId: number) => {
    setCartItems(prev => {
      const newItems = prev.filter(item => item.dish.id !== dishId)
      
      // Cập nhật localStorage
      const cart: { [key: number]: number } = {}
      newItems.forEach(item => {
        cart[item.dish.id] = item.quantity
      })
      localStorage.setItem('cart', JSON.stringify(cart))
      
      return newItems
    })
  }

  const getTotal = () => {
    return cartItems.reduce((sum, item) => sum + item.dish.price * item.quantity, 0)
  }

  const handleCheckout = async () => {
    if (cartItems.length === 0) return
    
    // Chuyển đến trang checkout
    navigate('/checkout')
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Đang tải...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 min-h-[calc(100vh-16rem)]">
      {/* Header */}
      <div className="mb-6 flex items-center gap-4">
        <Button
          variant="outline"
          onClick={() => navigate('/menu')}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Tiếp tục mua hàng
        </Button>
        <h1 className="text-3xl font-bold">Giỏ hàng</h1>
      </div>

      {cartItems.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <ShoppingCart className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 text-lg mb-4">Giỏ hàng trống</p>
            <Button onClick={() => navigate('/menu')}>
              Xem thực đơn
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cartItems.map(item => (
              <Card key={item.dish.id}>
                <CardContent className="p-4">
                  <div className="flex gap-4">
                    {/* Image */}
                    <img
                      src={item.dish.image_url}
                      alt={item.dish.name}
                      className="w-24 h-24 object-cover rounded"
                    />
                    
                    {/* Info */}
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg">{item.dish.name}</h3>
                      <p className="text-gray-600 text-sm mt-1">{item.dish.description}</p>
                      <p className="text-orange-500 font-bold mt-2">
                        {item.dish.price.toLocaleString('vi-VN')}đ
                      </p>
                    </div>

                    {/* Quantity Controls */}
                    <div className="flex flex-col items-end gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeItem(item.dish.id)}
                        className="text-red-500 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                      
                      <div className="flex items-center gap-2 border rounded">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => updateQuantity(item.dish.id, -1)}
                          disabled={item.quantity <= 1}
                        >
                          <Minus className="h-4 w-4" />
                        </Button>
                        <span className="w-12 text-center">{item.quantity}</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => updateQuantity(item.dish.id, 1)}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>

                      <p className="text-sm font-semibold">
                        {(item.dish.price * item.quantity).toLocaleString('vi-VN')}đ
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle>Tổng đơn hàng</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Tổng phụ</span>
                    <span>{getTotal().toLocaleString('vi-VN')}đ</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Phí vận chuyển</span>
                    <span className="text-green-600">Miễn phí</span>
                  </div>
                  <div className="border-t pt-2 flex justify-between font-bold text-lg">
                    <span>Tổng cộng</span>
                    <span className="text-orange-500">
                      {getTotal().toLocaleString('vi-VN')}đ
                    </span>
                  </div>
                </div>

                <Button 
                  className="w-full bg-orange-500 hover:bg-orange-600"
                  onClick={handleCheckout}
                >
                  Đặt hàng
                </Button>

                <p className="text-xs text-gray-500 text-center">
                  Bằng việc đặt hàng, bạn đồng ý với điều khoản sử dụng
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  )
}
