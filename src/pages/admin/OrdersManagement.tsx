import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Eye } from 'lucide-react'
import { adminAPI } from '@/services/api'
import type { Order } from '@/types'

export default function OrdersManagement() {
  const navigate = useNavigate()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    loadOrders()
  }, [])

  const loadOrders = async () => {
    try {
      setLoading(true)
      const response = await adminAPI.getOrders()
      setOrders(response.data.orders)
    } catch (error) {
      console.error('Failed to load orders:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateStatus = async (orderId: number, newStatus: string) => {
    try {
      await adminAPI.updateOrderStatus(orderId, newStatus)
      await loadOrders()
    } catch (error) {
      console.error('Failed to update order status:', error)
      alert('Không thể cập nhật trạng thái đơn hàng')
    }
  }

  const handleDeleteOrder = async (orderId: number) => {
    if (!confirm('Bạn có chắc muốn xóa đơn hàng này?')) return
    
    try {
      await adminAPI.deleteOrder(orderId)
      await loadOrders()
    } catch (error) {
      console.error('Failed to delete order:', error)
      alert('Không thể xóa đơn hàng')
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-700'
      case 'confirmed':
      case 'processing':
        return 'bg-blue-100 text-blue-700'
      case 'completed':
        return 'bg-green-100 text-green-700'
      case 'cancelled':
        return 'bg-red-100 text-red-700'
      default:
        return 'bg-gray-100 text-gray-700'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending':
        return 'Chờ xác nhận'
      case 'confirmed':
        return 'Đã xác nhận'
      case 'processing':
        return 'Đang xử lý'
      case 'completed':
        return 'Hoàn thành'
      case 'cancelled':
        return 'Đã hủy'
      default:
        return status
    }
  }

  const filteredOrders = filter === 'all' 
    ? orders 
    : orders.filter(o => o.status === filter)

  if (loading) {
    return <div className="flex justify-center items-center h-64">Đang tải...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold mb-2">Quản lý đơn hàng</h1>
          <p className="text-gray-600">Xem và quản lý tất cả đơn hàng trong hệ thống</p>
        </div>
        
        <div className="flex gap-2">
          <Button 
            variant={filter === 'all' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter('all')}
          >
            Tất cả
          </Button>
          <Button 
            variant={filter === 'pending' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter('pending')}
          >
            Chờ
          </Button>
          <Button 
            variant={filter === 'processing' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter('processing')}
          >
            Đang xử lý
          </Button>
          <Button 
            variant={filter === 'completed' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter('completed')}
          >
            Hoàn thành
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {filteredOrders.map(order => (
          <Card key={order.id}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-lg">Đơn #{order.id}</CardTitle>
                  <p className="text-sm text-gray-600 mt-1">
                    {order.customer_name} • {new Date(order.order_date || order.created_at).toLocaleDateString('vi-VN')}
                  </p>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(order.status)}`}>
                  {getStatusText(order.status)}
                </span>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="border-t pt-3">
                  <p className="text-sm font-medium mb-2">Món đã đặt:</p>
                  <ul className="text-sm text-gray-600 space-y-1">
                    {order.items?.map((item, idx) => (
                      <li key={idx}>• {item.dish?.name || 'N/A'} x{item.quantity} - {item.price.toLocaleString('vi-VN')}đ</li>
                    ))}
                  </ul>
                </div>
                
                {/* Delivery Information */}
                {(order.delivery_address || order.delivery_name || order.delivery_phone) && (
                  <div className="border-t pt-3">
                    <p className="text-sm font-medium mb-2">🚚 Thông tin giao hàng:</p>
                    <div className="text-sm text-gray-600 space-y-1">
                      {order.delivery_name && (
                        <p>👤 Người nhận: {order.delivery_name}</p>
                      )}
                      {order.delivery_phone && (
                        <p>📞 SĐT: {order.delivery_phone}</p>
                      )}
                      {order.delivery_address && (
                        <p>📍 Địa chỉ: {order.delivery_address}</p>
                      )}
                    </div>
                  </div>
                )}
                
                {/* Notes */}
                {order.notes && (
                  <div className="border-t pt-3">
                    <p className="text-sm font-medium mb-1">📝 Ghi chú:</p>
                    <p className="text-sm text-gray-600 italic">{order.notes}</p>
                  </div>
                )}
                
                <div className="border-t pt-3 flex justify-between items-center">
                  <span className="font-medium">Tổng:</span>
                  <span className="font-bold text-lg text-primary">
                    {order.total_amount.toLocaleString('vi-VN')}đ
                  </span>
                </div>
                
                <div className="space-y-2">
                  <Button 
                    variant="outline"
                    className="w-full"
                    onClick={() => navigate(`/admin/orders/${order.id}`)}
                  >
                    <Eye className="h-4 w-4 mr-2" />
                    Xem chi tiết
                  </Button>
                  {order.status === 'pending' && (
                    <>
                      <Button 
                        className="w-full"
                        onClick={() => handleUpdateStatus(order.id, 'confirmed')}
                      >
                        Xác nhận
                      </Button>
                      <Button 
                        variant="outline" 
                        className="w-full text-red-600"
                        onClick={() => handleUpdateStatus(order.id, 'cancelled')}
                      >
                        Hủy đơn
                      </Button>
                    </>
                  )}
                  {order.status === 'confirmed' && (
                    <Button 
                      className="w-full"
                      onClick={() => handleUpdateStatus(order.id, 'processing')}
                    >
                      Bắt đầu xử lý
                    </Button>
                  )}
                  {order.status === 'processing' && (
                    <Button 
                      className="w-full"
                      onClick={() => handleUpdateStatus(order.id, 'completed')}
                    >
                      Hoàn thành
                    </Button>
                  )}
                  {(order.status === 'completed' || order.status === 'cancelled') && (
                    <Button 
                      variant="outline"
                      className="w-full text-red-600"
                      onClick={() => handleDeleteOrder(order.id)}
                    >
                      Xóa đơn
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      
      {filteredOrders.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          Không có đơn hàng nào
        </div>
      )}
    </div>
  )
}
