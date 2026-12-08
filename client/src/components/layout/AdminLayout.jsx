import { useState } from 'react';
import { NavLink, Outlet, Link } from 'react-router-dom';
import {
  FiGrid,
  FiBox,
  FiTag,
  FiUsers,
  FiShoppingBag,
  FiStar,
  FiPercent,
  FiMenu,
  FiX,
  FiArrowLeft,
} from 'react-icons/fi';

const LINKS = [
  { to: '/admin', label: 'Dashboard', icon: FiGrid, end: true },
  { to: '/admin/products', label: 'Products', icon: FiBox },
  { to: '/admin/categories', label: 'Categories', icon: FiTag },
  { to: '/admin/orders', label: 'Orders', icon: FiShoppingBag },
  { to: '/admin/users', label: 'Users', icon: FiUsers },
  { to: '/admin/reviews', label: 'Reviews', icon: FiStar },
  { to: '/admin/coupons', label: 'Coupons', icon: FiPercent },
];

const AdminLayout = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const SidebarContent = () => (
    <>
      <div className="flex items-center justify-between mb-8">
        <Link to="/" className="text-xl font-display font-bold bg-gold-gradient bg-clip-text text-transparent">
          Habijabi Admin
        </Link>
        <button onClick={() => setMobileOpen(false)} className="lg:hidden text-ink-300">
          <FiX size={20} />
        </button>
      </div>
      <nav className="flex flex-col gap-1">
        {LINKS.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-gold-gradient text-ink-950'
                  : 'text-ink-300 hover:bg-ink-800 hover:text-gold-300'
              }`
            }
          >
            <link.icon size={17} />
            {link.label}
          </NavLink>
        ))}
      </nav>
      <Link
        to="/"
        className="flex items-center gap-2 px-4 py-3 mt-6 rounded-xl text-sm text-ink-400 hover:text-ink-100 hover:bg-ink-800 transition-colors"
      >
        <FiArrowLeft size={15} /> Back to store
      </Link>
    </>
  );

  return (
    <div className="min-h-screen flex bg-ink-950">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-64 shrink-0 border-r border-ink-700/60 p-5 sticky top-0 h-screen overflow-y-auto">
        <SidebarContent />
      </aside>

      {/* Mobile sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setMobileOpen(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-72 bg-ink-900 p-5 overflow-y-auto">
            <SidebarContent />
          </aside>
        </div>
      )}

      <div className="flex-1 min-w-0">
        <header className="lg:hidden sticky top-0 z-30 bg-ink-950/90 backdrop-blur-lg border-b border-ink-700/60 flex items-center justify-between px-4 h-16">
          <button onClick={() => setMobileOpen(true)} className="text-ink-200 p-2">
            <FiMenu size={20} />
          </button>
          <span className="font-display font-bold bg-gold-gradient bg-clip-text text-transparent">
            Habijabi Admin
          </span>
          <div className="w-8" />
        </header>
        <main className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
