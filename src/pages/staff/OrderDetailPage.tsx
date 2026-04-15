import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { 
  ArrowLeft, 
  Printer, 
  Package, 
  Clock, 
  CheckCircle, 
  XCircle, 
  MapPin,
  Phone,
  User,
  CreditCard,
  Tag,
  Calendar,
  Edit
} from 'lucide-react'
import { staffAPI } from '@/services/api'
import type { Order } from '@/types'
import { toast } from 'react-hot-toast'

export default function StaffOrderDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)

  const loadOrderDetail = useCallback(async (orderId: number) => {
    try {
      setLoading(true)
      const response = await staffAPI.getOrderDetail(orderId)
      setOrder(response.data.order)
    } catch (error) {
      const err = error as { response?: { data?: { error?: string } } }
      toast.error(err.response?.data?.error || 'Không thể tải chi tiết đơn hàng')
      navigate('/staff/orders')
    } finally {
      setLoading(false)
    }
  }, [navigate])

  useEffect(() => {
    if (id) {
      loadOrderDetail(parseInt(id))
    }
  }, [id, loadOrderDetail])

  const handlePrint = () => {
    window.print()
  }

  const handleUpdateStatus = async (newStatus: string) => {
    if (!order) return
    
    try {
      setUpdating(true)
      await staffAPI.updateOrderStatus(order.id, newStatus)
      toast.success('Cập nhật trạng thái thành công')
      await loadOrderDetail(order.id)
    } catch (error) {
      const err = error as { response?: { data?: { error?: string } } }
      toast.error(err.response?.data?.error || 'Không thể cập nhật trạng thái')
    } finally {
      setUpdating(false)
    }
  }

  const getStatusBadge = (status: string) => {
    const styles = {
      pending: 'bg-yellow-100 text-yellow-800',
      confirmed: 'bg-blue-100 text-blue-800',
      preparing: 'bg-purple-100 text-purple-800',
      processing: 'bg-indigo-100 text-indigo-800',
      ready: 'bg-teal-100 text-teal-800',
      delivered: 'bg-cyan-100 text-cyan-800',
      completed: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800'
    }
    const labels = {
      pending: 'Chờ xác nhận',
      confirmed: 'Đã xác nhận',
      preparing: 'Đang chuẩn bị',
      processing: 'Đang xử lý',
      ready: 'Sẵn sàng giao',
      delivered: 'Đã giao hàng',
      completed: 'Hoàn thành',
      cancelled: 'Đã hủy'
    }
    return (
      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${styles[status as keyof typeof styles]}`}>
        {labels[status as keyof typeof labels]}
      </span>
    )
  }

  const getStatusIcon = (status: string) => {
    const icons = {
      pending: <Clock className="h-5 w-5 text-yellow-600" />,
      confirmed: <CheckCircle className="h-5 w-5 text-blue-600" />,
      preparing: <Package className="h-5 w-5 text-purple-600" />,
      processing: <Package className="h-5 w-5 text-indigo-600" />,
      ready: <Package className="h-5 w-5 text-teal-600" />,
      delivered: <CheckCircle className="h-5 w-5 text-cyan-600" />,
      completed: <CheckCircle className="h-5 w-5 text-green-600" />,
      cancelled: <XCircle className="h-5 w-5 text-red-600" />
    }
    return icons[status as keyof typeof icons] || icons.pending
  }

  const getNextStatusOptions = (currentStatus: string) => {
    const statusFlow: { [key: string]: { value: string; label: string }[] } = {
      pending: [
        { value: 'confirmed', label: 'Xác nhận đơn' },
        { value: 'cancelled', label: 'Hủy đơn' }
      ],
      confirmed: [
        { value: 'preparing', label: 'Bắt đầu chuẩn bị' },
        { value: 'cancelled', label: 'Hủy đơn' }
      ],
      preparing: [
        { value: 'ready', label: 'Sẵn sàng giao' }
      ],
      ready: [
        { value: 'delivered', label: 'Đã giao hàng' }
      ],
      delivered: [
        { value: 'completed', label: 'Hoàn thành' }
      ]
    }
    return statusFlow[currentStatus] || []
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

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <XCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <p className="text-gray-600">Không tìm thấy đơn hàng</p>
          <Button onClick={() => navigate('/staff/orders')} className="mt-4">
            Quay lại danh sách đơn hàng
          </Button>
        </div>
      </div>
    )
  }

  const nextStatusOptions = getNextStatusOptions(order.status)

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header actions */}
        <div className="mb-6 flex items-center justify-between flex-wrap gap-4">
          <Button
            variant="outline"
            onClick={() => navigate('/staff/orders')}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Quay lại
          </Button>
          
          <div className="flex gap-2">
            <Button
              onClick={handlePrint}
              variant="outline"
            >
              <Printer className="h-4 w-4 mr-2" />
              In hóa đơn
            </Button>
          </div>
        </div>

        {/* Print content */}
        <div className="bg-white">
          {/* PAGE 1: Invoice header + Customer & Order Info */}
          <div className="print-page-1">
            {/* Invoice header (only shows in print) */}
            <div className="hidden print:block p-8 border-b-2 border-gray-300">
              <div className="text-center mb-6">
                <h1 className="text-3xl font-bold text-orange-600">NHÀ HÀNG</h1>
                <p className="text-gray-600 mt-2">123 Đường ABC, Quận XYZ, TP.HCM</p>
                <p className="text-gray-600">Hotline: 1900-xxx-xxx | Email: contact@gmail.com</p>
              </div>
              <div className="text-center">
                <h2 className="text-2xl font-bold">HÓA ĐƠN BÁN HÀNG</h2>
                <p className="text-gray-600 mt-1">Đơn hàng #{order.id}</p>
                <p className="text-sm text-gray-500">
                  Ngày: {new Date(order.created_at).toLocaleString('vi-VN')}
                </p>
              </div>
            </div>

            {/* Order info section */}
            <div className="p-6 space-y-6">
              {/* Status card with update options - hidden in print */}
              <Card className="print:hidden">
                <CardHeader>
                  <div className="flex items-center justify-between flex-wrap gap-4">
                    <div>
                      <CardTitle className="flex items-center gap-2 mb-2">
                        <Package className="h-6 w-6 text-orange-500" />
                        Đơn hàng #{order.id}
                      </CardTitle>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-600">Trạng thái hiện tại:</span>
                        {getStatusBadge(order.status)}
                      </div>
                    </div>
                    
                    {nextStatusOptions.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {nextStatusOptions.map((option) => (
                          <Button
                            key={option.value}
                            onClick={() => handleUpdateStatus(option.value)}
                            disabled={updating}
                            variant={option.value === 'cancelled' ? 'destructive' : 'default'}
                            className={option.value !== 'cancelled' ? 'bg-orange-500 hover:bg-orange-600' : ''}
                          >
                            <Edit className="h-4 w-4 mr-2" />
                            {option.label}
                          </Button>
                        ))}
                      </div>
                    )}
                  </div>
                </CardHeader>
              </Card>

              {/* Customer & Order info cards - visible on screen and print page 1 */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 print:grid-cols-2">
                {/* Customer info */}
                <Card className="print:shadow-none print:border">
                  <CardHeader className="print:pb-3">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <User className="h-5 w-5 text-orange-500" />
                      Thông tin khách hàng
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-start gap-3">
                      <User className="h-5 w-5 text-gray-400 mt-0.5 print:hidden" />
                      <div>
                        <p className="text-sm text-gray-600">Tên khách hàng</p>
                        <p className="font-medium">{order.delivery_name}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Phone className="h-5 w-5 text-gray-400 mt-0.5 print:hidden" />
                      <div>
                        <p className="text-sm text-gray-600">Số điện thoại</p>
                        <p className="font-medium">{order.delivery_phone}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <MapPin className="h-5 w-5 text-gray-400 mt-0.5 print:hidden" />
                      <div>
                        <p className="text-sm text-gray-600">Địa chỉ giao hàng</p>
                        <p className="font-medium">{order.delivery_address}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Order info */}
                <Card className="print:shadow-none print:border">
                  <CardHeader className="print:pb-3">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Package className="h-5 w-5 text-orange-500" />
                      Thông tin đơn hàng
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-start gap-3">
                      <Calendar className="h-5 w-5 text-gray-400 mt-0.5 print:hidden" />
                      <div>
                        <p className="text-sm text-gray-600">Ngày đặt</p>
                        <p className="font-medium">
                          {new Date(order.created_at).toLocaleString('vi-VN')}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 print:hidden">
                      {getStatusIcon(order.status)}
                      <div>
                        <p className="text-sm text-gray-600">Trạng thái</p>
                        <p className="font-medium">{getStatusBadge(order.status)}</p>
                      </div>
                    </div>
                    {/* Print version without badge */}
                    <div className="hidden print:flex items-start gap-3">
                      <div>
                        <p className="text-sm text-gray-600">Trạng thái</p>
                        <p className="font-medium">
                          {order.status === 'completed' ? 'Hoàn thành' :
                           order.status === 'confirmed' ? 'Đã xác nhận' :
                           order.status === 'pending' ? 'Chờ xác nhận' :
                           order.status === 'preparing' ? 'Đang chuẩn bị' :
                           order.status === 'processing' ? 'Đang xử lý' :
                           order.status === 'ready' ? 'Sẵn sàng giao' :
                           order.status === 'delivered' ? 'Đã giao hàng' : 'Đã hủy'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <CreditCard className="h-5 w-5 text-gray-400 mt-0.5 print:hidden" />
                      <div>
                        <p className="text-sm text-gray-600">Phương thức thanh toán</p>
                        <p className="font-medium">
                          {order.payment_method === 'cod' ? 'Tiền mặt (COD)' : 
                           order.payment_method === 'vnpay' ? 'VNPay' : 
                           order.payment_method}
                        </p>
                        <p className={`text-sm mt-1 ${
                          order.payment_status === 'paid' ? 'text-green-600' : 'text-yellow-600'
                        }`}>
                          {order.payment_status === 'paid' ? '✓ Đã thanh toán' : 'Chưa thanh toán'}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>

          {/* PAGE 2: Order items details */}
          <div className="print-page-2">
            {/* Page 2 header (only shows in print) */}
            <div className="hidden print:block p-8 pt-12 border-b">
              <div className="text-center">
                <h2 className="text-xl font-bold">CHI TIẾT ĐƠN HÀNG #{order.id}</h2>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Order items */}
              <Card className="print:shadow-none print:border-0">
                <CardHeader className="print:hidden">
                  <CardTitle className="text-lg">Chi tiết món ăn</CardTitle>
                </CardHeader>
                <CardContent className="print:p-0">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left py-3 px-2 font-semibold text-gray-700">Món ăn</th>
                          <th className="text-center py-3 px-2 font-semibold text-gray-700">Số lượng</th>
                          <th className="text-right py-3 px-2 font-semibold text-gray-700">Đơn giá</th>
                          <th className="text-right py-3 px-2 font-semibold text-gray-700">Thành tiền</th>
                        </tr>
                      </thead>
                      <tbody>
                        {order.items?.map((item, index) => (
                          <tr key={index} className="border-b">
                            <td className="py-3 px-2">
                              <div className="font-medium">{item.dish?.name || 'Món ăn'}</div>
                            </td>
                            <td className="text-center py-3 px-2">x{item.quantity}</td>
                            <td className="text-right py-3 px-2">
                              {item.price.toLocaleString()}đ
                            </td>
                            <td className="text-right py-3 px-2 font-medium">
                              {(item.price * item.quantity).toLocaleString()}đ
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Totals */}
                  <div className="mt-6 space-y-2 border-t pt-4">
                    <div className="flex justify-between text-base">
                      <span className="text-gray-600">Tạm tính:</span>
                      <span className="font-medium">{order.total_amount.toLocaleString()}đ</span>
                    </div>
                    
                    {order.promotion_code && (
                      <div className="flex justify-between text-base text-green-600">
                        <span className="flex items-center gap-2">
                          <Tag className="h-4 w-4" />
                          Giảm giá ({order.promotion_code}):
                        </span>
                        <span className="font-medium">-0đ</span>
                      </div>
                    )}
                    
                    <div className="flex justify-between text-xl font-bold text-orange-600 pt-2 border-t">
                      <span>Tổng cộng:</span>
                      <span>{order.total_amount.toLocaleString()}đ</span>
                    </div>
                  </div>

                  {/* Notes */}
                  {order.notes && (
                    <div className="mt-4 p-4 bg-gray-50 rounded-lg print:bg-gray-100">
                      <p className="text-sm font-medium text-gray-700 mb-1">Ghi chú:</p>
                      <p className="text-gray-600">{order.notes}</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Print footer */}
              <div className="hidden print:block mt-8 pt-6 border-t-2 border-gray-300">
                <div className="text-center">
                  <p className="text-gray-600 mb-2">Cảm ơn quý khách đã sử dụng dịch vụ!</p>
                  <p className="text-sm text-gray-500">Hóa đơn được in tự động từ hệ thống</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Print styles */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .bg-white, .bg-white * {
            visibility: visible;
          }
          .print\\:block {
            display: block !important;
          }
          .print\\:hidden {
            display: none !important;
          }
          .print\\:shadow-none {
            box-shadow: none !important;
          }
          .print\\:border {
            border: 1px solid #e5e7eb !important;
          }
          .print\\:border-0 {
            border: 0 !important;
          }
          .print\\:bg-gray-100 {
            background-color: #f3f4f6 !important;
          }
          .print\\:p-0 {
            padding: 0 !important;
          }
          .print\\:pb-3 {
            padding-bottom: 0.75rem !important;
          }
          .print\\:grid-cols-2 {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
          }
          button {
            display: none !important;
          }
          .print-page-1 {
            page-break-after: always;
          }
          .print-page-2 {
            page-break-before: always;
          }
          @page {
            margin: 1cm;
            size: A4;
          }
        }
      `}</style>
    </div>
  )
}
