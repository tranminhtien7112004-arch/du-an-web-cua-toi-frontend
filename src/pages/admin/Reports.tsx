import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { DollarSign, ShoppingBag, Star } from 'lucide-react'
import { adminAPI } from '@/services/api'

interface RevenueData {
  total_revenue: number
  period: string
}

interface TopDish {
  dish_name: string
  total_orders: number
  total_revenue: number
}

interface SentimentData {
  positive: number
  neutral: number
  negative: number
  keywords: string[]
}

export default function Reports() {
  const [revenue, setRevenue] = useState<RevenueData | null>(null)
  const [topDishes, setTopDishes] = useState<TopDish[]>([])
  const [sentiment, setSentiment] = useState<SentimentData | null>(null)
  const [loading, setLoading] = useState(true)
  const [period, setPeriod] = useState('month')

  const loadReports = useCallback(async () => {
    try {
      setLoading(true)
      const [revenueRes, dishesRes, sentimentRes] = await Promise.all([
        adminAPI.getRevenue(period),
        adminAPI.getTopDishes(),
        adminAPI.getSentiment()
      ])
      
      setRevenue(revenueRes.data)
      setTopDishes(dishesRes.data.top_dishes || [])
      setSentiment(sentimentRes.data)
    } catch (error) {
      console.error('Failed to load reports:', error)
    } finally {
      setLoading(false)
    }
  }, [period])

  useEffect(() => {
    loadReports()
  }, [loadReports])

  if (loading) {
    return <div className="flex justify-center items-center h-64">Đang tải báo cáo...</div>
  }

  const totalPositive = sentiment ? sentiment.positive : 0
  const totalNeutral = sentiment ? sentiment.neutral : 0
  const totalNegative = sentiment ? sentiment.negative : 0
  const totalReviews = totalPositive + totalNeutral + totalNegative
  
  const positivePercent = totalReviews > 0 ? Math.round((totalPositive / totalReviews) * 100) : 0
  const neutralPercent = totalReviews > 0 ? Math.round((totalNeutral / totalReviews) * 100) : 0
  const negativePercent = totalReviews > 0 ? Math.round((totalNegative / totalReviews) * 100) : 0

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold mb-2">Báo cáo & Thống kê</h1>
          <p className="text-gray-600">Phân tích hiệu suất và xu hướng</p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setPeriod('week')}
            className={`px-4 py-2 rounded ${
              period === 'week' ? 'bg-primary text-white' : 'bg-gray-100'
            }`}
          >
            Tuần
          </button>
          <button
            onClick={() => setPeriod('month')}
            className={`px-4 py-2 rounded ${
              period === 'month' ? 'bg-primary text-white' : 'bg-gray-100'
            }`}
          >
            Tháng
          </button>
          <button
            onClick={() => setPeriod('year')}
            className={`px-4 py-2 rounded ${
              period === 'year' ? 'bg-primary text-white' : 'bg-gray-100'
            }`}
          >
            Năm
          </button>
        </div>
      </div>

      {/* Revenue Card */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-gray-600">
            Doanh thu {period === 'week' ? 'tuần này' : period === 'month' ? 'tháng này' : 'năm này'}
          </CardTitle>
          <DollarSign className="h-5 w-5 text-green-600" />
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold">
            {revenue ? revenue.total_revenue.toLocaleString('vi-VN') : '0'}đ
          </div>
          <p className="text-sm text-gray-600 mt-1">
            Kỳ: {revenue?.period || 'N/A'}
          </p>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top dishes */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingBag className="h-5 w-5" />
              Món ăn bán chạy
            </CardTitle>
          </CardHeader>
          <CardContent>
            {topDishes.length > 0 ? (
              <div className="space-y-3">
                {topDishes.slice(0, 5).map((dish, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <span className="flex items-center justify-center w-8 h-8 bg-primary text-white rounded-full font-bold">
                        {index + 1}
                      </span>
                      <div>
                        <p className="font-medium">{dish.dish_name}</p>
                        <p className="text-sm text-gray-600">{dish.total_orders} phần đã bán</p>
                      </div>
                    </div>
                    <span className="font-semibold text-primary">
                      {dish.total_revenue.toLocaleString('vi-VN')}đ
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                Chưa có dữ liệu
              </div>
            )}
          </CardContent>
        </Card>

        {/* AI Sentiment Analysis */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5" />
              Phân tích cảm xúc AI 🤖
            </CardTitle>
          </CardHeader>
          <CardContent>
            {sentiment && totalReviews > 0 ? (
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>Tích cực ({totalPositive} đánh giá)</span>
                    <span className="font-medium">{positivePercent}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-green-500 h-2 rounded-full" 
                      style={{ width: `${positivePercent}%` }}
                    />
                  </div>
                </div>
                
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>Trung lập ({totalNeutral} đánh giá)</span>
                    <span className="font-medium">{neutralPercent}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-yellow-500 h-2 rounded-full" 
                      style={{ width: `${neutralPercent}%` }}
                    />
                  </div>
                </div>
                
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>Tiêu cực ({totalNegative} đánh giá)</span>
                    <span className="font-medium">{negativePercent}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-red-500 h-2 rounded-full" 
                      style={{ width: `${negativePercent}%` }}
                    />
                  </div>
                </div>

                {sentiment.keywords && sentiment.keywords.length > 0 && (
                  <div className="mt-6 pt-6 border-t">
                    <p className="text-sm font-medium mb-3">Từ khóa phổ biến:</p>
                    <div className="flex flex-wrap gap-2">
                      {sentiment.keywords.map((keyword, idx) => (
                        <span 
                          key={idx}
                          className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm"
                        >
                          {keyword}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                Chưa có dữ liệu đánh giá
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
