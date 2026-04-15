import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Plus, Edit, Trash2, X, Search } from 'lucide-react'
import { adminAPI } from '@/services/api'
import type { Dish, Category } from '@/types'

export default function DishesManagement() {
  const [dishes, setDishes] = useState<Dish[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [filteredDishes, setFilteredDishes] = useState<Dish[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedStatus, setSelectedStatus] = useState('all')
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category_id: '',
    image_url: '',
    status: 'available'
  })

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    filterDishes()
  }, [dishes, searchQuery, selectedCategory, selectedStatus])

  const loadData = async () => {
    try {
      setLoading(true)
      const [dishesRes, categoriesRes] = await Promise.all([
        adminAPI.getDishes(),
        adminAPI.getCategories()
      ])
      setDishes(dishesRes.data.dishes)
      setCategories(categoriesRes.data.categories)
    } catch (error) {
      console.error('Failed to load data:', error)
    } finally {
      setLoading(false)
    }
  }

  const filterDishes = () => {
    let filtered = dishes

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(d => d.category_id === parseInt(selectedCategory))
    }

    if (selectedStatus !== 'all') {
      filtered = filtered.filter(d => d.status === selectedStatus)
    }

    if (searchQuery) {
      filtered = filtered.filter(d =>
        d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.description.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }

    setFilteredDishes(filtered)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      const data = {
        ...formData,
        price: parseFloat(formData.price),
        category_id: parseInt(formData.category_id)
      }

      if (editingId) {
        await adminAPI.updateDish(editingId, data)
      } else {
        await adminAPI.createDish(data)
      }
      
      setShowForm(false)
      setEditingId(null)
      setFormData({
        name: '',
        description: '',
        price: '',
        category_id: '',
        image_url: '',
        status: 'available'
      })
      await loadData()
    } catch (error: any) {
      console.error('Failed to save dish:', error)
      alert(error.response?.data?.error || 'Không thể lưu món ăn')
    }
  }

  const handleEdit = (dish: Dish) => {
    setEditingId(dish.id)
    setFormData({
      name: dish.name,
      description: dish.description,
      price: dish.price.toString(),
      category_id: dish.category_id.toString(),
      image_url: dish.image_url || '',
      status: dish.status
    })
    setShowForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Bạn có chắc chắn muốn xóa món ăn này?')) return

    try {
      await adminAPI.deleteDish(id)
      await loadData()
    } catch (error: any) {
      console.error('Failed to delete dish:', error)
      alert(error.response?.data?.error || 'Không thể xóa món ăn')
    }
  }

  const handleCancel = () => {
    setShowForm(false)
    setEditingId(null)
    setFormData({
      name: '',
      description: '',
      price: '',
      category_id: '',
      image_url: '',
      status: 'available'
    })
  }

  const handleToggleStatus = async (dish: Dish) => {
    try {
      const newStatus = dish.status === 'available' ? 'unavailable' : 'available'
      await adminAPI.updateDish(dish.id, { status: newStatus })
      await loadData()
    } catch (error) {
      console.error('Failed to update dish status:', error)
      alert('Không thể cập nhật trạng thái món ăn')
    }
  }

  if (loading) {
    return <div className="flex justify-center items-center h-64">Đang tải...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold">Quản lý món ăn</h2>
          <p className="text-gray-600 mt-2">Quản lý danh sách món ăn và thực đơn</p>
        </div>
        {!showForm && (
          <Button onClick={() => setShowForm(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Thêm món ăn
          </Button>
        )}
      </div>

      {/* Form */}
      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>{editingId ? 'Chỉnh sửa món ăn' : 'Thêm món ăn mới'}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Tên món ăn *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="VD: Phở bò tái"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category_id">Danh mục *</Label>
                  <select
                    id="category_id"
                    value={formData.category_id}
                    onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                    className="w-full border rounded-md px-3 py-2"
                    required
                  >
                    <option value="">-- Chọn danh mục --</option>
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="price">Giá (VNĐ) *</Label>
                  <Input
                    id="price"
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    placeholder="50000"
                    min="0"
                    step="1000"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="status">Trạng thái *</Label>
                  <select
                    id="status"
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full border rounded-md px-3 py-2"
                  >
                    <option value="available">Còn hàng</option>
                    <option value="unavailable">Hết hàng</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="image_url">URL hình ảnh</Label>
                <Input
                  id="image_url"
                  value={formData.image_url}
                  onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                  placeholder="https://example.com/image.jpg"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Mô tả</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Mô tả món ăn..."
                  rows={3}
                />
              </div>

              <div className="flex gap-2">
                <Button type="submit">
                  {editingId ? 'Cập nhật' : 'Thêm mới'}
                </Button>
                <Button type="button" variant="outline" onClick={handleCancel}>
                  <X className="h-4 w-4 mr-2" />
                  Hủy
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Tìm kiếm món ăn..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="border rounded-md px-3 py-2"
            >
              <option value="all">Tất cả danh mục</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="border rounded-md px-3 py-2"
            >
              <option value="all">Tất cả trạng thái</option>
              <option value="available">Còn hàng</option>
              <option value="unavailable">Hết hàng</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Dishes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredDishes.map((dish) => (
          <Card key={dish.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              {dish.image_url && (
                <img 
                  src={dish.image_url} 
                  alt={dish.name}
                  className="w-full h-48 object-cover rounded-md mb-2"
                  onError={(e) => {
                    e.currentTarget.src = 'https://via.placeholder.com/300x200?text=No+Image'
                  }}
                />
              )}
              <CardTitle className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="text-lg">{dish.name}</div>
                  <div className="text-sm font-normal text-gray-600">{dish.category_name}</div>
                </div>
                <div className="flex gap-1">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleEdit(dish)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleDelete(dish.id)}
                  >
                    <Trash2 className="h-4 w-4 text-red-600" />
                  </Button>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                {dish.description}
              </p>
              <div className="flex justify-between items-center">
                <span className="text-orange-500 font-bold text-xl">
                  {dish.price.toLocaleString('vi-VN')}đ
                </span>
                <Badge
                  variant={dish.status === 'available' ? 'default' : 'secondary'}
                  className="cursor-pointer"
                  onClick={() => handleToggleStatus(dish)}
                >
                  {dish.status === 'available' ? 'Còn hàng' : 'Hết hàng'}
                </Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredDishes.length === 0 && (
        <Card>
          <CardContent className="py-12">
            <div className="text-center text-gray-500">
              Không tìm thấy món ăn nào
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
