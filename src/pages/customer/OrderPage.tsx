import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ShoppingCart, Clock, CheckCircle, XCircle, Package, CreditCard, Banknote, Trash2, Eye } from 'lucide-react'
import { customerAPI, paymentAPI } from '@/services/api'
import type { Order } from '@/types'
import { toast } from 'react-hot-toast'

export default function OrderPage() {
  const navigate = useNavigate()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [paymentLoading, setPaymentLoading] = useState<number | null>(null)
  const [cancelLoading, setCancelLoading] = useState<number | null>(null)
  const [codLoading, setCODLoading] = useState<number | null>(null)

  useEffect(() => {
    loadOrders()
  }, [])

  const loadOrders = async () => {
    try {
      setLoading(true)
      const response = await customerAPI.getOrders()
      setOrders(response.data.orders)
    } catch (error: unknown) {
      if (error && typeof error === 'object' && 'response' in error) {
        const err = error as { response?: { data?: { message?: string } } }
        setError(err.response?.data?.message || 'Không thể tải đơn hàng')
      } else {
        setError('Không thể tải đơn hàng')
      }
      console.error('Error loading orders:', error)
    } finally {
      setLoading(false)
    }
  }

  const handlePayment = async (order: Order) => {
    try {
      setPaymentLoading(order.id)
      
      const response = await paymentAPI.createPayment({
        order_id: order.id,
        amount: order.total_amount,
        order_desc: `Thanh toán đơn hàng #${order.id}`
      })
      
      // Redirect to VNPay payment page
      window.location.href = response.data.payment_url
    } catch (error) {
      console.error('Payment error:', error)
      toast.error('Không thể tạo thanh toán. Vui lòng thử lại.')
      setPaymentLoading(null)
    }
  }

  const handleCancelOrder = async (orderId: number) => {
    if (!confirm('Bạn có chắc muốn hủy đơn hàng này?')) {
      return
    }

    try {
      setCancelLoading(orderId)
      await customerAPI.cancelOrder(orderId)
      toast.success('Đã hủy đơn hàng')
      loadOrders() // Reload to get updated status
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Không thể hủy đơn hàng')
    } finally {
      setCancelLoading(null)
    }
  }

  const handleCODPayment = async (orderId: number) => {
    try {
      setCODLoading(orderId)
      await customerAPI.setCODPayment(orderId)
      toast.success('Đã chọn thanh toán khi nhận hàng')
      loadOrders() // Reload to get updated payment method
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Không thể chọn phương thức thanh toán')
    } finally {
      setCODLoading(null)
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="h-5 w-5 text-yellow-500" />
      case 'confirmed':
        return <Package className="h-5 w-5 text-blue-500" />
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-500" />
      case 'cancelled':
        return <XCircle className="h-5 w-5 text-red-500" />
      default:
        return <Clock className="h-5 w-5 text-gray-500" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800'
      case 'confirmed':
        return 'bg-blue-100 text-blue-800'
      case 'completed':
        return 'bg-green-100 text-green-800'
      case 'cancelled':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending':
        return 'Chờ xác nhận'
      case 'confirmed':
        return 'Đã xác nhận'
      case 'completed':
        return 'Hoàn thành'
      case 'cancelled':
        return 'Đã hủy'
      default:
        return status
    }
  }

  const formatDateTime = (datetime: string) => {
    const date = new Date(datetime)
    return {
      date: date.toLocaleDateString('vi-VN'),
      time: date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-gray-600">Đang tải đơn hàng...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-[calc(100vh-16rem)]">
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold mb-2">Đơn hàng của tôi</h1>
            <p className="text-gray-600">Theo dõi lịch sử và trạng thái đơn hàng</p>
          </div>

      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-md">
          {error}
        </div>
      )}

      {orders.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <ShoppingCart className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 text-lg mb-4">Bạn chưa có đơn hàng nào</p>
            <Button onClick={() => window.location.href = '/menu'}>
              Đặt món ngay
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {orders.map(order => {
            const { date, time } = formatDateTime(order.created_at)
            return (
              <Card key={order.id}>
                <CardHeader>
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                    <div>
                      <CardTitle className="text-xl mb-2">
                        Đơn hàng #{order.id}
                      </CardTitle>
                      <p className="text-sm text-gray-600">
                        {date} lúc {time}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 mt-2 md:mt-0">
                      {getStatusIcon(order.status)}
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                        {getStatusText(order.status)}
                      </span>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {/* Order items */}
                  {order.items && order.items.length > 0 && (
                    <div className="space-y-3 mb-4">
                      {order.items.map((item, index) => (
                        <div key={index} className="flex justify-between items-center">
                          <div className="flex-1">
                            <p className="font-medium">{item.dish?.name || 'Món ăn'}</p>
                            <p className="text-sm text-gray-600">x{item.quantity}</p>
                          </div>
                          <p className="font-medium">
                            {(item.price * item.quantity).toLocaleString()}đ
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Total */}
                  <div className="border-t pt-3">
                    <div className="flex justify-between items-center mb-3">
                      <span className="font-semibold text-lg">Tổng cộng:</span>
                      <span className="font-bold text-xl text-primary">
                        {order.total_amount.toLocaleString()}đ
                      </span>
                    </div>
                    
                    {/* Payment status */}
                    <div className="mb-3">
                      <div className="flex items-center gap-2 text-sm">
                        <span className="text-gray-600">Thanh toán:</span>
                        {order.payment_status === 'paid' ? (
                          <span className="text-green-600 font-medium">
                            ✓ Đã thanh toán
                          </span>
                        ) : order.payment_status === 'failed' ? (
                          <span className="text-red-600 font-medium">
                            ✗ Thanh toán thất bại
                          </span>
                        ) : order.payment_method === 'cod' ? (
                          <span className="text-blue-600 font-medium">
                            💵 Thanh toán khi nhận hàng
                          </span>
                        ) : (
                          <span className="text-yellow-600 font-medium">
                            ⏳ Chưa thanh toán
                          </span>
                        )}
                      </div>
                    </div>
                    
                    {/* Action buttons */}
                    <div className="flex flex-wrap gap-2">
                      {/* View details button - always show for all orders */}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => navigate(`/orders/${order.id}`)}
                        className="gap-2"
                      >
                        <Eye className="h-4 w-4" />
                        Xem chi tiết
                      </Button>
                      
                      {/* Show other action buttons only for non-cancelled orders */}
                      {order.status !== 'cancelled' && (
                        <>
                          {/* Show payment buttons for unpaid orders */}
                          {order.payment_status !== 'paid' && order.payment_method !== 'cod' && (
                          <>
                            <Button
                              size="sm"
                              onClick={() => handlePayment(order)}
                              disabled={paymentLoading === order.id}
                              className="gap-2"
                            >
                              {paymentLoading === order.id ? (
                                <>
                                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                  Đang xử lý...
                                </>
                              ) : (
                                <>
                                  <CreditCard className="h-4 w-4" />
                                  Thanh toán VNPay
                                </>
                              )}
                            </Button>

                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleCODPayment(order.id)}
                              disabled={codLoading === order.id}
                              className="gap-2"
                            >
                              {codLoading === order.id ? (
                                <>
                                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                                  Đang xử lý...
                                </>
                              ) : (
                                <>
                                  <Banknote className="h-4 w-4" />
                                  Thanh toán khi nhận
                                </>
                              )}
                            </Button>
                          </>
                        )}

                        {/* Show cancel button for pending orders */}
                        {order.status === 'pending' && (
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleCancelOrder(order.id)}
                            disabled={cancelLoading === order.id}
                            className="gap-2"
                          >
                            {cancelLoading === order.id ? (
                              <>
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                Đang hủy...
                              </>
                            ) : (
                              <>
                                <Trash2 className="h-4 w-4" />
                                Hủy đơn
                              </>
                            )}
                          </Button>
                        )}
                        </>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
        </div>
      </div>
    </div>
  )
}
