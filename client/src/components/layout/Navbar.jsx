import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiSearch,
  FiHeart,
  FiShoppingBag,
  FiUser,
  FiMenu,
  FiX,
  FiLogOut,
  FiGrid,
  FiPackage,
} from 'react-icons/fi';
import { useSelector, useDispatch } from 'react-redux';
import { useAuth } from '../../hooks/useAuth';
import { selectCartCount } from '../../store/slices/cartSlice';
import { logoutThunk } from '../../store/slices/authSlice';
import { resetCart } from '../../store/slices/cartSlice';
import { resetWishlist } from '../../store/slices/wishlistSlice';
import { categoryApi } from '../../api/productApi';
import toast from 'react-hot-toast';

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const navLinks = [
    { label: 'Shop', to: '/shop' },
    ...categories.map((category) => ({ label: category.name, to: `/shop?category=${category.slug}` })),
  ];
  const menuRef = useRef(null);

  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { user, isAuthenticated, isAdmin } = useAuth();
  const cartCount = useSelector(selectCartCount);
  const wishlistCount = useSelector((s) => s.wishlist.items.length);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    categoryApi
      .getAll()
      .then((d) => setCategories(d.categories || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setSearchOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setUserMenuOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchTerm.trim())}`);
      setSearchOpen(false);
      setSearchTerm('');
    }
  };

  const handleLogout = async () => {
    await dispatch(logoutThunk());
    dispatch(resetCart());
    dispatch(resetWishlist());
    toast.success('Logged out successfully');
    navigate('/');
  };

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled ? 'bg-ink-950/90 backdrop-blur-lg shadow-lg border-b border-ink-700/60' : 'bg-transparent'
      }`}
    >
      <div className="container-page">
        <div className="flex items-center justify-between h-16 sm:h-20">
          <button
            className="lg:hidden text-ink-100 p-2 -ml-2"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
          >
            <FiMenu size={22} />
          </button>

          <Link to="/" className="flex items-center gap-2 shrink-0">
            <img src="/habijabi/icon.png" alt="" width="36" height="36" className="rounded-lg" />
            <span className="text-2xl font-display font-bold tracking-tight text-ink-50">
              Habijabi
            </span>
          </Link>

          <nav className="hidden lg:flex items-center gap-8 mx-auto">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                to={link.to}
                className="text-sm font-medium text-ink-200 hover:text-gold-300 transition-colors relative group"
              >
                {link.label}
                <span className="absolute -bottom-1.5 left-0 w-0 h-0.5 bg-gold-gradient group-hover:w-full transition-all duration-300" />
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1 sm:gap-2">
            <button
              onClick={() => setSearchOpen((s) => !s)}
              className="p-2.5 rounded-full hover:bg-ink-800 text-ink-200 hover:text-gold-300 transition-colors"
              aria-label="Search"
            >
              <FiSearch size={19} />
            </button>

            <Link
              to="/wishlist"
              className="relative p-2.5 rounded-full hover:bg-ink-800 text-ink-200 hover:text-gold-300 transition-colors hidden sm:inline-flex"
              aria-label="Wishlist"
            >
              <FiHeart size={19} />
              {wishlistCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-gold-gradient text-[9px] font-bold text-ink-950 flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <Link
              to="/cart"
              className="relative p-2.5 rounded-full hover:bg-ink-800 text-ink-200 hover:text-gold-300 transition-colors"
              aria-label="Cart"
            >
              <FiShoppingBag size={19} />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-gold-gradient text-[9px] font-bold text-ink-950 flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>

            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setUserMenuOpen((s) => !s)}
                className="p-2.5 rounded-full hover:bg-ink-800 text-ink-200 hover:text-gold-300 transition-colors flex items-center gap-1.5"
                aria-label="Account"
              >
                <FiUser size={19} />
              </button>
              <AnimatePresence>
                {userMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.97 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-full mt-2 w-56 card p-2 z-50"
                  >
                    {isAuthenticated ? (
                      <>
                        <div className="px-3 py-2 border-b border-ink-700 mb-1">
                          <p className="text-sm font-medium text-ink-50 truncate">{user.name}</p>
                          <p className="text-xs text-ink-400 truncate">{user.email}</p>
                        </div>
                        <Link
                          to="/profile"
                          className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-ink-200 hover:bg-ink-800 hover:text-gold-300"
                        >
                          <FiUser size={15} /> My Profile
                        </Link>
                        <Link
                          to="/orders"
                          className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-ink-200 hover:bg-ink-800 hover:text-gold-300"
                        >
                          <FiPackage size={15} /> My Orders
                        </Link>
                        {isAdmin && (
                          <Link
                            to="/admin"
                            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-ink-200 hover:bg-ink-800 hover:text-gold-300"
                          >
                            <FiGrid size={15} /> Admin Dashboard
                          </Link>
                        )}
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-red-400 hover:bg-red-500/10 mt-1"
                        >
                          <FiLogOut size={15} /> Logout
                        </button>
                      </>
                    ) : (
                      <div className="flex flex-col gap-2 p-1">
                        <Link to="/login" className="btn-primary btn-sm w-full">
                          Log In
                        </Link>
                        <Link to="/register" className="btn-ghost btn-sm w-full">
                          Create Account
                        </Link>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <form onSubmit={handleSearch} className="pb-4">
                <div className="relative">
                  <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-400" />
                  <input
                    autoFocus
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search for products, brands and categories…"
                    className="input pl-11"
                  />
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-50 lg:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.3 }}
              className="fixed left-0 top-0 bottom-0 w-[80%] max-w-xs bg-ink-900 z-50 lg:hidden flex flex-col p-6 overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-8">
                <span className="text-xl font-display font-bold bg-gold-gradient bg-clip-text text-transparent">
                  Habijabi
                </span>
                <button onClick={() => setMobileOpen(false)} className="p-2 text-ink-300">
                  <FiX size={22} />
                </button>
              </div>
              <nav className="flex flex-col gap-1">
                {navLinks.map((link) => (
                  <Link
                    key={link.label}
                    to={link.to}
                    className="px-3 py-3 rounded-xl text-ink-100 hover:bg-ink-800 font-medium"
                  >
                    {link.label}
                  </Link>
                ))}
                <Link
                  to="/wishlist"
                  className="px-3 py-3 rounded-xl text-ink-100 hover:bg-ink-800 font-medium mt-2 flex items-center gap-2"
                >
                  <FiHeart size={16} /> Wishlist
                </Link>
                <Link
                  to="/contact"
                  className="px-3 py-3 rounded-xl text-ink-100 hover:bg-ink-800 font-medium"
                >
                  Support
                </Link>
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
