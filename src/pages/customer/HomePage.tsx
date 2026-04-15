import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Link, useNavigate } from 'react-router-dom'
import { UtensilsCrossed, Calendar, ShoppingCart, Star, Clock, MapPin } from 'lucide-react'
import { customerAPI } from '@/services/api'
import type { Dish } from '@/types'

export default function HomePage() {
  const navigate = useNavigate()
  const [popularDishes, setPopularDishes] = useState<Dish[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadPopularDishes()
  }, [])

  const loadPopularDishes = async () => {
    try {
      setLoading(true)
      const response = await customerAPI.getMenu()
      // Lấy 4 món đầu tiên từ API
      setPopularDishes(response.data.dishes.slice(0, 4))
    } catch (error) {
      console.error('Error loading dishes:', error)
    } finally {
      setLoading(false)
    }
  }
  
  const features = [
    {
      icon: UtensilsCrossed,
      title: 'Thực đơn đa dạng',
      description: 'Hơn 100 món ăn phong phú với hương vị đặc sắc'
    },
    {
      icon: Calendar,
      title: 'Đặt bàn dễ dàng',
      description: 'Đặt bàn trước chỉ với vài thao tác đơn giản'
    },
    {
      icon: ShoppingCart,
      title: 'Đặt món online',
      description: 'Chọn món và đặt hàng trực tuyến tiện lợi'
    },
    {
      icon: Star,
      title: 'Chất lượng cao',
      description: 'Được khách hàng đánh giá 4.8/5 sao'
    }
  ]

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-orange-500 to-orange-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Hương vị tuyệt vời <br />
              đang chờ đón bạn
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-orange-100">
              Trải nghiệm ẩm thực Việt Nam đặc sắc với công nghệ hiện đại
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button asChild size="lg" className="bg-white text-orange-600 hover:bg-gray-100">
                <Link to="/menu">Xem thực đơn</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="bg-transparent border-white text-white hover:bg-white hover:text-orange-600">
                <Link to="/booking">Đặt bàn ngay</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Tại sao chọn chúng tôi?</h2>
            <p className="text-gray-600 text-lg">
              Chúng tôi mang đến trải nghiệm ẩm thực tuyệt vời nhất
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="text-center hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="mx-auto mb-4 w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center">
                    <feature.icon className="h-8 w-8 text-primary" />
                  </div>
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base">{feature.description}</CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Dishes */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Món ăn phổ biến</h2>
            <p className="text-gray-600 text-lg">
              Những món ăn được yêu thích nhất tại nhà hàng
            </p>
          </div>
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
              <p className="mt-4 text-gray-600">Đang tải món ăn...</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {popularDishes.map((dish) => (
                  <Card 
                    key={dish.id} 
                    className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer"
                    onClick={() => navigate(`/dish/${dish.id}`)}
                  >
                    <img 
                      src={dish.image_url} 
                      alt={dish.name}
                      className="w-full h-48 object-cover"
                    />
                    <CardHeader>
                      <CardTitle className="text-lg">{dish.name}</CardTitle>
                      <div className="flex items-center justify-between">
                        <span className="text-orange-500 font-bold text-xl">
                          {dish.price.toLocaleString('vi-VN')}đ
                        </span>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-gray-600 text-sm line-clamp-2">{dish.description}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
              <div className="text-center mt-8">
                <Button asChild size="lg" variant="outline">
                  <Link to="/menu">Xem tất cả món ăn</Link>
                </Button>
              </div>
            </>
          )}
        </div>
      </section>

      {/* Info Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <Clock className="h-8 w-8 text-primary" />
                  <CardTitle>Giờ mở cửa</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">Thứ 2 - Chủ nhật</p>
                <p className="font-semibold text-lg">9:00 - 22:00</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <MapPin className="h-8 w-8 text-primary" />
                  <CardTitle>Địa chỉ</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">123 Đường ABC, Quận 1</p>
                <p className="font-semibold text-lg">TP. Hồ Chí Minh</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <Star className="h-8 w-8 text-primary" />
                  <CardTitle>Đánh giá</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">Từ khách hàng</p>
                <p className="font-semibold text-lg">4.8/5 ⭐⭐⭐⭐⭐</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-orange-500 to-orange-600 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Bắt đầu trải nghiệm ngay hôm nay
          </h2>
          <p className="text-xl mb-8 text-orange-100">
            Đặt bàn hoặc đặt món ngay để thưởng thức ẩm thực tuyệt vời
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg" className="bg-white text-orange-600 hover:bg-gray-100">
              <Link to="/booking">Đặt bàn</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="bg-transparent border-white text-white hover:bg-white hover:text-orange-600">
              <Link to="/menu">Đặt món</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
