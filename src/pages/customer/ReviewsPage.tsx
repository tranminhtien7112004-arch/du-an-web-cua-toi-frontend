import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Star, CheckCircle, Sparkles } from 'lucide-react'
import { customerAPI } from '@/services/api'
import type { Dish, ReviewFormData, Review } from '@/types'

export default function ReviewsPage() {
  const [rating, setRating] = useState(0)
  const [hoveredRating, setHoveredRating] = useState(0)
  const [dishes, setDishes] = useState<Dish[]>([])
  const [selectedDish, setSelectedDish] = useState<number | null>(null)
  const [comment, setComment] = useState('')
  const [loading, setLoading] = useState(false)
  const [loadingDishes, setLoadingDishes] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [sentimentResult, setSentimentResult] = useState<any>(null)

  useEffect(() => {
    loadDishes()
  }, [])

  const loadDishes = async () => {
    try {
      setLoadingDishes(true)
      const response = await customerAPI.getMenu()
      setDishes(response.data.dishes)
    } catch (error: any) {
      console.error('Error loading dishes:', error)
    } finally {
      setLoadingDishes(false)
    }
  }

  const renderStars = (count: number, interactive = false) => {
    return [...Array(5)].map((_, index) => {
      const starValue = index + 1
      const filled = interactive 
        ? starValue <= (hoveredRating || rating)
        : starValue <= count

      return (
        <Star
          key={index}
          className={`h-6 w-6 ${interactive ? 'cursor-pointer' : ''} transition-colors ${
            filled ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
          }`}
          onClick={() => interactive && setRating(starValue)}
          onMouseEnter={() => interactive && setHoveredRating(starValue)}
          onMouseLeave={() => interactive && setHoveredRating(0)}
        />
      )
    })
  }

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!selectedDish) {
      setError('Vui lòng chọn món ăn')
      return
    }
    
    if (rating === 0) {
      setError('Vui lòng chọn số sao đánh giá')
      return
    }

    setLoading(true)
    setError('')
    
    try {
      const reviewData: ReviewFormData = {
        dish_id: selectedDish,
        rating,
        comment
      }
      
      const response = await customerAPI.createReview(reviewData)
      // Backend returns { review: Review, message: string }
      const reviewResponse = response.data.review as Review
      if (reviewResponse && reviewResponse.sentiment) {
        setSentimentResult({
          sentiment: reviewResponse.sentiment,
          score: reviewResponse.sentiment_score || 0,
          keywords: [],
          summary: ''
        })
      }
      setSuccess(true)
      
      // Reset form
      setRating(0)
      setComment('')
      setSelectedDish(null)
      
      // Hide success message after 5 seconds
      setTimeout(() => {
        setSuccess(false)
        setSentimentResult(null)
      }, 5000)
      
    } catch (error: any) {
      setError(error.response?.data?.message || 'Gửi đánh giá thất bại. Vui lòng thử lại.')
    } finally {
      setLoading(false)
    }
  }

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'positive':
        return 'text-green-600 bg-green-50'
      case 'negative':
        return 'text-red-600 bg-red-50'
      case 'neutral':
        return 'text-blue-600 bg-blue-50'
      default:
        return 'text-gray-600 bg-gray-50'
    }
  }

  const getSentimentText = (sentiment: string) => {
    switch (sentiment) {
      case 'positive':
        return 'Tích cực'
      case 'negative':
        return 'Tiêu cực'
      case 'neutral':
        return 'Trung lập'
      default:
        return sentiment
    }
  }

  return (
    <div className="bg-gray-50 py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 min-h-[calc(100vh-16rem)]">
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold mb-2">Đánh giá</h1>
            <p className="text-gray-600">Chia sẻ trải nghiệm của bạn với chúng tôi</p>
          </div>

      {/* Success Message with Sentiment Analysis */}
      {success && (
        <Card className="border-green-200 bg-green-50">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <CheckCircle className="h-6 w-6 text-green-500 flex-shrink-0 mt-1" />
              <div className="flex-1">
                <h3 className="font-semibold text-green-900 mb-1">
                  Cảm ơn bạn đã đánh giá!
                </h3>
                <p className="text-sm text-green-700">
                  Đánh giá của bạn đã được gửi thành công và sẽ giúp chúng tôi cải thiện dịch vụ.
                </p>
                
                {/* AI Sentiment Analysis Result */}
                {sentimentResult && (
                  <div className="mt-3 p-3 bg-white rounded-lg border">
                    <div className="flex items-center gap-2 mb-2">
                      <Sparkles className="h-4 w-4 text-purple-500" />
                      <span className="text-sm font-medium text-gray-700">
                        Phân tích cảm xúc AI (Gemini 2.0 Flash)
                      </span>
                    </div>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">Cảm xúc:</span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSentimentColor(sentimentResult.sentiment)}`}>
                          {getSentimentText(sentimentResult.sentiment)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">Điểm số:</span>
                        <span className="font-medium">{(sentimentResult.score * 100).toFixed(0)}%</span>
                      </div>
                      {sentimentResult.keywords && sentimentResult.keywords.length > 0 && (
                        <div>
                          <span className="text-gray-600 block mb-1">Từ khóa:</span>
                          <div className="flex flex-wrap gap-1">
                            {sentimentResult.keywords.map((keyword: string, idx: number) => (
                              <span key={idx} className="px-2 py-0.5 bg-gray-100 text-gray-700 rounded text-xs">
                                {keyword}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                      {sentimentResult.summary && (
                        <div>
                          <span className="text-gray-600 block mb-1">Tóm tắt:</span>
                          <p className="text-gray-700 text-xs italic">"{sentimentResult.summary}"</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Submit review form */}
      <Card>
        <CardHeader>
          <CardTitle>Viết đánh giá</CardTitle>
          <CardDescription>
            Đánh giá của bạn sẽ được phân tích tự động bằng AI để giúp chúng tôi hiểu rõ hơn trải nghiệm của bạn
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-md mb-4">
              {error}
            </div>
          )}
          
          <form onSubmit={handleSubmitReview} className="space-y-4">
            {/* Dish selection */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Chọn món ăn</label>
              {loadingDishes ? (
                <div className="text-sm text-gray-500">Đang tải danh sách món ăn...</div>
              ) : (
                <select
                  value={selectedDish || ''}
                  onChange={(e) => setSelectedDish(parseInt(e.target.value))}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  required
                >
                  <option value="">-- Chọn món ăn --</option>
                  {dishes.map(dish => (
                    <option key={dish.id} value={dish.id}>
                      {dish.name} - {dish.price.toLocaleString()}đ
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Rating */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Đánh giá của bạn</label>
              <div className="flex gap-2">
                {renderStars(rating, true)}
              </div>
              {rating > 0 && (
                <p className="text-sm text-gray-600">
                  Bạn đã chọn {rating} sao
                </p>
              )}
            </div>

            {/* Comment */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Nhận xét</label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                placeholder="Chia sẻ trải nghiệm của bạn..."
                required
              />
            </div>

            <Button type="submit" className="w-full" disabled={loading || loadingDishes}>
              {loading ? 'Đang gửi...' : 'Gửi đánh giá'}
            </Button>
          </form>
        </CardContent>
      </Card>
        </div>
      </div>
    </div>
  )
}
