import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { 
  ShoppingBag, 
  Calendar, 
  DollarSign,
  UtensilsCrossed,
  Clock
} from 'lucide-react'
import { staffAPI } from '@/services/api'
import type { DashboardStats } from '@/types'

export default function StaffDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    loadDashboard()
  }, [])

  const loadDashboard = async () => {
    try {
      setLoading(true)
      const response = await staffAPI.getDashboard()
      setStats(response.data)
    } catch (error: any) {
      setError(error.response?.data?.message || 'Không thể tải dữ liệu dashboard')
      console.error('Error loading dashboard:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleConfirmBooking = async (bookingId: number) => {
    try {
      await staffAPI.updateBookingStatus(bookingId, 'confirmed')
      loadDashboard() // Reload data
    } catch (error: any) {
      alert('Không thể xác nhận đặt bàn')
    }
  }

  const handleCancelBooking = async (bookingId: number) => {
    try {
      await staffAPI.updateBookingStatus(bookingId, 'cancelled')
      loadDashboard() // Reload data
    } catch (error: any) {
      alert('Không thể hủy đặt bàn')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-gray-600">Đang tải dashboard...</p>
        </div>
      </div>
    )
  }

  if (error || !stats) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error || 'Không có dữ liệu'}</p>
          <Button onClick={loadDashboard}>Thử lại</Button>
        </div>
      </div>
    )
  }

  const statCards = [
    {
      title: 'Đơn hàng hôm nay',
      value: stats.today_orders.toString(),
      icon: ShoppingBag,
      color: 'text-blue-600'
    },
    {
      title: 'Đặt bàn hôm nay',
      value: stats.today_bookings.toString(),
      icon: Calendar,
      color: 'text-green-600'
    },
    {
      title: 'Doanh thu hôm nay',
      value: (stats.today_revenue / 1000000).toFixed(1) + 'M',
      icon: DollarSign,
      color: 'text-orange-600'
    },
    {
      title: 'Món có sẵn',
      value: stats.dishes_available.toString(),
      icon: UtensilsCrossed,
      color: 'text-purple-600'
    }
  ]

  const getOrderStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-700'
      case 'confirmed':
        return 'bg-blue-100 text-blue-700'
      case 'pending':
        return 'bg-yellow-100 text-yellow-700'
      case 'cancelled':
        return 'bg-red-100 text-red-700'
      default:
        return 'bg-gray-100 text-gray-700'
    }
  }

  const getOrderStatusText = (status: string) => {
    switch (status) {
      case 'completed':
        return 'Hoàn thành'
      case 'confirmed':
        return 'Đã xác nhận'
      case 'pending':
        return 'Chờ xác nhận'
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

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold mb-2">Dashboard</h1>
          <p className="text-gray-600">Tổng quan hoạt động nhà hàng</p>
        </div>
        <Button onClick={loadDashboard} variant="outline">
          Làm mới
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <Card key={index}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                {stat.title}
              </CardTitle>
              <stat.icon className={`h-5 w-5 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent orders */}
        <Card>
          <CardHeader>
            <CardTitle>Đơn hàng gần đây</CardTitle>
          </CardHeader>
          <CardContent>
            {stats.recent_orders.length === 0 ? (
              <p className="text-center text-gray-500 py-4">Chưa có đơn hàng</p>
            ) : (
              <div className="space-y-4">
                {stats.recent_orders.map(order => {
                  const { time } = formatDateTime(order.created_at)
                  return (
                    <div key={order.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex-1">
                        <p className="font-medium">#{order.id}</p>
                        <p className="text-sm text-gray-600">
                          <Clock className="h-3 w-3 inline mr-1" />
                          {time}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{order.total_price.toLocaleString()}đ</p>
                        <span className={`text-xs px-2 py-1 rounded-full ${getOrderStatusColor(order.status)}`}>
                          {getOrderStatusText(order.status)}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Pending bookings */}
        <Card>
          <CardHeader>
            <CardTitle>
              Đặt bàn chờ xác nhận
              {stats.pending_bookings.length > 0 && (
                <span className="ml-2 text-sm font-normal text-gray-500">
                  ({stats.pending_bookings.length})
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {stats.pending_bookings.length === 0 ? (
              <p className="text-center text-gray-500 py-4">Không có đặt bàn chờ xác nhận</p>
            ) : (
              <div className="space-y-4">
                {stats.pending_bookings.map(booking => {
                  const { date, time } = formatDateTime(booking.booking_datetime)
                  return (
                    <div key={booking.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex-1">
                        <p className="font-medium">{booking.customer_name}</p>
                        <p className="text-sm text-gray-600">
                          {booking.number_of_guests} người • {date} {time}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button 
                          onClick={() => handleConfirmBooking(booking.id)}
                          className="px-3 py-1 text-sm bg-green-100 text-green-700 rounded hover:bg-green-200"
                        >
                          Chấp nhận
                        </button>
                        <button 
                          onClick={() => handleCancelBooking(booking.id)}
                          className="px-3 py-1 text-sm bg-red-100 text-red-700 rounded hover:bg-red-200"
                        >
                          Từ chối
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
