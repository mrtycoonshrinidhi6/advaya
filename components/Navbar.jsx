'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ShoppingCart, Menu, X, Instagram, MapPin } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { motion, AnimatePresence } from 'framer-motion'

export default function Navbar({ cart = [], currentPage, setCurrentPage }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <motion.nav 
      className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-50 shadow-sm"
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ type: 'spring', stiffness: 100 }}
    >
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <motion.div
            className="cursor-pointer"
            onClick={() => setCurrentPage('home')}
            whileHover={{ scale: 1.05 }}
          >
            <h1 className="text-3xl font-bold bg-gradient-to-r from-rose-400 via-pink-500 to-amber-400 bg-clip-text text-transparent">
              Advaya Fashion
            </h1>
            <p className="text-xs text-gray-600">Men’s Style Hub Trendy • Classy • Confident</p>
          </motion.div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-6">
            <button 
              onClick={() => setCurrentPage('home')} 
              className="hover:text-rose-500 transition-colors font-medium"
            >
              Home
            </button>
            <button 
              onClick={() => setCurrentPage('shop')} 
              className="hover:text-rose-500 transition-colors font-medium"
            >
              Shop All
            </button>
            <button 
              onClick={() => setCurrentPage('boys')} 
              className="hover:text-rose-500 transition-colors font-medium"
            >
              Boys
            </button>
            <button 
              onClick={() => setCurrentPage('kids')} 
              className="hover:text-rose-500 transition-colors font-medium"
            >
              Kids
            </button>
            <a 
              href="https://www.instagram.com/advaya__fashion/" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="hover:text-rose-500 transition-colors"
            >
              <Instagram className="w-5 h-5" />
            </a>
            <button 
              onClick={() => setCurrentPage('cart')} 
              className="relative hover:text-rose-500 transition-colors"
            >
              <ShoppingCart className="w-6 h-6" />
              {cart.length > 0 && (
                <Badge className="absolute -top-2 -right-2 bg-rose-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold">
                  {cart.length}
                </Badge>
              )}
            </button>
            <Button 
              onClick={() => setCurrentPage('admin')} 
              variant="outline"
              size="sm"
              className="border-rose-300 text-rose-600 hover:bg-rose-50"
            >
              Admin
            </Button>
          </div>

          {/* Mobile Menu Button */}
          <button className="md:hidden" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              className="md:hidden mt-4 pb-4 space-y-3"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              <button 
                onClick={() => { setCurrentPage('home'); setIsMenuOpen(false); }} 
                className="block w-full text-left hover:text-rose-500 transition-colors font-medium"
              >
                Home
              </button>
              <button 
                onClick={() => { setCurrentPage('shop'); setIsMenuOpen(false); }} 
                className="block w-full text-left hover:text-rose-500 transition-colors font-medium"
              >
                Shop All
              </button>
              <button 
                onClick={() => { setCurrentPage('boys'); setIsMenuOpen(false); }} 
                className="block w-full text-left hover:text-rose-500 transition-colors font-medium"
              >
                Boys
              </button>
              <button 
                onClick={() => { setCurrentPage('kids'); setIsMenuOpen(false); }} 
                className="block w-full text-left hover:text-rose-500 transition-colors font-medium"
              >
                Kids
              </button>
              <button 
                onClick={() => { setCurrentPage('cart'); setIsMenuOpen(false); }} 
                className="block w-full text-left hover:text-rose-500 transition-colors font-medium"
              >
                Cart ({cart.length})
              </button>
              <button 
                onClick={() => { setCurrentPage('admin'); setIsMenuOpen(false); }} 
                className="block w-full text-left hover:text-rose-500 transition-colors font-medium"
              >
                Admin Panel
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.nav>
  );
}
