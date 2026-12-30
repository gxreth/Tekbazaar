import {
  Utensils,
  Shirt,
  BookOpen,
  Smartphone,
  Printer,
  Scissors,
  WashingMachine,
  GraduationCap,
  Package,
} from 'lucide-react'

// Matches the icon names stored in CATEGORIES (src/data/campus.js).
const CATEGORY_ICONS = {
  Utensils,
  Shirt,
  BookOpen,
  Smartphone,
  Printer,
  Scissors,
  WashingMachine,
  GraduationCap,
}

// Returns the icon for a name, or a plain package icon if the name is unknown.
export function getCategoryIcon(name) {
  return CATEGORY_ICONS[name] ?? Package
}