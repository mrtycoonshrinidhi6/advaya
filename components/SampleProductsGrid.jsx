'use client'

import { motion } from 'framer-motion'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ShoppingBag, Eye } from 'lucide-react'
import WhatsAppOrderButton from './WhatsAppOrderButton'

// Generate 15 sample products with realistic data
const sampleProducts = Array(15).fill(0).map((_, i) => {
  const categories = ["Men's Casual", "Women's Ethnic", "Kids Wear", "Accessories", "Formal Wear"]
  const names = [
    'Classic Oxford Shirt', 'Designer Saree', 'Kids Party Dress', 
    'Leather Messenger Bag', 'Slim Fit Blazer', 'Traditional Kurta',
    'Casual Denim Jacket', 'Evening Gown', 'School Uniform Set',
    'Luxury Watch', 'Business Suit', 'Festival Collection',
    'Sports Backpack', 'Wedding Sherwani', 'Premium Wallet'
  ]
  
  // Generate random price between 999 and 9999
  const basePrice = Math.floor(Math.random() * (9999 - 999) + 999)
  
  // Random discount between 10-50%
  const discount = Math.random() > 0.3 ? Math.floor(Math.random() * (50 - 10) + 10) : 0
  
  // Fashion-related keywords for high-quality images
  const fashion_types = ['fashion', 'clothing', 'streetwear', 'model']
  const category = categories[Math.floor(Math.random() * categories.length)]
  
  return {
    id: `grid-${i + 1}`,
    name: names[i],
    category,
    price: basePrice,
    discountPercent: discount,
    images: [`https://source.unsplash.com/featured/800x1000/?${fashion_types[Math.floor(Math.random() * fashion_types.length)]},${category.toLowerCase().replace("'s", "").replace(" ", "-")}`],
    stock: Math.floor(Math.random() * 50) + 10,
    description: `Premium ${category.toLowerCase()} piece. Perfect for any occasion. Made with the finest materials for ultimate style and comfort.`
  }
})

export default function SampleProductsGrid() {
  return (
    <section className="py-16">
      <div className="container mx-auto">
        <motion.h2 
          initial={{ y: 50, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          viewport={{ once: true }}
          className="text-5xl font-bold text-center mb-12 bg-gradient-to-r from-rose-500 to-amber-500 bg-clip-text text-transparent"
        >
          Trending Collection
        </motion.h2>

        <motion.div 
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 p-4 md:p-8"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: { staggerChildren: 0.1 }
            }
          }}
        >
          {sampleProducts.map((product) => {
            const discountedPrice = product.discountPercent > 0 
              ? Math.round(product.price - (product.price * product.discountPercent / 100))
              : product.price
            
            return (
              <motion.div
                key={product.id}
                variants={{
                  hidden: { y: 20, opacity: 0 },
                  visible: { y: 0, opacity: 1 }
                }}
                whileHover={{ y: -5 }}
                className="group"
              >
                <Card className="overflow-hidden bg-white/90 backdrop-blur-sm hover:shadow-xl transition-all">
                  <div className="aspect-[3/4] relative overflow-hidden">
                    <img 
                      src={product.images[0]} 
                      alt={product.name}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                    />
                    
                    {/* Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-b from-black/40 to-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    
                    {/* Action Buttons Overlay */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <motion.div
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        className="w-full px-4"
                      >
                        <Button 
                          variant="secondary"
                          size="lg"
                          className="w-full bg-white/90 backdrop-blur-sm text-black hover:bg-white/100"
                        >
                          <Eye className="w-4 h-4 mr-2" />
                          View Details
                        </Button>
                      </motion.div>

                      <motion.div
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        className="w-full px-4"
                      >
                        <WhatsAppOrderButton
                          items={[{
                            name: product.name,
                            price: discountedPrice,
                            quantity: 1
                          }]}
                          total={discountedPrice}
                          className="w-full !bg-rose-500/90 hover:!bg-rose-500/100 backdrop-blur-sm"
                        >
                          <ShoppingBag className="w-4 h-4 mr-2" />
                          Buy on WhatsApp
                        </WhatsAppOrderButton>
                      </motion.div>
                    </div>

                    {/* Discount Badge */}
                    {product.discountPercent > 0 && (
                      <Badge 
                        className="absolute top-2 right-2 bg-rose-500"
                      >
                        {product.discountPercent}% OFF
                      </Badge>
                    )}

                    {/* Product Info with Blur Backdrop */}
                    <div className="absolute bottom-0 left-0 right-0 p-4">
                      <div className="bg-white/80 backdrop-blur-sm rounded-xl p-3">
                        <Badge variant="outline" className="mb-2">
                          {product.category}
                        </Badge>
                        <h3 className="font-semibold text-lg mb-2 line-clamp-2">
                          {product.name}
                        </h3>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-rose-600 text-lg">
                            ₹{discountedPrice.toLocaleString()}
                          </span>
                          {product.discountPercent > 0 && (
                            <span className="text-sm text-gray-500 line-through">
                              ₹{product.price.toLocaleString()}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              </motion.div>
            )
          })}
        </motion.div>
      </div>
    </section>
  )
}