import { useEffect, useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { CheckCircle, XCircle, Loader2 } from 'lucide-react'
import { paymentAPI } from '@/services/api'

export default function PaymentReturn() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [paymentResult, setPaymentResult] = useState<{
    success: boolean
    order_id: string
    amount: number
    message: string
    transaction_no?: string
    bank_code?: string
  } | null>(null)

  useEffect(() => {
    verifyPayment()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const verifyPayment = async () => {
    try {
      setLoading(true)
      
      // Get all query params from VNPay
      const params: Record<string, string> = {}
      searchParams.forEach((value, key) => {
        params[key] = value
      })
      
      // Verify payment with backend
      const response = await paymentAPI.verifyPayment(params)
      setPaymentResult(response.data)
    } catch (error) {
      console.error('Payment verification error:', error)
      setPaymentResult({
        success: false,
        order_id: searchParams.get('vnp_TxnRef') || '',
        amount: 0,
        message: 'Lỗi xác thực thanh toán'
      })
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-gray-600">Đang xác thực thanh toán...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-2xl mx-auto px-4">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-center mb-4">
              {paymentResult?.success ? (
                <CheckCircle className="w-16 h-16 text-green-500" />
              ) : (
                <XCircle className="w-16 h-16 text-red-500" />
              )}
            </div>
            <CardTitle className="text-center text-2xl">
              {paymentResult?.success ? 'Thanh toán thành công!' : 'Thanh toán thất bại'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Mã đơn hàng:</span>
                  <span className="font-medium">#{paymentResult?.order_id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Số tiền:</span>
                  <span className="font-medium text-lg text-primary">
                    {paymentResult?.amount.toLocaleString('vi-VN')}đ
                  </span>
                </div>
                {paymentResult?.transaction_no && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Mã giao dịch:</span>
                    <span className="font-medium">{paymentResult.transaction_no}</span>
                  </div>
                )}
                {paymentResult?.bank_code && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Ngân hàng:</span>
                    <span className="font-medium uppercase">{paymentResult.bank_code}</span>
                  </div>
                )}
              </div>
              
              <div className={`p-4 rounded-lg ${
                paymentResult?.success 
                  ? 'bg-green-50 text-green-700' 
                  : 'bg-red-50 text-red-700'
              }`}>
                <p className="text-center font-medium">
                  {paymentResult?.message}
                </p>
              </div>

              <div className="flex gap-3">
                <Button
                  className="flex-1"
                  onClick={() => navigate('/orders')}
                >
                  Xem đơn hàng
                </Button>
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => navigate('/')}
                >
                  Về trang chủ
                </Button>
              </div>
              
              {!paymentResult?.success && (
                <Button
                  variant="ghost"
                  className="w-full"
                  onClick={() => {
                    // Retry payment - navigate back to order page
                    if (paymentResult?.order_id) {
                      navigate('/orders')
                    }
                  }}
                >
                  Thử lại thanh toán
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
