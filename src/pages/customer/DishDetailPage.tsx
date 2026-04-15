import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { ArrowLeft, Plus, Minus, Star, ShoppingCart } from 'lucide-react'
import { customerAPI } from '@/services/api'
import type { Dish, Review } from '@/types'
import { useAuth } from '@/contexts/AuthContext'

export default function DishDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  
  const [dish, setDish] = useState<Dish | null>(null)
  const [reviews, setReviews] = useState<Review[]>([])
  const [quantity, setQuantity] = useState(1)
  const [loading, setLoading] = useState(true)
  
  // Review form
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [showReviewForm, setShowReviewForm] = useState(false)

  useEffect(() => {
    loadDishDetails()
  }, [id])

  const loadDishDetails = async () => {
    try {
      setLoading(true)
      
      // Load dish info
      const menuRes = await customerAPI.getMenu()
      const foundDish = menuRes.data.dishes.find((d: Dish) => d.id === parseInt(id!))
      
      if (!foundDish) {
        navigate('/menu')
        return
      }
      
      setDish(foundDish)
      
      // Load reviews for this dish
      const reviewsRes = await customerAPI.getReviews()
      const dishReviews = reviewsRes.data.reviews.filter(
        (r: Review) => r.dish_id === parseInt(id!)
      )
      setReviews(dishReviews)
      
    } catch (error) {
      console.error('Error loading dish details:', error)
    } finally {
      setLoading(false)
    }
  }

  const addToCart = () => {
    if (!dish) return
    
    const savedCart = localStorage.getItem('cart')
    const cart: { [key: number]: number } = savedCart ? JSON.parse(savedCart) : {}
    
    cart[dish.id] = (cart[dish.id] || 0) + quantity
    localStorage.setItem('cart', JSON.stringify(cart))
    
    alert(`Đã thêm ${quantity} ${dish.name} vào giỏ hàng`)
  }

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!dish || !user) {
      alert('Vui lòng đăng nhập để đánh giá')
      return
    }
    
    try {
      setSubmitting(true)
      
      await customerAPI.createReview({
        dish_id: dish.id,
        rating,
        comment
      })
      
      // Reload reviews
      await loadDishDetails()
      
      // Reset form
      setRating(5)
      setComment('')
      setShowReviewForm(false)
      
      alert('Đánh giá thành công!')
    } catch (error: any) {
      console.error('Error submitting review:', error)
      alert(error.response?.data?.error || 'Gửi đánh giá thất bại')
    } finally {
      setSubmitting(false)
    }
  }

  const getAverageRating = () => {
    if (reviews.length === 0) return 0
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0)
    return (sum / reviews.length).toFixed(1)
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

  if (!dish) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Không tìm thấy món ăn</p>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 min-h-[calc(100vh-16rem)]">
      {/* Back Button */}
      <Button
        variant="outline"
        onClick={() => navigate('/menu')}
        className="mb-6"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Quay lại thực đơn
      </Button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Dish Image */}
        <div>
          <img
            src={dish.image_url}
            alt={dish.name}
            className="w-full rounded-lg shadow-lg object-cover"
            style={{ maxHeight: '500px' }}
          />
        </div>

        {/* Dish Info */}
        <div>
          <h1 className="text-3xl font-bold mb-2">{dish.name}</h1>
          
          {/* Rating */}
          <div className="flex items-center gap-2 mb-4">
            <div className="flex">
              {[1, 2, 3, 4, 5].map(star => (
                <Star
                  key={star}
                  className={`h-5 w-5 ${
                    star <= parseFloat(getAverageRating())
                      ? 'text-yellow-400 fill-yellow-400'
                      : 'text-gray-300'
                  }`}
                />
              ))}
            </div>
            <span className="text-sm text-gray-600">
              {getAverageRating()} ({reviews.length} đánh giá)
            </span>
          </div>

          {/* Price */}
          <p className="text-3xl font-bold text-orange-500 mb-4">
            {dish.price.toLocaleString('vi-VN')}đ
          </p>

          {/* Description */}
          <div className="mb-6">
            <h3 className="font-semibold mb-2">Mô tả</h3>
            <p className="text-gray-600">{dish.description}</p>
          </div>

          {/* Status */}
          <div className="mb-6">
            <Badge variant={dish.status === 'available' ? 'default' : 'secondary'}>
              {dish.status === 'available' ? 'Còn hàng' : 'Hết hàng'}
            </Badge>
          </div>

          {/* Quantity Selection */}
          {dish.status === 'available' && (
            <div className="mb-6">
              <label className="block text-sm font-semibold mb-2">Số lượng</label>
              <div className="flex items-center gap-4">
                <div className="flex items-center border rounded">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="w-16 text-center">{quantity}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setQuantity(quantity + 1)}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                
                <Button
                  className="flex-1 bg-orange-500 hover:bg-orange-600"
                  onClick={addToCart}
                >
                  <ShoppingCart className="h-4 w-4 mr-2" />
                  Thêm vào giỏ - {(dish.price * quantity).toLocaleString('vi-VN')}đ
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Reviews Section */}
      <div className="mt-12">
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Đánh giá ({reviews.length})</CardTitle>
              {user && (
                <Button
                  variant="outline"
                  onClick={() => setShowReviewForm(!showReviewForm)}
                >
                  {showReviewForm ? 'Hủy' : 'Viết đánh giá'}
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {/* Review Form */}
            {showReviewForm && (
              <form onSubmit={handleSubmitReview} className="mb-6 p-4 border rounded-lg">
                <div className="mb-4">
                  <label className="block text-sm font-semibold mb-2">Đánh giá</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map(star => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                      >
                        <Star
                          className={`h-8 w-8 cursor-pointer ${
                            star <= rating
                              ? 'text-yellow-400 fill-yellow-400'
                              : 'text-gray-300'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-semibold mb-2">Nhận xét</label>
                  <Textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Chia sẻ trải nghiệm của bạn..."
                    rows={4}
                    required
                  />
                </div>

                <Button
                  type="submit"
                  disabled={submitting}
                  className="bg-orange-500 hover:bg-orange-600"
                >
                  {submitting ? 'Đang gửi...' : 'Gửi đánh giá'}
                </Button>
              </form>
            )}

            {/* Reviews List */}
            {reviews.length === 0 ? (
              <p className="text-gray-500 text-center py-8">
                Chưa có đánh giá nào. Hãy là người đầu tiên!
              </p>
            ) : (
              <div className="space-y-4">
                {reviews.map(review => (
                  <div key={review.id} className="border-b pb-4 last:border-0">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="font-semibold">{review.user?.name || 'Khách hàng'}</p>
                        <div className="flex items-center gap-2">
                          <div className="flex">
                            {[1, 2, 3, 4, 5].map(star => (
                              <Star
                                key={star}
                                className={`h-4 w-4 ${
                                  star <= review.rating
                                    ? 'text-yellow-400 fill-yellow-400'
                                    : 'text-gray-300'
                                }`}
                              />
                            ))}
                          </div>
                          <span className="text-sm text-gray-500">
                            {new Date(review.created_at).toLocaleDateString('vi-VN')}
                          </span>
                        </div>
                      </div>
                    </div>
                    <p className="text-gray-600">{review.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
