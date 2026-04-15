import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Plus, Edit, Trash2, Search, X } from 'lucide-react'
import { staffAPI, customerAPI } from '@/services/api'
import type { Dish, Category } from '@/types'

export default function MenuManagement() {
  const [dishes, setDishes] = useState<Dish[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [filteredDishes, setFilteredDishes] = useState<Dish[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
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
  }, [dishes, searchQuery])

  const loadData = async () => {
    try {
      setLoading(true)
      const [dishesRes, categoriesRes] = await Promise.all([
        staffAPI.getMenu(),
        customerAPI.getCategories()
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

    if (searchQuery) {
      filtered = filtered.filter(d =>
        d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.description.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }

    setFilteredDishes(filtered)
  }

  const handleAdd = () => {
    setEditingId(null)
    setFormData({
      name: '',
      description: '',
      price: '',
      category_id: '',
      image_url: '',
      status: 'available'
    })
    setShowForm(true)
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      const data = {
        ...formData,
        price: parseFloat(formData.price),
        category_id: parseInt(formData.category_id)
      }

      if (editingId) {
        await staffAPI.updateDish(editingId, data)
      } else {
        await staffAPI.createDish(data)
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

  const handleDelete = async (id: number) => {
    if (!confirm('Bạn có chắc chắn muốn xóa món ăn này?')) return

    try {
      await staffAPI.deleteDish(id)
      await loadData()
    } catch (error: any) {
      console.error('Failed to delete dish:', error)
      alert(error.response?.data?.error || 'Không thể xóa món ăn')
    }
  }

  const handleToggleStatus = async (dish: Dish) => {
    try {
      const newStatus = dish.status === 'available' ? 'unavailable' : 'available'
      await staffAPI.updateDish(dish.id, { status: newStatus })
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
          <h1 className="text-2xl font-bold mb-2">Quản lý thực đơn</h1>
          <p className="text-gray-600">Quản lý món ăn và giá cả</p>
        </div>
        {!showForm && (
          <Button onClick={handleAdd}>
            <Plus className="h-4 w-4 mr-2" />
            Thêm món mới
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
                    <option value="available">Còn món</option>
                    <option value="unavailable">Hết món</option>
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

      {/* Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <Input
              type="text"
              placeholder="Tìm kiếm món ăn..."
              className="pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Dishes table */}
      <Card>
        <CardHeader>
          <CardTitle>Danh sách món ăn ({filteredDishes.length} món)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-4">Món ăn</th>
                  <th className="text-left p-4">Danh mục</th>
                  <th className="text-left p-4">Giá</th>
                  <th className="text-left p-4">Trạng thái</th>
                  <th className="text-right p-4">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filteredDishes.map(dish => (
                  <tr key={dish.id} className="border-b hover:bg-gray-50">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        {dish.image_url && (
                          <img 
                            src={dish.image_url} 
                            alt={dish.name}
                            className="w-12 h-12 object-cover rounded"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none'
                            }}
                          />
                        )}
                        <span className="font-medium">{dish.name}</span>
                      </div>
                    </td>
                    <td className="p-4">{dish.category_name}</td>
                    <td className="p-4 font-medium">{dish.price.toLocaleString('vi-VN')}đ</td>
                    <td className="p-4">
                      <span 
                        className={`px-2 py-1 rounded-full text-xs cursor-pointer ${
                          dish.status === 'available' 
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                        onClick={() => handleToggleStatus(dish)}
                        title="Click để thay đổi trạng thái"
                      >
                        {dish.status === 'available' ? 'Còn món' : 'Hết món'}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex justify-end gap-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => handleEdit(dish)}
                          title="Chỉnh sửa"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => handleDelete(dish.id)}
                          title="Xóa"
                        >
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            
            {filteredDishes.length === 0 && (
              <div className="text-center py-12 text-gray-500">
                Không tìm thấy món ăn nào
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
