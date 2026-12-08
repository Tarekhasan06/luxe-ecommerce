import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { FiSend, FiMessageCircle } from 'react-icons/fi';
import { inquiryApi } from '../api/orderApi';
import { useAuth } from '../hooks/useAuth';

import { facebookPage, messenger } from '../utils/shop';

const Contact = () => {
  const { user } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '', subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await inquiryApi.create(form);
      toast.success("Message sent to Habijabi.");
      setSubmitted(true);
      setForm({ name: user?.name || '', email: user?.email || '', subject: '', message: '' });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container-page py-14">
      <Helmet>
        <title>Contact Us — Habijabi</title>
      </Helmet>

      <div className="text-center mb-14">
        <span className="text-xs font-semibold tracking-[0.2em] uppercase text-gold-400">
          We're here to help
        </span>
        <h1 className="text-3xl sm:text-4xl font-display font-semibold text-ink-50 mt-2">
          Contact Our Support Team
        </h1>
        <p className="text-ink-400 mt-3 max-w-xl mx-auto">
          Have a question about an order, product, or your account? Send us a message and we'll respond as soon as possible.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-10">
        <div className="lg:col-span-1 flex flex-col gap-5">
          <section className="card p-6">
            <FiMessageCircle size={24} className="text-gold-400 mb-4" />
            <h2 className="font-semibold text-xl">Habijabi on Facebook</h2>
            <p className="text-ink-400 mt-2 mb-5">Dhaka, Bangladesh</p>
            <a href={messenger} className="btn-primary">Message the shop</a>
            <a href={facebookPage} className="block mt-4 underline">@ShopHabijabi</a>
          </section>
        </div>

        <div className="lg:col-span-2">
          <div className="card p-6 sm:p-8">
            {submitted ? (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center py-12"
              >
                <div className="w-16 h-16 rounded-full bg-accent-500/15 text-accent-400 flex items-center justify-center mx-auto mb-4">
                  <FiSend size={26} />
                </div>
                <h3 className="font-display font-semibold text-xl text-ink-50">Message sent!</h3>
                <p className="text-ink-400 mt-2">
                  Your inquiry has reached Habijabi.
                </p>
                <button onClick={() => setSubmitted(false)} className="btn-ghost mt-6">
                  Send another message
                </button>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label className="label">Your name</label>
                    <input
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="input"
                      placeholder="Jane Doe"
                    />
                  </div>
                  <div>
                    <label className="label">Email address</label>
                    <input
                      required
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="input"
                      placeholder="you@example.com"
                    />
                  </div>
                </div>
                <div>
                  <label className="label">Subject</label>
                  <input
                    required
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    className="input"
                    placeholder="Order inquiry, product question, etc."
                  />
                </div>
                <div>
                  <label className="label">Message</label>
                  <textarea
                    required
                    rows={6}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="input resize-none"
                    placeholder="Tell us how we can help…"
                  />
                </div>
                <button type="submit" disabled={submitting} className="btn-primary self-start">
                  {submitting ? 'Sending…' : 'Send Message'} <FiSend size={15} />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

    </div>
  );
};

export default Contact;
