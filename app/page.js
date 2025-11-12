'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Instagram, MapPin, Phone, ShoppingBag, X, Plus, Minus, Trash2 } from 'lucide-react'
import Navbar from '@/components/Navbar'
import FloatingWhatsApp from '@/components/FloatingWhatsApp'
import ProductCard from '@/components/ProductCard'
import WhatsAppOrderButton from '@/components/WhatsAppOrderButton'
import HomeCarousel from "@/components/HomeCarousel";
import SampleProductsGrid from "@/components/SampleProductsGrid";

export default function App() {
  const [products, setProducts] = useState([])
  const [filteredProducts, setFilteredProducts] = useState([])
  const [cart, setCart] = useState([])
  const [currentPage, setCurrentPage] = useState('home')
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [selectedSize, setSelectedSize] = useState('')
  const [filters, setFilters] = useState({
    ageGroup: 'all',
    category: 'All',
    minPrice: 500,
    maxPrice: 5000,
    search: ''
  })
  
  // Admin state
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false)
  const [adminEmail, setAdminEmail] = useState('')
  const [adminPassword, setAdminPassword] = useState('')
  const [adminProducts, setAdminProducts] = useState([])
  const [editingProduct, setEditingProduct] = useState(null)
  const [csvData, setCsvData] = useState('')

  // Load cart from localStorage
  useEffect(() => {
    try {
      const savedCart = typeof window !== 'undefined' ? localStorage.getItem('advaya_cart_v2') : null
      if (savedCart) {
        setCart(JSON.parse(savedCart))
      }
    } catch (e) {
      console.warn('Could not read cart from localStorage', e)
    }
    fetchProducts()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Save cart to localStorage
  useEffect(() => {
    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem('advaya_cart_v2', JSON.stringify(cart))
      }
    } catch (e) {
      console.warn('Could not save cart to localStorage', e)
    }
  }, [cart])

  const fetchProducts = async () => {
    try {
      const response = await fetch('/api/products')
      const data = await response.json()

      // Normalize incoming product formats (Google Sheets rows or existing API shapes)
      const normalized = (data || []).map((p, idx) => {
        const id = p.product_id || p.id || p._id || p.productId || `sheet-${idx}`
        const name = p.name || p.title || ''
        const price = Number(p.price ?? p.price_inr ?? 0)
        const images = p.image_url ? [p.image_url] : (p.images || [])
        const category = p.category || p.ageGroup || ''
        const sizes = Array.isArray(p.sizes) ? p.sizes : (p.sizes ? String(p.sizes).split(',').map(s=>s.trim()) : [])
        const description = p.description || ''
        const stock = Number(p.stock ?? 100)
        const discountPercent = Number((p.discountPercent ?? p.discount) || 0)

        return {
          id,
          name,
          price,
          images,
          category,
          sizes,
          description,
          stock,
          discountPercent
        }
      })

      setProducts(normalized)
      setFilteredProducts(normalized)
    } catch (error) {
      console.error('Error fetching products:', error)
    }
  }

  const applyFilters = () => {
    let filtered = products || []

    if (filters.ageGroup !== 'all') {
      // our normalized product uses `category` to store ageGroup sometimes;
      // check both `ageGroup` and `category`
      filtered = filtered.filter(p => (p.ageGroup === filters.ageGroup) || (p.category === filters.ageGroup) )
    }

    if (filters.category && filters.category !== 'All') {
      filtered = filtered.filter(p => p.category === filters.category)
    }

    if (filters.search) {
      filtered = filtered.filter(p =>
        (p.name || '').toLowerCase().includes(filters.search.toLowerCase()) ||
        (p.description || '').toLowerCase().includes(filters.search.toLowerCase())
      )
    }

    filtered = filtered.filter(p => {
      const price = Number(p.price ?? 0)
      return price >= (filters.minPrice ?? 0) && price <= (filters.maxPrice ?? Infinity)
    })

    setFilteredProducts(filtered)
  }

  useEffect(() => {
    applyFilters()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters, products])

  const addToCart = (product, size) => {
    if (!product) return
    const existingItem = cart.find(item => item.productId === product.id && item.size === size)

    if (existingItem) {
      setCart(cart.map(item =>
        item.productId === product.id && item.size === size
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ))
    } else {
      setCart([...cart, {
        productId: product.id,
        name: product.name,
        price: product.discountPercent > 0 
          ? Math.round(product.price - (product.price * product.discountPercent / 100))
          : product.price,
        image: (product.images && product.images[0]) || '',
        size: size,
        quantity: 1
      }])
    }
  }

  const removeFromCart = (productId, size) => {
    setCart(cart.filter(item => !(item.productId === productId && item.size === size)))
  }

  const updateQuantity = (productId, size, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(productId, size)
    } else {
      setCart(cart.map(item =>
        item.productId === productId && item.size === size
          ? { ...item, quantity: newQuantity }
          : item
      ))
    }
  }

  const getCartTotal = () => {
    return cart.reduce((total, item) => total + (Number(item.price || 0) * Number(item.quantity || 0)), 0)
  }

  const viewProductDetail = async (productId) => {
    try {
      // Prefer client-side product data (from the list). Fall back to API if not present.
      let product = (products || []).find(p => p.id === productId)
      if (!product) {
        const response = await fetch(`/api/products/${productId}`)
        product = await response.json()
      }

      if (!product) {
        console.warn('Product not found:', productId)
        return
      }

      setSelectedProduct(product)
      setSelectedSize((product.sizes && product.sizes[0]) || '')
      setCurrentPage('product')
    } catch (error) {
      console.error('Error fetching product:', error)
    }
  }

  // Admin functions
  const handleAdminLogin = async () => {
    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: adminEmail, password: adminPassword })
      })
      
      const data = await response.json()
      
      if (data.success) {
        setIsAdminLoggedIn(true)
        fetchAdminProducts()
      } else {
        alert('Invalid credentials')
      }
    } catch (error) {
      console.error('Error logging in:', error)
      alert('Login failed')
    }
  }

  const fetchAdminProducts = async () => {
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem("adminToken") : null;
      if (!token) {
        console.warn("No token found");
        return;
      }

      const res = await fetch("/api/admin/products", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (!res.ok) {
        console.error("Admin fetch error:", data);
        setAdminProducts([]); // Prevents map() crash
        return;
      }

      setAdminProducts(Array.isArray(data) ? data : []); // Ensure array
    } catch (err) {
      console.error("Error fetching admin products:", err);
      setAdminProducts([]);
    }
  }

  const handleSaveProduct = async (product) => {
    try {
      const url = product._id ? `/api/admin/products/${product.id}` : '/api/admin/products'
      const method = product._id ? 'PUT' : 'POST'
      
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(product)
      })
      
      if (response.ok) {
        alert('Product saved successfully!')
        fetchAdminProducts()
        fetchProducts()
        setEditingProduct(null)
      } else {
        const err = await response.json().catch(()=>({message:'unknown error'}))
        console.error('Save product failed', err)
        alert('Save failed')
      }
    } catch (error) {
      console.error('Error saving product:', error)
      alert('Save failed')
    }
  }

  const handleDeleteProduct = async (id) => {
    if (!confirm('Are you sure you want to delete this product?')) return
    
    try {
      const response = await fetch(`/api/admin/products/${id}`, {
        method: 'DELETE'
      })
      
      if (response.ok) {
        alert('Product deleted successfully!')
        fetchAdminProducts()
        fetchProducts()
      } else {
        alert('Delete failed')
      }
    } catch (error) {
      console.error('Error deleting product:', error)
      alert('Delete failed')
    }
  }

  const handleCSVUpload = async () => {
    try {
      const lines = csvData.trim().split('\n').filter(Boolean)
      if (lines.length <= 1) {
        alert('CSV appears empty or only contains headers')
        return
      }
      const headers = lines[0].split(',').map(h => h.trim())
      const items = []
      
      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',').map(v => v.trim())
        const item = {}
        headers.forEach((header, index) => {
          item[header] = values[index]
        })
        items.push(item)
      }
      
      const response = await fetch('/api/admin/products/csv', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items })
      })
      
      const data = await response.json()
      
      if (data.success) {
        alert(`Successfully uploaded ${data.count ?? items.length} products!`)
        fetchAdminProducts()
        fetchProducts()
        setCsvData('')
      } else {
        alert('Upload failed')
      }
    } catch (error) {
      console.error('Error uploading CSV:', error)
      alert('CSV upload failed')
    }
  }

  // Render Home Page
  const renderHome = () => (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Top carousel (from components/HomeCarousel) */}
      <HomeCarousel />

      {/* Hero Section */}
      <section className="relative h-[600px] overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-rose-100 via-pink-50 to-amber-50"></div>
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0icmdiYSgyNTEsMTEzLDEzMywwLjEpIiBzdHJva2Utd2lkdGg9IjEiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] opacity-30"></div>
        
        <div className="relative container mx-auto h-full flex items-center px-4">
          <motion.div
            initial={{ x: -100, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.8 }}
            className="max-w-2xl"
          >
            <h1 className="text-7xl font-bold mb-6 bg-gradient-to-r from-rose-500 via-pink-500 to-amber-500 bg-clip-text text-transparent">
              Fashion for Every Star
            </h1>
            <p className="text-2xl text-gray-700 mb-8">
              Men’s Style Hub
              Trendy • Classy • Confident
            </p>
            <div className="flex gap-4">
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button 
                  size="lg" 
                  onClick={() => { setFilters({...filters, ageGroup: 'boys'}); setCurrentPage('shop'); }}
                  className="bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 text-white px-8 py-6 text-lg rounded-full shadow-lg"
                >
                  Mens Wear
                </Button>
              </motion.div>
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button 
                  size="lg" 
                  onClick={() => { setFilters({...filters, ageGroup: 'kids'}); setCurrentPage('shop'); }}
                  className="bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-amber-500 hover:to-yellow-600 text-white px-8 py-6 text-lg rounded-full shadow-lg"
                >
                  Kids Wear
                </Button>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Sample Products Grid */}
      <section className="py-12">
        <SampleProductsGrid />
      </section>

      {/* Trending Section */}
      <div className="container mx-auto py-16 px-4">
        <motion.h2 
          initial={{ y: 50, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          viewport={{ once: true }}
          className="text-5xl font-bold text-center mb-12 bg-gradient-to-r from-rose-500 to-amber-500 bg-clip-text text-transparent"
        >
          Trending Now
        </motion.h2>
        
        <motion.div 
          className="grid md:grid-cols-3 gap-8"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: {
                staggerChildren: 0.2
              }
            }
          }}
        >
          {(filteredProducts || []).slice(0, 6).map((product) => (
            <motion.div
              key={product.id}
              variants={{
                hidden: { y: 50, opacity: 0 },
                visible: { y: 0, opacity: 1 }
              }}
            >
              <ProductCard product={product} onClick={() => viewProductDetail(product.id)} />
            </motion.div>
          ))}
        </motion.div>

        <motion.div 
          className="text-center mt-12"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
        >
          <Button 
            onClick={() => setCurrentPage('shop')} 
            size="lg" 
            variant="outline"
            className="border-2 border-rose-400 text-rose-600 hover:bg-rose-50 px-8 py-6 text-lg rounded-full"
          >
            View All Products
          </Button>
        </motion.div>
      </div>

      {/* Categories Section */}
      <div className="bg-gradient-to-br from-rose-50 to-amber-50 py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-5xl font-bold text-center mb-12">Shop by Age Group</h2>
          <div className="grid md:grid-cols-2 gap-8">
            <motion.div
              whileHover={{ scale: 1.02, y: -5 }}
              className="cursor-pointer"
              onClick={() => { setFilters({...filters, ageGroup: 'boys'}); setCurrentPage('shop'); }}
            >
              <Card className="overflow-hidden backdrop-blur-sm bg-white/70 hover:shadow-2xl transition-shadow">
                <CardContent className="p-8 text-center">
                  <div className="text-6xl mb-4">👦</div>
                  <h3 className="text-4xl font-bold mb-4 text-rose-600">Boys Collection</h3>
                  <p className="text-gray-600 mb-4">Stylish and comfortable clothing for boys</p>
                  <Button className="bg-rose-500 hover:bg-rose-600 text-white rounded-full">
                    Explore Boys
                  </Button>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.02, y: -5 }}
              className="cursor-pointer"
              onClick={() => { setFilters({...filters, ageGroup: 'kids'}); setCurrentPage('shop'); }}
            >
              <Card className="overflow-hidden backdrop-blur-sm bg-white/70 hover:shadow-2xl transition-shadow">
                <CardContent className="p-8 text-center">
                  <div className="text-6xl mb-4">👶</div>
                  <h3 className="text-4xl font-bold mb-4 text-amber-500">Kids Collection</h3>
                  <p className="text-gray-600 mb-4">Adorable outfits for little ones</p>
                  <Button className="bg-amber-400 hover:bg-amber-500 text-white rounded-full">
                    Explore Kids
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </div>
    </motion.div>
  )

  // Render Shop Page
  const renderShop = () => (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="container mx-auto py-8 px-4"
    >
      <h1 className="text-5xl font-bold mb-8 bg-gradient-to-r from-rose-500 to-amber-500 bg-clip-text text-transparent">
        {filters.ageGroup === 'boys' ? 'Boys Collection' : filters.ageGroup === 'kids' ? 'Kids Collection' : 'All Products'}
      </h1>

      {/* Filters */}
      <div className="mb-8 p-6 bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg">
        <div className="grid md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-2">Age Group</label>
            <select
              value={filters.ageGroup}
              onChange={(e) => setFilters({...filters, ageGroup: e.target.value})}
              className="w-full p-2 border rounded-lg"
            >
              <option value="all">All</option>
              <option value="boys">Boys</option>
              <option value="kids">Kids</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">Category</label>
            <select
              value={filters.category}
              onChange={(e) => setFilters({...filters, category: e.target.value})}
              className="w-full p-2 border rounded-lg"
            >
              <option value="All">All Categories</option>
              <option value="T-Shirts">T-Shirts</option>
              <option value="Shirts">Shirts</option>
              <option value="Bottoms">Bottoms</option>
              <option value="Outerwear">Outerwear</option>
              <option value="Sets">Sets</option>
              <option value="Festive">Festive</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">Min Price: ₹{filters.minPrice}</label>
            <input
              type="range"
              min="500"
              max="5000"
              step="100"
              value={filters.minPrice}
              onChange={(e) => setFilters({...filters, minPrice: parseInt(e.target.value)})}
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">Max Price: ₹{filters.maxPrice}</label>
            <input
              type="range"
              min="500"
              max="5000"
              step="100"
              value={filters.maxPrice}
              onChange={(e) => setFilters({...filters, maxPrice: parseInt(e.target.value)})}
              className="w-full"
            />
          </div>
        </div>

        <div className="mt-4">
          <Input
            placeholder="Search products..."
            value={filters.search}
            onChange={(e) => setFilters({...filters, search: e.target.value})}
            className="w-full"
          />
        </div>
      </div>

      {/* Products Grid */}
      <motion.div 
        className="grid md:grid-cols-3 lg:grid-cols-4 gap-6"
        initial="hidden"
        animate="visible"
        variants={{
          hidden: { opacity: 0 },
          visible: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
          }
        }}
      >
        {(filteredProducts || []).map((product) => (
          <motion.div
            key={product.id}
            variants={{
              hidden: { y: 20, opacity: 0 },
              visible: { y: 0, opacity: 1 }
            }}
          >
            <ProductCard product={product} onClick={() => viewProductDetail(product.id)} />
          </motion.div>
        ))}
      </motion.div>

      {(!filteredProducts || filteredProducts.length === 0) && (
        <div className="text-center py-16">
          <p className="text-xl text-gray-600">No products found matching your filters.</p>
        </div>
      )}
    </motion.div>
  )

  // Render Product Detail
  const renderProductDetail = () => {
    if (!selectedProduct) return null

    const discountedPrice = selectedProduct.discountPercent > 0
      ? Math.round(selectedProduct.price - (selectedProduct.price * selectedProduct.discountPercent / 100))
      : selectedProduct.price

    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="container mx-auto py-8 px-4"
      >
        <Button onClick={() => setCurrentPage('shop')} variant="outline" className="mb-6">
          ← Back to Shop
        </Button>

        <div className="grid md:grid-cols-2 gap-12">
          {/* Product Image */}
          <motion.div
            initial={{ x: -50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            className="aspect-[3/4] relative overflow-hidden rounded-2xl shadow-2xl"
          >
            <img src={selectedProduct.images?.[0] || ''} alt={selectedProduct.name} className="w-full h-full object-cover" />
          </motion.div>

          {/* Product Info */}
          <motion.div
            initial={{ x: 50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
          >
            <Badge className="mb-4">{selectedProduct.category}</Badge>
            <h1 className="text-5xl font-bold mb-4">{selectedProduct.name}</h1>

            <div className="flex items-center gap-3 mb-6">
              {selectedProduct.discountPercent > 0 ? (
                <>
                  <span className="text-4xl font-bold text-rose-600">
                    ₹{(discountedPrice || 0).toLocaleString()}
                  </span>
                  <span className="text-xl text-gray-500 line-through">
                    ₹{(selectedProduct.price || 0).toLocaleString()}
                  </span>
                  <Badge className="bg-rose-500">
                    {selectedProduct.discountPercent}% OFF
                  </Badge>
                </>
              ) : (
                <span className="text-4xl font-bold text-gray-900">
                  ₹{(selectedProduct.price || 0).toLocaleString()}
                </span>
              )}
            </div>

            <p className="text-gray-600 mb-8 text-lg leading-relaxed">{selectedProduct.description}</p>

            {/* Size Selection */}
            {selectedProduct.sizes && selectedProduct.sizes.length > 0 && (
              <div className="mb-6">
                <label className="block text-sm font-semibold mb-3">Select Size:</label>
                <div className="flex gap-3">
                  {selectedProduct.sizes.map(size => (
                    <motion.button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`px-6 py-3 rounded-full font-semibold transition-all ${
                        selectedSize === size
                          ? 'bg-rose-500 text-white shadow-lg scale-105'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      {size}
                    </motion.button>
                  ))}
                </div>
              </div>
            )}

            {/* Stock Status */}
            <div className="mb-8">
              {selectedProduct.stock > 0 ? (
                <p className="text-green-600 font-semibold flex items-center gap-2">
                  <span className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></span>
                  In Stock ({selectedProduct.stock} available)
                </p>
              ) : (
                <p className="text-red-600 font-semibold flex items-center gap-2">
                  <span className="w-3 h-3 bg-red-500 rounded-full"></span>
                  Out of Stock
                </p>
              )}
            </div>

            {/* Buttons */}
            <div className="space-y-4">
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Button
                  size="lg"
                  className="w-full bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 text-white text-lg py-6 rounded-full shadow-lg"
                  onClick={() => {
                    if (selectedSize) {
                      addToCart(selectedProduct, selectedSize)
                      alert('Added to cart!')
                    } else {
                      alert('Please select a size')
                    }
                  }}
                  disabled={selectedProduct.stock === 0}
                >
                  <ShoppingBag className="w-5 h-5 mr-2" />
                  Add to Cart
                </Button>
              </motion.div>

              <WhatsAppOrderButton
                items={[{
                  name: selectedProduct.name,
                  price: discountedPrice,
                  size: selectedSize,
                  quantity: 1
                }]}
                total={discountedPrice}
                className="w-full py-6 rounded-full"
              />
            </div>
          </motion.div>
        </div>
      </motion.div>
    )
  }

  // Render Cart
  const renderCart = () => (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="container mx-auto py-8 px-4"
    >
      <h1 className="text-5xl font-bold mb-8 bg-gradient-to-r from-rose-500 to-amber-500 bg-clip-text text-transparent">
        Shopping Cart
      </h1>

      {cart.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-8xl mb-6">🛒</div>
          <p className="text-2xl text-gray-600 mb-6">Your cart is empty</p>
          <Button 
            onClick={() => setCurrentPage('shop')} 
            className="bg-rose-500 hover:bg-rose-600 text-white px-8 py-6 text-lg rounded-full"
          >
            Start Shopping
          </Button>
        </div>
      ) : (
        <div className="grid md:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="md:col-span-2 space-y-4">
            {cart.map((item, index) => (
              <motion.div
                key={`${item.productId}-${item.size}-${index}`}
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="overflow-hidden backdrop-blur-sm bg-white/80 hover:shadow-xl transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex gap-4">
                      <img src={item.image || ''} alt={item.name} className="w-24 h-32 object-cover rounded-lg" />
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg mb-1">{item.name}</h3>
                        <p className="text-gray-600 mb-2">Size: {item.size}</p>
                        <p className="text-rose-600 font-bold text-xl mb-3">₹{(item.price || 0).toLocaleString()}</p>
                        <div className="flex items-center gap-3">
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => updateQuantity(item.productId, item.size, item.quantity - 1)}
                            className="p-2 bg-gray-100 rounded-full hover:bg-gray-200"
                          >
                            <Minus className="w-4 h-4" />
                          </motion.button>
                          <span className="font-semibold text-lg w-8 text-center">{item.quantity}</span>
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => updateQuantity(item.productId, item.size, item.quantity + 1)}
                            className="p-2 bg-gray-100 rounded-full hover:bg-gray-200"
                          >
                            <Plus className="w-4 h-4" />
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => removeFromCart(item.productId, item.size)}
                            className="ml-auto p-2 bg-red-50 text-red-600 rounded-full hover:bg-red-100"
                          >
                            <Trash2 className="w-4 h-4" />
                          </motion.button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Cart Summary */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
          >
            <Card className="sticky top-24 backdrop-blur-sm bg-white/90 shadow-2xl">
              <CardContent className="p-6">
                <h2 className="text-2xl font-bold mb-6">Order Summary</h2>
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span className="font-semibold">₹{getCartTotal().toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Shipping:</span>
                    <span className="font-semibold text-green-600">FREE</span>
                  </div>
                  <div className="border-t pt-3 flex justify-between text-xl font-bold">
                    <span>Total:</span>
                    <span className="text-rose-600">₹{getCartTotal().toLocaleString()}</span>
                  </div>
                </div>

                <WhatsAppOrderButton
                  items={cart}
                  total={getCartTotal()}
                  className="w-full py-6 rounded-full text-lg"
                />

                <p className="text-sm text-gray-600 mt-4 text-center">
                  💬 Complete your order via WhatsApp for instant confirmation
                </p>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      )}
    </motion.div>
  )

  // Render Admin Panel
  // const renderAdmin = () => {
  //   if (!isAdminLoggedIn) {
  //     return (
  //       <motion.div
  //         initial={{ opacity: 0, scale: 0.9 }}
  //         animate={{ opacity: 1, scale: 1 }}
  //         className="container mx-auto py-16 px-4 max-w-md"
  //       >
  //         <Card className="backdrop-blur-sm bg-white/90 shadow-2xl">
  //           <CardContent className="p-8">
  //             <h2 className="text-3xl font-bold mb-6 text-center">Admin Login</h2>
  //             <div className="space-y-4">
  //               <div>
  //                 <label className="block text-sm font-semibold mb-2">Email</label>
  //                 <Input
  //                   type="email"
  //                   value={adminEmail}
  //                   onChange={(e) => setAdminEmail(e.target.value)}
  //                   placeholder="admin@advaya.com"
  //                 />
  //               </div>
  //               <div>
  //                 <label className="block text-sm font-semibold mb-2">Password</label>
  //                 <Input
  //                   type="password"
  //                   value={adminPassword}
  //                   onChange={(e) => setAdminPassword(e.target.value)}
  //                   placeholder="Enter password"
  //                 />
  //               </div>
  //               <Button
  //                 onClick={handleAdminLogin}
  //                 className="w-full bg-rose-500 hover:bg-rose-600 text-white py-6 rounded-full"
  //               >
  //                 Login
  //               </Button>
  //               <p className="text-sm text-gray-600 text-center">
  //                 Demo: admin@advaya.com / admin123
  //               </p>
  //             </div>
  //           </CardContent>
  //         </Card>
  //       </motion.div>
  //     )
  //   }

  //   return (
  //     <motion.div
  //       initial={{ opacity: 0 }}
  //       animate={{ opacity: 1 }}
  //       className="container mx-auto py-8 px-4"
  //     >
  //       <div className="flex justify-between items-center mb-8">
  //         <h1 className="text-5xl font-bold bg-gradient-to-r from-rose-500 to-amber-500 bg-clip-text text-transparent">
  //           Admin Panel
  //         </h1>
  //         <Button
  //           onClick={() => setIsAdminLoggedIn(false)}
  //           variant="outline"
  //         >
  //           Logout
  //         </Button>
  //       </div>

  //       {/* CSV Upload */}
  //       <Card className="mb-8 backdrop-blur-sm bg-white/90">
  //         <CardContent className="p-6">
  //           <h3 className="text-xl font-bold mb-4">Bulk Upload (CSV)</h3>
  //           <p className="text-sm text-gray-600 mb-4">
  //             Format: id,name,slug,ageGroup,category,description,price,stock,discountPercent,sku,images,sizes
  //           </p>
  //           <textarea
  //             value={csvData}
  //             onChange={(e) => setCsvData(e.target.value)}
  //             placeholder="Paste CSV data here..."
  //             className="w-full p-4 border rounded-lg min-h-[150px] mb-4"
  //           />
  //           <Button
  //             onClick={handleCSVUpload}
  //             className="bg-amber-500 hover:bg-amber-600"
  //           >
  //             Upload CSV
  //           </Button>
  //         </CardContent>
  //       </Card>

  //       {/* Products List */}
  //       <Card className="backdrop-blur-sm bg-white/90">
  //         <CardContent className="p-6">
  //           <div className="flex justify-between items-center mb-6">
  //             <h3 className="text-2xl font-bold">Products</h3>
  //             <Button
  //               onClick={() => setEditingProduct({})}
  //               className="bg-rose-500 hover:bg-rose-600"
  //             >
  //               Add New Product
  //             </Button>
  //           </div>

  //           <div className="space-y-4">
  //             {(adminProducts || []).map(product => (
  //               <div key={product.id} className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
  //                 <img src={(product.images && product.images[0]) || ''} alt={product.name} className="w-16 h-20 object-cover rounded" />
  //                 <div className="flex-1">
  //                   <h4 className="font-semibold">{product.name}</h4>
  //                   <p className="text-sm text-gray-600">₹{product.price} • Stock: {product.stock}</p>
  //                 </div>
  //                 <Button
  //                   size="sm"
  //                   variant="outline"
  //                   onClick={() => setEditingProduct(product)}
  //                 >
  //                   Edit
  //                 </Button>
  //                 <Button
  //                   size="sm"
  //                   variant="destructive"
  //                   onClick={() => handleDeleteProduct(product.id)}
  //                 >
  //                   Delete
  //                 </Button>
  //               </div>
  //             ))}
  //           </div>
  //         </CardContent>
  //       </Card>

  //       {/* Edit Product Modal */}
  //       {editingProduct && (
  //         <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
  //           <motion.div
  //             initial={{ scale: 0.9, opacity: 0 }}
  //             animate={{ scale: 1, opacity: 1 }}
  //             className="bg-white rounded-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
  //           >
  //             <div className="flex justify-between items-center mb-6">
  //               <h3 className="text-2xl font-bold">
  //                 {editingProduct._id ? 'Edit Product' : 'Add New Product'}
  //               </h3>
  //               <button onClick={() => setEditingProduct(null)}>
  //                 <X className="w-6 h-6" />
  //               </button>
  //             </div>

  //             <div className="space-y-4">
  //               <div>
  //                 <label className="block text-sm font-semibold mb-2">Name</label>
  //                 <Input
  //                   value={editingProduct.name || ''}
  //                   onChange={(e) => setEditingProduct({...editingProduct, name: e.target.value})}
  //                 />
  //               </div>

  //               <div className="grid grid-cols-2 gap-4">
  //                 <div>
  //                   <label className="block text-sm font-semibold mb-2">Age Group</label>
  //                   <select
  //                     value={editingProduct.ageGroup || 'boys'}
  //                     onChange={(e) => setEditingProduct({...editingProduct, ageGroup: e.target.value})}
  //                     className="w-full p-2 border rounded-lg"
  //                   >
  //                     <option value="boys">Boys</option>
  //                     <option value="kids">Kids</option>
  //                   </select>
  //                 </div>

  //                 <div>
  //                   <label className="block text-sm font-semibold mb-2">Category</label>
  //                   <Input
  //                     value={editingProduct.category || ''}
  //                     onChange={(e) => setEditingProduct({...editingProduct, category: e.target.value})}
  //                   />
  //                 </div>
  //               </div>

  //               <div>
  //                 <label className="block text-sm font-semibold mb-2">Description</label>
  //                 <textarea
  //                   value={editingProduct.description || ''}
  //                   onChange={(e) => setEditingProduct({...editingProduct, description: e.target.value})}
  //                   className="w-full p-2 border rounded-lg min-h-[100px]"
  //                 />
  //               </div>

  //               <div className="grid grid-cols-3 gap-4">
  //                 <div>
  //                   <label className="block text-sm font-semibold mb-2">Price</label>
  //                   <Input
  //                     type="number"
  //                     value={editingProduct.price || ''}
  //                     onChange={(e) => setEditingProduct({...editingProduct, price: parseInt(e.target.value) || 0})}
  //                   />
  //                 </div>

  //                 <div>
  //                   <label className="block text-sm font-semibold mb-2">Stock</label>
  //                   <Input
  //                     type="number"
  //                     value={editingProduct.stock || ''}
  //                     onChange={(e) => setEditingProduct({...editingProduct, stock: parseInt(e.target.value) || 0})}
  //                   />
  //                 </div>

  //                 <div>
  //                   <label className="block text-sm font-semibold mb-2">Discount %</label>
  //                   <Input
  //                     type="number"
  //                     value={editingProduct.discountPercent || 0}
  //                     onChange={(e) => setEditingProduct({...editingProduct, discountPercent: parseInt(e.target.value) || 0})}
  //                   />
  //                 </div>
  //               </div>

  //               <div>
  //                 <label className="block text-sm font-semibold mb-2">SKU</label>
  //                 <Input
  //                   value={editingProduct.sku || ''}
  //                   onChange={(e) => setEditingProduct({...editingProduct, sku: e.target.value})}
  //                 />
  //               </div>

  //               <div>
  //                 <label className="block text-sm font-semibold mb-2">Image URL</label>
  //                 <Input
  //                   value={(editingProduct.images && editingProduct.images[0]) || ''}
  //                   onChange={(e) => setEditingProduct({...editingProduct, images: [e.target.value]})}
  //                   placeholder="https://..."
  //                 />
  //               </div>

  //               <div>
  //                 <label className="block text-sm font-semibold mb-2">Sizes (comma separated)</label>
  //                 <Input
  //                   value={(editingProduct.sizes && editingProduct.sizes.join(',')) || ''}
  //                   onChange={(e) => setEditingProduct({...editingProduct, sizes: e.target.value.split(',').map(s => s.trim())})}
  //                   placeholder="S,M,L,XL"
  //                 />
  //               </div>

  //               <div className="flex gap-4">
  //                 <Button
  //                   onClick={() => handleSaveProduct(editingProduct)}
  //                   className="flex-1 bg-rose-500 hover:bg-rose-600"
  //                 >
  //                   Save Product
  //                 </Button>
  //                 <Button
  //                   onClick={() => setEditingProduct(null)}
  //                   variant="outline"
  //                   className="flex-1"
  //                 >
  //                   Cancel
  //                 </Button>
  //               </div>
  //             </div>
  //           </motion.div>
  //         </div>
  //       )}
  //     </motion.div>
  //   )
  // }

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-white to-amber-50">
      <Navbar cart={cart} currentPage={currentPage} setCurrentPage={setCurrentPage} />

      <main>
        {currentPage === 'home' && renderHome()}
        {currentPage === 'shop' && renderShop()}
        {(currentPage === 'boys' || currentPage === 'kids') && renderShop()}
        {currentPage === 'product' && renderProductDetail()}
        {currentPage === 'cart' && renderCart()}
        {currentPage === 'admin' && renderAdmin()}
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 mt-16">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-3xl font-bold mb-4 bg-gradient-to-r from-rose-400 to-amber-400 bg-clip-text text-transparent">
                Advaya Fashion
              </h3>
              <p className="text-gray-400">Men’s Style Hub Trendy • Classy • Confident</p>
              <p className="text-gray-400"></p>
            </div>

            <div>
              <h4 className="font-bold mb-4 text-lg">Contact Us</h4>
              <div className="space-y-2 text-gray-400">
                <p className="flex items-center gap-2">
                  <Phone className="w-4 h-4" /> +91 9972779543
                </p>
                <a
                  href="https://www.instagram.com/advaya__fashion/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 hover:text-rose-400 transition-colors"
                >
                  <Instagram className="w-4 h-4" /> @advaya__fashion
                </a>
                <a
                  href="https://share.google/BhY3n8z6mj7wga0sk"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 hover:text-rose-400 transition-colors"
                >
                  <MapPin className="w-4 h-4" /> View on Google Maps
                </a>
              </div>
            </div>

            <div>
              <h4 className="font-bold mb-4 text-lg">Quick Links</h4>
              <div className="space-y-2 text-gray-400">
                <button
                  onClick={() => setCurrentPage('shop')}
                  className="block hover:text-rose-400 transition-colors"
                >
                  Shop All
                </button>
                <button
                  onClick={() => { setFilters({...filters, ageGroup: 'boys'}); setCurrentPage('shop'); }}
                  className="block hover:text-rose-400 transition-colors"
                >
                  Boys Collection
                </button>
                <button
                  onClick={() => { setFilters({...filters, ageGroup: 'kids'}); setCurrentPage('shop'); }}
                  className="block hover:text-rose-400 transition-colors"
                >
                  Kids Collection
                </button>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2025 Advaya Fashion. All rights reserved.</p>
          </div>
        </div>
      </footer>

      <FloatingWhatsApp />
    </div>
  )
}
