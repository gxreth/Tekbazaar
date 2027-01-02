import {
  CirclePlus,
  Heart,
  LayoutDashboard,
  LayoutGrid,
  ShieldCheck,
  ShoppingCart,
} from 'lucide-react'

// Main links for the header and the phone tab bar.
// Pass null when nobody is logged in.
export function getMainLinks(user) {
  const links = [{ to: '/browse', label: 'Browse', icon: LayoutGrid }]

  if (user?.role === 'buyer') {
    links.push(
      { to: '/saved', label: 'Saved', icon: Heart },
      { to: '/cart', label: 'Cart', icon: ShoppingCart }
    )
  }

  if (user?.role === 'seller' && user.status === 'active') {
    links.push({ to: '/seller', label: 'Dashboard', icon: LayoutDashboard })
  }

  if (user?.role === 'admin') {
    links.push({ to: '/admin', label: 'Admin', icon: ShieldCheck })
  }

  return links
}

// Where "sell" buttons go. Returns null for people who cannot sell:
// buyers, admins, and sellers who are still waiting for approval.
export function getSellLink(user) {
  if (!user) {
    return { to: '/signup?role=seller', label: 'Sell on TekBazaar', icon: CirclePlus }
  }

  if (user.role === 'seller' && user.status === 'active') {
    return { to: '/seller/listings/new', label: 'Add a listing', icon: CirclePlus }
  }

  return null
}
