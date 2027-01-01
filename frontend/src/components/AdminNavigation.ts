export const adminNavigation = [
  { label: 'Dashboard', to: '/admin/dashboard' },
  { label: 'Products', to: '/admin/products' },
  { label: 'Categories', to: '/admin/categories' },
  { label: 'Purchase Requests', to: '/admin/order-requests' },
  { label: 'Customers', to: '/admin/customers' },
  { label: 'Settings', to: '/admin/settings' },
  { label: 'Logout', action: 'logout' },
] as const