import {
  BookOpen,
  Handshake,
  Package,
  Printer,
  Shirt,
  Smartphone,
  Utensils,
} from 'lucide-react'

// The names must match the categories in backend/config/options.js,
// because they are sent to the API as the category filter.
export const CATEGORIES = [
  { name: 'Food', icon: Utensils },
  { name: 'Clothing', icon: Shirt },
  { name: 'Books', icon: BookOpen },
  { name: 'Electronics', icon: Smartphone },
  { name: 'Printing', icon: Printer },
  { name: 'Services', icon: Handshake },
  { name: 'Other', icon: Package },
]
