import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Calendar, Clock, Users, Phone, Mail, CheckCircle } from 'lucide-react'
import { customerAPI } from '@/services/api'
import type { BookingFormData } from '@/types'

export default function BookingPage() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState<BookingFormData>({
    booking_date: '',
    booking_time: '',
    number_of_guests: 2,
    customer_name: '',
    customer_phone: '',
    customer_email: '',
    notes: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    
    try {
      // Combine date and time for booking_datetime
      const bookingDateTime = `${formData.booking_date}T${formData.booking_time}:00`
      
      const bookingData = {
        ...formData,
        booking_datetime: bookingDateTime
      }
      
      await customerAPI.createBooking(bookingData)
      setSuccess(true)
      
      // Redirect after 2 seconds
      setTimeout(() => {
        navigate('/')
      }, 2000)
      
    } catch (error: any) {
      setError(error.response?.data?.message || 'Đặt bàn thất bại. Vui lòng thử lại.')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: name === 'number_of_guests' ? parseInt(value) : value
    })
  }

  return (
    <div className="bg-gray-50 py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 min-h-[calc(100vh-16rem)]">
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">Đặt bàn</h1>
          <p className="text-gray-600 text-lg">
            Đặt bàn trước để có trải nghiệm tốt nhất
          </p>
        </div>

        {success ? (
          <Card className="text-center p-8">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">Đặt bàn thành công!</h2>
            <p className="text-gray-600 mb-4">
              Chúng tôi sẽ liên hệ xác nhận sớm nhất.
            </p>
            <p className="text-sm text-gray-500">
              Đang chuyển hướng về trang chủ...
            </p>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Thông tin đặt bàn</CardTitle>
              <CardDescription>
                Vui lòng điền đầy đủ thông tin để chúng tôi phục vụ bạn tốt nhất
              </CardDescription>
            </CardHeader>
            <CardContent>
              {error && (
                <div className="bg-red-50 text-red-600 p-3 rounded-md mb-4">
                  {error}
                </div>
              )}
              
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Date and Time */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      Ngày
                    </label>
                    <Input
                      type="date"
                      name="booking_date"
                      value={formData.booking_date}
                      onChange={handleChange}
                      min={new Date().toISOString().split('T')[0]}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      Giờ
                    </label>
                    <Input
                      type="time"
                      name="booking_time"
                      value={formData.booking_time}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                {/* Number of guests */}
                <div className="space-y-2">
                  <label className="text-sm font-medium flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    Số người
                  </label>
                  <select
                    name="number_of_guests"
                    value={formData.number_of_guests}
                    onChange={handleChange}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    required
                  >
                    {[...Array(20)].map((_, i) => (
                      <option key={i + 1} value={i + 1}>{i + 1} người</option>
                    ))}
                  </select>
                </div>

                {/* Contact info */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">
                    Họ và tên
                  </label>
                  <Input
                    type="text"
                    name="customer_name"
                    placeholder="Nguyễn Văn A"
                    value={formData.customer_name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium flex items-center gap-2">
                      <Phone className="h-4 w-4" />
                      Số điện thoại
                    </label>
                    <Input
                      type="tel"
                      name="customer_phone"
                      placeholder="0123456789"
                      value={formData.customer_phone}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium flex items-center gap-2">
                      <Mail className="h-4 w-4" />
                      Email
                    </label>
                    <Input
                      type="email"
                      name="customer_email"
                      placeholder="example@email.com"
                      value={formData.customer_email}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                {/* Notes */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">
                    Ghi chú (không bắt buộc)
                  </label>
                  <textarea
                    name="notes"
                    placeholder="Yêu cầu đặc biệt, vị trí bàn..."
                    value={formData.notes}
                    onChange={handleChange}
                    className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  />
                </div>

                <Button type="submit" className="w-full" size="lg" disabled={loading}>
                  {loading ? 'Đang xử lý...' : 'Xác nhận đặt bàn'}
                </Button>
              </form>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
