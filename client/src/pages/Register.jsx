import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { FiUser, FiMail, FiLock, FiPhone, FiEye, FiEyeOff } from 'react-icons/fi';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { register, clearAuthError } from '../store/slices/authSlice';

const Register = () => {
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { status, error } = useSelector((s) => s.auth);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    dispatch(clearAuthError());

    if (form.password.length < 8) {
      setLocalError('Password must be at least 8 characters long');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setLocalError('Passwords do not match');
      return;
    }

    const result = await dispatch(
      register({ name: form.name, email: form.email, phone: form.phone, password: form.password })
    );
    if (register.fulfilled.match(result)) {
      toast.success(`Welcome to Habijabi, ${result.payload.user.name.split(' ')[0]}!`);
      navigate('/');
    } else {
      toast.error(result.payload || 'Registration failed');
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center container-page py-16">
      <Helmet>
        <title>Create Account — Habijabi</title>
      </Helmet>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md card p-8 sm:p-10"
      >
        <div className="text-center mb-8">
          <Link to="/" className="text-2xl font-display font-bold bg-gold-gradient bg-clip-text text-transparent">
            Habijabi
          </Link>
          <h1 className="text-2xl font-display font-semibold text-ink-50 mt-4">Create your account</h1>
          <p className="text-ink-400 text-sm mt-1">Save your favourites and keep track of your orders.</p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="label">Full name</label>
            <div className="relative">
              <FiUser className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-400" />
              <input
                name="name"
                required
                value={form.name}
                onChange={handleChange}
                placeholder="Jane Doe"
                className="input pl-11"
              />
            </div>
          </div>
          <div>
            <label className="label">Email address</label>
            <div className="relative">
              <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-400" />
              <input
                type="email"
                name="email"
                required
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className="input pl-11"
              />
            </div>
          </div>
          <div>
            <label className="label">Phone number (optional)</label>
            <div className="relative">
              <FiPhone className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-400" />
              <input
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="+880 1XXXXXXXXX"
                className="input pl-11"
              />
            </div>
          </div>
          <div>
            <label className="label">Password</label>
            <div className="relative">
              <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                required
                value={form.password}
                onChange={handleChange}
                placeholder="At least 8 characters"
                className="input pl-11 pr-11"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-200"
              >
                {showPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
              </button>
            </div>
          </div>
          <div>
            <label className="label">Confirm password</label>
            <div className="relative">
              <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                name="confirmPassword"
                required
                value={form.confirmPassword}
                onChange={handleChange}
                placeholder="Re-enter your password"
                className="input pl-11"
              />
            </div>
          </div>

          {(localError || error) && (
            <div className="text-sm text-red-400 bg-red-500/10 border border-red-500/25 rounded-xl px-4 py-3">
              {localError || error}
            </div>
          )}

          <button type="submit" disabled={status === 'loading'} className="btn-primary w-full mt-2">
            {status === 'loading' ? 'Creating account…' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-sm text-ink-400 mt-7">
          Already have an account?{' '}
          <Link to="/login" className="text-gold-300 font-medium hover:underline">
            Log in
          </Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Register;
