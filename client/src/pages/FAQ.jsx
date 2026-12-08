import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence } from 'framer-motion';
import { FiChevronDown } from 'react-icons/fi';
import { Link } from 'react-router-dom';

const FAQ_GROUPS = [
  { category: 'Shopping with Habijabi', items: [
    { q: 'How do I get a price?', a: 'Open the product and choose “Ask Habijabi for a price”. Send the product name to get the current price and check availability.' },
    { q: 'Which devices work with the BOYA Mini-16?', a: 'The version listed here includes a Lightning receiver for compatible iOS devices. Check your device’s port before ordering.' },
    { q: 'How do I check delivery or warranty details?', a: 'Send Habijabi the product name and your delivery area through the contact page. The Mini-16 listing specifies a seven-day warranty.' },
  ] },
];

const AccordionItem = ({ item, isOpen, onToggle }) => (
  <div className="border-b border-ink-700/60 last:border-0">
    <button
      onClick={onToggle}
      className="w-full flex items-center justify-between gap-4 py-5 text-left"
    >
      <span className="font-medium text-ink-100">{item.q}</span>
      <FiChevronDown
        className={`shrink-0 text-gold-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
      />
    </button>
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="overflow-hidden"
        >
          <p className="text-ink-400 text-sm leading-relaxed pb-5 pr-8">{item.a}</p>
        </motion.div>
      )}
    </AnimatePresence>
  </div>
);

const FAQ = () => {
  const [openKey, setOpenKey] = useState('0-0');

  return (
    <div className="container-page py-14 max-w-3xl">
      <Helmet>
        <title>FAQs — Habijabi</title>
      </Helmet>

      <div className="text-center mb-14">
        <span className="text-xs font-semibold tracking-[0.2em] uppercase text-gold-400">Help Center</span>
        <h1 className="text-3xl sm:text-4xl font-display font-semibold text-ink-50 mt-2">
          Frequently Asked Questions
        </h1>
        <p className="text-ink-400 mt-3">
          Can't find what you're looking for?{' '}
          <Link to="/contact" className="text-gold-300 hover:underline">
            Contact our support team
          </Link>
          .
        </p>
      </div>

      <div className="flex flex-col gap-10">
        {FAQ_GROUPS.map((group, gi) => (
          <div key={group.category}>
            <h2 className="text-lg font-display font-semibold text-gold-300 mb-2">{group.category}</h2>
            <div className="card px-6">
              {group.items.map((item, ii) => {
                const key = `${gi}-${ii}`;
                return (
                  <AccordionItem
                    key={key}
                    item={item}
                    isOpen={openKey === key}
                    onToggle={() => setOpenKey(openKey === key ? null : key)}
                  />
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FAQ;
