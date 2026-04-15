import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Search, Trash2, Star, Brain, ThumbsUp, ThumbsDown, Meh } from 'lucide-react'
import { adminAPI } from '@/services/api'
import type { Review } from '@/types'

export default function ReviewsManagement() {
  const [reviews, setReviews] = useState<Review[]>([])
  const [filteredReviews, setFilteredReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedRating, setSelectedRating] = useState('all')
  const [selectedSentiment, setSelectedSentiment] = useState('all')

  useEffect(() => {
    loadReviews()
  }, [])

  useEffect(() => {
    filterReviews()
  }, [reviews, searchQuery, selectedRating, selectedSentiment])

  const loadReviews = async () => {
    try {
      setLoading(true)
      const response = await adminAPI.getReviews()
      setReviews(response.data.reviews)
    } catch (error) {
      console.error('Failed to load reviews:', error)
    } finally {
      setLoading(false)
    }
  }

  const filterReviews = () => {
    let filtered = reviews

    if (selectedRating !== 'all') {
      filtered = filtered.filter(r => r.rating === parseInt(selectedRating))
    }

    if (selectedSentiment !== 'all') {
      filtered = filtered.filter(r => r.sentiment === selectedSentiment)
    }

    if (searchQuery) {
      filtered = filtered.filter(r =>
        r.comment.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.user_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.dish_name.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }

    setFilteredReviews(filtered)
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Bạn có chắc chắn muốn xóa đánh giá này?')) return

    try {
      await adminAPI.deleteReview(id)
      await loadReviews()
    } catch (error) {
      console.error('Failed to delete review:', error)
      alert('Không thể xóa đánh giá')
    }
  }

  const getSentimentBadge = (sentiment?: string, score?: number) => {
    if (!sentiment) return null

    const config = {
      positive: { icon: ThumbsUp, variant: 'default' as const, label: 'Tích cực', color: 'text-green-600' },
      negative: { icon: ThumbsDown, variant: 'destructive' as const, label: 'Tiêu cực', color: 'text-red-600' },
      neutral: { icon: Meh, variant: 'secondary' as const, label: 'Trung lập', color: 'text-gray-600' }
    }

    const data = config[sentiment as keyof typeof config] || config.neutral
    const Icon = data.icon

    return (
      <div className="flex items-center gap-2">
        <Badge variant={data.variant} className="flex items-center gap-1">
          <Icon className="h-3 w-3" />
          {data.label}
        </Badge>
        {score !== undefined && (
          <span className={`text-sm font-medium ${data.color}`}>
            {(score * 100).toFixed(0)}%
          </span>
        )}
      </div>
    )
  }

  const renderStars = (rating: number) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-4 w-4 ${
              star <= rating
                ? 'fill-yellow-400 text-yellow-400'
                : 'text-gray-300'
            }`}
          />
        ))}
      </div>
    )
  }

  const stats = {
    total: reviews.length,
    positive: reviews.filter(r => r.sentiment === 'positive').length,
    negative: reviews.filter(r => r.sentiment === 'negative').length,
    neutral: reviews.filter(r => r.sentiment === 'neutral').length,
    avgRating: reviews.length > 0 
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : 0
  }

  if (loading) {
    return <div className="flex justify-center items-center h-64">Đang tải...</div>
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold">Quản lý đánh giá</h2>
        <p className="text-gray-600 mt-2">Quản lý và theo dõi đánh giá của khách hàng với AI sentiment analysis</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Tổng đánh giá</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{stats.total}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Điểm TB</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <p className="text-3xl font-bold">{stats.avgRating}</p>
              <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-1">
              <Brain className="h-4 w-4" />
              Tích cực
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-green-600">{stats.positive}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-1">
              <Brain className="h-4 w-4" />
              Trung lập
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-gray-600">{stats.neutral}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-1">
              <Brain className="h-4 w-4" />
              Tiêu cực
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-red-600">{stats.negative}</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Tìm kiếm theo nội dung, tên món, tên khách..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <select
              value={selectedRating}
              onChange={(e) => setSelectedRating(e.target.value)}
              className="border rounded-md px-3 py-2"
            >
              <option value="all">Tất cả đánh giá</option>
              {[5, 4, 3, 2, 1].map(rating => (
                <option key={rating} value={rating}>{rating} sao</option>
              ))}
            </select>
            <select
              value={selectedSentiment}
              onChange={(e) => setSelectedSentiment(e.target.value)}
              className="border rounded-md px-3 py-2"
            >
              <option value="all">Tất cả cảm xúc</option>
              <option value="positive">Tích cực</option>
              <option value="neutral">Trung lập</option>
              <option value="negative">Tiêu cực</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Reviews List */}
      <Card>
        <CardHeader>
          <CardTitle>Danh sách đánh giá ({filteredReviews.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredReviews.map((review) => (
              <div key={review.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="flex-1 space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-3 mb-1">
                          <h3 className="font-semibold">{review.user_name}</h3>
                          {renderStars(review.rating)}
                        </div>
                        <p className="text-sm text-gray-600">Món: {review.dish_name}</p>
                        <p className="text-xs text-gray-500">
                          {new Date(review.created_at).toLocaleString('vi-VN')}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDelete(review.id)}
                      >
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </Button>
                    </div>
                    
                    <p className="text-gray-700">{review.comment}</p>
                    
                    {review.sentiment && (
                      <div className="flex items-center gap-2 pt-2 border-t">
                        <Brain className="h-4 w-4 text-purple-600" />
                        <span className="text-sm font-medium text-gray-600">AI Analysis:</span>
                        {getSentimentBadge(review.sentiment, review.sentiment_score)}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
            
            {filteredReviews.length === 0 && (
              <div className="text-center py-12 text-gray-500">
                Không tìm thấy đánh giá nào
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
