import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, CreditCard, DollarSign, Tag, X } from 'lucide-react'
import { customerAPI } from '@/services/api'
import { toast } from 'react-hot-toast'
import type { Dish } from '@/types'

interface CartItem {
  dish: Dish
  quantity: number
}

interface AppliedPromotion {
  id: number
  code: string
  discount_amount: number
}

export default function CheckoutPage() {
  const navigate = useNavigate()
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [promotionCode, setPromotionCode] = useState('')
  const [applyingPromotion, setApplyingPromotion] = useState(false)
  const [appliedPromotion, setAppliedPromotion] = useState<AppliedPromotion | null>(null)
  
  const [formData, setFormData] = useState({
    name: '',
    delivery_address: '',
    phone: '',
    notes: '',
    payment_method: 'cod'
  })

  const loadCart = useCallback(async () => {
    try {
      setLoading(true)
      const savedCart = localStorage.getItem('cart')
      if (!savedCart) {
        toast.error('Giỏ hàng trống')
        navigate('/cart')
        return
      }

      const cart: { [key: number]: number } = JSON.parse(savedCart)
      const response = await customerAPI.getMenu()
      const allDishes = response.data.dishes
      
      const items: CartItem[] = Object.entries(cart).map(([dishId, quantity]) => {
        const dish = allDishes.find((d: Dish) => d.id === parseInt(dishId))
        return { dish: dish!, quantity }
      }).filter(item => item.dish)

      if (items.length === 0) {
        toast.error('Giỏ hàng trống')
        navigate('/cart')
        return
      }

      setCartItems(items)
    } catch {
      toast.error('Không thể tải giỏ hàng')
      navigate('/cart')
    } finally {
      setLoading(false)
    }
  }, [navigate])

  const loadUserProfile = useCallback(async () => {
    try {
      const response = await customerAPI.getProfile()
      const user = response.data.user
      
      // Điền thông tin user vào form nếu có
      setFormData(prev => ({
        ...prev,
        name: user.name || prev.name,
        phone: user.phone || prev.phone,
        delivery_address: user.address || prev.delivery_address
      }))
    } catch {
      // Không hiện lỗi nếu không load được profile, user có thể nhập thủ công
      console.log('Could not load user profile')
    }
  }, [])

  useEffect(() => {
    loadCart()
    loadUserProfile()
  }, [loadCart, loadUserProfile])

  const getTotal = () => {
    return cartItems.reduce((sum, item) => sum + item.dish.price * item.quantity, 0)
  }

  const getDiscountAmount = () => {
    return appliedPromotion ? appliedPromotion.discount_amount : 0
  }

  const getFinalTotal = () => {
    return getTotal() - getDiscountAmount()
  }

  const handleApplyPromotion = async () => {
    if (!promotionCode.trim()) {
      toast.error('Vui lòng nhập mã khuyến mãi')
      return
    }

    try {
      setApplyingPromotion(true)
      const response = await customerAPI.validatePromotion({
        code: promotionCode,
        order_amount: getTotal()
      })
      
      setAppliedPromotion({
        id: response.data.promotion.id,
        code: promotionCode,
        discount_amount: response.data.discount_amount
      })
      
      toast.success(`Áp dụng mã giảm giá thành công! Giảm ${response.data.discount_amount.toLocaleString()}đ`)
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Mã khuyến mãi không hợp lệ')
    } finally {
      setApplyingPromotion(false)
    }
  }

  const handleRemovePromotion = () => {
    setAppliedPromotion(null)
    setPromotionCode('')
    toast.success('Đã xóa mã giảm giá')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name.trim()) {
      toast.error('Vui lòng nhập họ và tên')
      return
    }

    if (!formData.delivery_address.trim()) {
      toast.error('Vui lòng nhập địa chỉ giao hàng')
      return
    }

    if (!formData.phone.trim()) {
      toast.error('Vui lòng nhập số điện thoại')
      return
    }

    try {
      setSubmitting(true)
      
      const orderData = {
        items: cartItems.map(item => ({
          dish_id: item.dish.id,
          quantity: item.quantity,
          price: item.dish.price
        })),
        name: formData.name,
        delivery_address: formData.delivery_address,
        phone: formData.phone,
        notes: formData.notes,
        payment_method: formData.payment_method,
        promotion_code: appliedPromotion ? appliedPromotion.code : undefined
      }

      const response = await customerAPI.createOrder(orderData)
      
      // Xóa giỏ hàng
      localStorage.removeItem('cart')
      
      toast.success('Đặt hàng thành công!')
      
      // Nếu thanh toán VNPay, chuyển đến trang thanh toán
      if (formData.payment_method === 'vnpay' && response.data.payment_url) {
        window.location.href = response.data.payment_url
      } else {
        navigate('/orders')
      }
    } catch {
      toast.error('Đặt hàng thất bại')
    } finally {
      setSubmitting(false)
    }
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
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6 flex items-center gap-4">
          <Button
            variant="outline"
            onClick={() => navigate('/cart')}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Quay lại giỏ hàng
          </Button>
          <h1 className="text-3xl font-bold">Thanh toán</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Form thông tin */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Thông tin giao hàng</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Họ và tên <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      placeholder="Nhập họ và tên người nhận"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Địa chỉ giao hàng <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={formData.delivery_address}
                      onChange={(e) => setFormData({ ...formData, delivery_address: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành phố"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Số điện thoại <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      placeholder="Nhập số điện thoại"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Ghi chú (tùy chọn)
                    </label>
                    <textarea
                      rows={3}
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      placeholder="Ghi chú cho đơn hàng..."
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                      Phương thức thanh toán
                    </label>
                    <div className="space-y-3">
                      <label className="flex items-start p-4 border-2 rounded-lg cursor-pointer hover:border-orange-500 transition-colors">
                        <input
                          type="radio"
                          name="payment_method"
                          value="cod"
                          checked={formData.payment_method === 'cod'}
                          onChange={(e) => setFormData({ ...formData, payment_method: e.target.value })}
                          className="mt-1 mr-3"
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <DollarSign className="h-5 w-5 text-green-600" />
                            <span className="font-medium">Thanh toán khi nhận hàng (COD)</span>
                          </div>
                          <p className="text-sm text-gray-500 mt-1">Thanh toán bằng tiền mặt khi nhận hàng</p>
                        </div>
                      </label>

                      <label className="flex items-start p-4 border-2 rounded-lg cursor-pointer hover:border-orange-500 transition-colors">
                        <input
                          type="radio"
                          name="payment_method"
                          value="vnpay"
                          checked={formData.payment_method === 'vnpay'}
                          onChange={(e) => setFormData({ ...formData, payment_method: e.target.value })}
                          className="mt-1 mr-3"
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <CreditCard className="h-5 w-5 text-blue-600" />
                            <span className="font-medium">Thanh toán VNPay</span>
                          </div>
                          <p className="text-sm text-gray-500 mt-1">Thanh toán qua VNPay, ATM, Visa, MasterCard</p>
                        </div>
                      </label>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    className="w-full bg-orange-500 hover:bg-orange-600"
                    size="lg"
                    disabled={submitting}
                  >
                    {submitting ? 'Đang xử lý...' : 'Xác nhận đặt hàng'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Thông tin đơn hàng */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle>Đơn hàng của bạn</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {cartItems.map(item => (
                  <div key={item.dish.id} className="flex justify-between text-sm">
                    <div className="flex-1">
                      <p className="font-medium">{item.dish.name}</p>
                      <p className="text-gray-500">x{item.quantity}</p>
                    </div>
                    <p className="font-medium">
                      {(item.dish.price * item.quantity).toLocaleString()}đ
                    </p>
                  </div>
                ))}

                <div className="border-t pt-4 space-y-3">
                  {/* Mã khuyến mãi */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Tag className="h-4 w-4 inline mr-1" />
                      Mã giảm giá
                    </label>
                    {appliedPromotion ? (
                      <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
                        <div>
                          <p className="text-sm font-medium text-green-800">{appliedPromotion.code}</p>
                          <p className="text-xs text-green-600">-{appliedPromotion.discount_amount.toLocaleString()}đ</p>
                        </div>
                        <button
                          onClick={handleRemovePromotion}
                          className="text-red-500 hover:text-red-700"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={promotionCode}
                          onChange={(e) => setPromotionCode(e.target.value.toUpperCase())}
                          placeholder="Nhập mã..."
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                        />
                        <Button
                          onClick={handleApplyPromotion}
                          disabled={applyingPromotion || !promotionCode.trim()}
                          className="bg-orange-500 hover:bg-orange-600"
                        >
                          {applyingPromotion ? 'Đang kiểm tra...' : 'Áp dụng'}
                        </Button>
                      </div>
                    )}
                  </div>

                  {/* Tổng tiền */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Tạm tính:</span>
                      <span>{getTotal().toLocaleString()}đ</span>
                    </div>
                    {appliedPromotion && (
                      <div className="flex justify-between text-sm text-green-600">
                        <span>Giảm giá:</span>
                        <span>-{getDiscountAmount().toLocaleString()}đ</span>
                      </div>
                    )}
                    <div className="flex justify-between text-lg font-bold border-t pt-2">
                      <span>Tổng cộng:</span>
                      <span className="text-orange-500">{getFinalTotal().toLocaleString()}đ</span>
                    </div>
                  </div>
                </div>

                <div className="text-xs text-gray-500 space-y-1">
                  <p>• Phí vận chuyển sẽ được tính khi giao hàng</p>
                  <p>• Kiểm tra kỹ thông tin trước khi đặt hàng</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
