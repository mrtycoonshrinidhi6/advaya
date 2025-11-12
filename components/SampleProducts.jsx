'use client'

import { motion } from 'framer-motion'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ShoppingBag, Eye } from 'lucide-react'
import WhatsAppOrderButton from './WhatsAppOrderButton'

const sampleProducts = Array(15).fill(0).map((_, i) => {
  const categories = ['T-Shirts', 'Shirts', 'Bottoms', 'Outerwear', 'Festive']
  const names = [
    'Classic Cotton Kurta', 'Denim Jacket', 'Festive Sherwani', 
    'Casual T-Shirt', 'Printed Shirt', 'Silk Kurta Set',
    'Party Wear Suit', 'Casual Shorts', 'Traditional Dhoti',
    'Designer Blazer', 'Formal Shirt', 'Wedding Collection',
    'Summer Cotton Set', 'Linen Shirt', 'Premium Suit'
  ]
  const allSizes = [
    ['S', 'M', 'L', 'XL'],
    ['38', '40', '42', '44'],
    ['28', '30', '32', '34', '36'],
  ]
  const basePrice = Math.floor(Math.random() * (4000 - 999) + 999)
  const discount = Math.random() > 0.3 ? Math.floor(Math.random() * (40 - 10) + 10) : 0
  const fashion_types = ['mens-wear', 'formal-wear', 'traditional-indian', 'designer-clothes', 'premium-fashion']
  const category = categories[Math.floor(Math.random() * categories.length)]
  const sizes = category === 'Bottoms' ? allSizes[2] :
                category === 'T-Shirts' || category === 'Outerwear' ? allSizes[0] :
                allSizes[1]
  
  return {
    id: `sample-${i + 1}`,
    name: names[i],
    category,
    price: basePrice,
    discountPercent: discount,
    images: [`https://source.unsplash.com/featured/800x1000?${fashion_types[Math.floor(Math.random() * fashion_types.length)]},${category.toLowerCase()}`],
    stock: Math.floor(Math.random() * 50) + 10,
    sizes,
    description: `Premium quality ${category.toLowerCase()} for men. Perfect for any occasion. Made with the finest materials for ultimate comfort and style.`
  }
})

export default function SampleProducts() {
  return (
    <section className="py-16 bg-gradient-to-br from-rose-50 to-amber-50">
      <div className="container mx-auto px-4">
        <motion.h2 
          initial={{ y: 50, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          viewport={{ once: true }}
          className="text-5xl font-bold text-center mb-12 bg-gradient-to-r from-rose-500 to-amber-500 bg-clip-text text-transparent"
        >
          Featured Collection
        </motion.h2>

        <motion.div 
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6"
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
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                    />
                    
                    {/* Overlay with Actions */}
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center gap-3">
                      {/* View Details Button */}
                      <motion.div
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        className="w-full px-4"
                      >
                        <Button 
                          variant="default"
                          size="lg"
                          className="w-full bg-white text-black hover:bg-white/90"
                        >
                          <Eye className="w-4 h-4 mr-2" />
                          View Details
                        </Button>
                      </motion.div>

                      {/* Quick Buy Button */}
                      <motion.div
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        className="w-full px-4"
                      >
                        <WhatsAppOrderButton
                          items={[{
                            name: product.name,
                            price: discountedPrice,
                            size: product.sizes[0],
                            quantity: 1
                          }]}
                          total={discountedPrice}
                          className="w-full !bg-rose-500 hover:!bg-rose-600"
                        >
                          <ShoppingBag className="w-4 h-4 mr-2" />
                          Quick Buy
                        </WhatsAppOrderButton>
                      </motion.div>
                    </div>

                    {/* Discount Badge */}
                    {product.discountPercent > 0 && (
                      <Badge 
                        className="absolute top-2 right-2 bg-rose-500"
                        variant="secondary"
                      >
                        {product.discountPercent}% OFF
                      </Badge>
                    )}
                  </div>

                  <div className="p-4">
                    <Badge variant="outline" className="mb-2">
                      {product.category}
                    </Badge>
                    <h3 className="font-semibold mb-2 text-gray-900 line-clamp-2">
                      {product.name}
                    </h3>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-rose-600">
                        ₹{discountedPrice.toLocaleString()}
                      </span>
                      {product.discountPercent > 0 && (
                        <span className="text-sm text-gray-500 line-through">
                          ₹{product.price.toLocaleString()}
                        </span>
                      )}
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