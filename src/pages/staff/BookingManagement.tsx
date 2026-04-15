import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Calendar, Users, Clock } from 'lucide-react'
import { staffAPI } from '@/services/api'
import type { Booking } from '@/types'

export default function BookingManagement() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    loadBookings()
  }, [])

  const loadBookings = async () => {
    try {
      setLoading(true)
      const response = await staffAPI.getBookings()
      setBookings(response.data.bookings)
    } catch (error) {
      console.error('Failed to load bookings:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateStatus = async (bookingId: number, newStatus: string) => {
    try {
      await staffAPI.updateBookingStatus(bookingId, newStatus)
      await loadBookings()
    } catch (error) {
      console.error('Failed to update booking status:', error)
      alert('Không thể cập nhật trạng thái đặt bàn')
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-700'
      case 'confirmed':
        return 'bg-green-100 text-green-700'
      case 'completed':
        return 'bg-blue-100 text-blue-700'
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
      case 'completed':
        return 'Hoàn thành'
      case 'cancelled':
        return 'Đã hủy'
      default:
        return status
    }
  }

  const filteredBookings = filter === 'all' 
    ? bookings 
    : bookings.filter(b => b.status === filter)

  if (loading) {
    return <div className="flex justify-center items-center h-64">Đang tải...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold mb-2">Quản lý đặt bàn</h1>
          <p className="text-gray-600">Xác nhận và quản lý đặt bàn</p>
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
            Chờ xác nhận
          </Button>
          <Button 
            variant={filter === 'confirmed' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter('confirmed')}
          >
            Đã xác nhận
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredBookings.map(booking => (
          <Card key={booking.id}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-lg">{booking.customer_name}</CardTitle>
                  <p className="text-sm text-gray-600 mt-1">Đặt bàn #{booking.id}</p>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(booking.status)}`}>
                  {getStatusText(booking.status)}
                </span>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="h-4 w-4 text-gray-500" />
                    <span>{new Date(booking.booking_date).toLocaleDateString('vi-VN')}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="h-4 w-4 text-gray-500" />
                    <span>{booking.booking_time}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Users className="h-4 w-4 text-gray-500" />
                    <span>{booking.number_of_guests} người</span>
                  </div>
                  <div className="text-sm">
                    <span className="text-gray-500">SĐT: </span>
                    {booking.phone_number}
                  </div>
                </div>
                
                {booking.special_requests && (
                  <div className="bg-gray-50 p-3 rounded-md">
                    <p className="text-sm font-medium mb-1">Yêu cầu đặc biệt:</p>
                    <p className="text-sm text-gray-600">{booking.special_requests}</p>
                  </div>
                )}

                {booking.status === 'pending' && (
                  <div className="flex gap-2">
                    <Button 
                      className="flex-1"
                      onClick={() => handleUpdateStatus(booking.id, 'confirmed')}
                    >
                      Xác nhận
                    </Button>
                    <Button 
                      variant="outline" 
                      className="flex-1 text-red-600"
                      onClick={() => handleUpdateStatus(booking.id, 'cancelled')}
                    >
                      Từ chối
                    </Button>
                  </div>
                )}
                {booking.status === 'confirmed' && (
                  <>
                    <Button 
                      className="w-full"
                      onClick={() => handleUpdateStatus(booking.id, 'completed')}
                    >
                      Hoàn thành
                    </Button>
                    <Button 
                      variant="outline" 
                      className="w-full text-red-600"
                      onClick={() => handleUpdateStatus(booking.id, 'cancelled')}
                    >
                      Hủy đặt bàn
                    </Button>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      
      {filteredBookings.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          Không có đặt bàn nào
        </div>
      )}
    </div>
  )
}
