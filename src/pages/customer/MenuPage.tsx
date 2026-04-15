import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Search, Plus, ShoppingCart, Minus } from 'lucide-react'
import { customerAPI } from '@/services/api'
import type { Dish, Category } from '@/types'

export default function MenuPage() {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null)
  const [dishes, setDishes] = useState<Dish[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [cart, setCart] = useState<{ [key: number]: number }>({})

  useEffect(() => {
    loadData()
    loadCartFromStorage()
  }, [])

  useEffect(() => {
    saveCartToStorage()
  }, [cart])

  const loadCartFromStorage = () => {
    const savedCart = localStorage.getItem('cart')
    if (savedCart) {
      setCart(JSON.parse(savedCart))
    }
  }

  const saveCartToStorage = () => {
    localStorage.setItem('cart', JSON.stringify(cart))
  }

  const loadData = async () => {
    try {
      setLoading(true)
      const [dishesRes, categoriesRes] = await Promise.all([
        customerAPI.getMenu(),
        customerAPI.getCategories()
      ])
      setDishes(dishesRes.data.dishes)
      setCategories(categoriesRes.data.categories)
    } catch (error: any) {
      console.error('Error loading menu:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = async () => {
    try {
      setLoading(true)
      const params: any = {}
      if (searchQuery) params.search = searchQuery
      if (selectedCategory) params.category_id = selectedCategory
      
      const response = await customerAPI.getMenu(params)
      setDishes(response.data.dishes)
    } catch (error: any) {
      console.error('Error searching:', error)
    } finally {
      setLoading(false)
    }
  }

  const filterByCategory = async (categoryId: number | null) => {
    setSelectedCategory(categoryId)
    try {
      setLoading(true)
      const params: any = {}
      if (categoryId) params.category_id = categoryId
      if (searchQuery) params.search = searchQuery
      
      const response = await customerAPI.getMenu(params)
      setDishes(response.data.dishes)
    } catch (error: any) {
      console.error('Error filtering:', error)
    } finally {
      setLoading(false)
    }
  }

  const addToCart = (dishId: number) => {
    setCart(prev => ({
      ...prev,
      [dishId]: (prev[dishId] || 0) + 1
    }))
  }

  const removeFromCart = (dishId: number) => {
    setCart(prev => {
      const newCart = { ...prev }
      if (newCart[dishId] > 1) {
        newCart[dishId]--
      } else {
        delete newCart[dishId]
      }
      return newCart
    })
  }

  const getCartTotal = () => {
    return Object.entries(cart).reduce((total, [dishId, quantity]) => {
      const dish = dishes.find(d => d.id === parseInt(dishId))
      return total + (dish?.price || 0) * quantity
    }, 0)
  }

  const getCartCount = () => {
    return Object.values(cart).reduce((sum, qty) => sum + qty, 0)
  }

  if (loading && dishes.length === 0) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-gray-600">Đang tải thực đơn...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-[calc(100vh-16rem)]">
        <div className="space-y-6">
          {/* Header with Cart */}
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold">Thực đơn</h1>
              <p className="text-gray-600">Khám phá các món ăn ngon</p>
            </div>
            {getCartCount() > 0 && (
              <Button 
                size="lg" 
                className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600"
                onClick={() => navigate('/cart')}
              >
                <ShoppingCart className="h-5 w-5" />
                <span>Giỏ ({getCartCount()})</span>
                <span className="font-bold">{getCartTotal().toLocaleString()}đ</span>
              </Button>
            )}
          </div>

      {/* Search Bar */}
      <div className="flex gap-2">
        <Input
          placeholder="Tìm kiếm món ăn..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
          className="flex-1"
        />
        <Button onClick={handleSearch} disabled={loading}>
          <Search className="h-4 w-4 mr-2" />
          Tìm
        </Button>
      </div>

      {/* Categories */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        <Button
          variant={selectedCategory === null ? "default" : "outline"}
          onClick={() => filterByCategory(null)}
          disabled={loading}
        >
          Tất cả
        </Button>
        {categories.map(category => (
          <Button
            key={category.id}
            variant={selectedCategory === category.id ? "default" : "outline"}
            onClick={() => filterByCategory(category.id)}
            disabled={loading}
          >
            {category.name}
          </Button>
        ))}
      </div>

      {/* Dishes Grid */}
      {loading ? (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
        </div>
      ) : dishes.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500">Không tìm thấy món ăn</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {dishes.map(dish => (
            <Card key={dish.id} className="overflow-hidden hover:shadow-lg transition-shadow flex flex-col h-full">
              <div 
                className="relative h-48 cursor-pointer flex-shrink-0"
                onClick={() => navigate(`/dish/${dish.id}`)}
              >
                <img
                  src={dish.image_url || 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400'}
                  alt={dish.name}
                  className="w-full h-full object-cover"
                />
                {dish.status === 'unavailable' && (
                  <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                    <span className="text-white font-semibold">Hết món</span>
                  </div>
                )}
              </div>
              <CardHeader className="cursor-pointer flex-shrink-0" onClick={() => navigate(`/dish/${dish.id}`)}>
                <CardTitle className="flex justify-between items-start">
                  <span className="text-lg">{dish.name}</span>
                  <span className="text-orange-500 font-bold whitespace-nowrap ml-2">{dish.price.toLocaleString()}đ</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="flex-grow flex flex-col justify-between">
                <p className="text-gray-600 text-sm mb-4 line-clamp-2">{dish.description}</p>
                
                {cart[dish.id] ? (
                  <div className="flex items-center justify-between mt-auto">
                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="outline" onClick={() => removeFromCart(dish.id)}>
                        <Minus className="h-4 w-4" />
                      </Button>
                      <span className="font-semibold min-w-[2rem] text-center">{cart[dish.id]}</span>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => addToCart(dish.id)}
                        disabled={dish.status === 'unavailable'}
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    <span className="text-sm text-gray-600">
                      {(dish.price * cart[dish.id]).toLocaleString()}đ
                    </span>
                  </div>
                ) : (
                  <Button
                    className="w-full mt-auto bg-orange-500 hover:bg-orange-600"
                    onClick={() => addToCart(dish.id)}
                    disabled={dish.status === 'unavailable'}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Thêm vào giỏ
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
        </div>
      </div>
    </div>
  )
}
