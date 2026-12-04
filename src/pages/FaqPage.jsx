import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import faqData from '../content/faq.json';
import { Card } from '../components/ui/Card.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Input } from '../components/ui/Input.jsx';
import { FaqAccordion } from '../components/ui/FaqAccordion.jsx';
import { Search, HelpCircle } from 'lucide-react';

export function FaqPage() {
  const [openId, setOpenId] = useState(() => faqData.categories[0]?.items[0]?.id ?? null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const listContainerRef = useRef(null);

  const toggleItem = (id) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  // Filter categories and items based on search and selected category
  const filteredCategories = faqData.categories
    .filter((cat) => selectedCategory === 'all' || cat.id === selectedCategory)
    .map((cat) => {
      const filteredItems = cat.items.filter((item) => {
        const query = searchQuery.trim().toLowerCase();
        if (!query) return true;
        return (
          item.question.toLowerCase().includes(query) ||
          item.answer.toLowerCase().includes(query)
        );
      });
      return { ...cat, items: filteredItems };
    })
    .filter((cat) => cat.items.length > 0);

  const allFilteredItems = filteredCategories.flatMap((cat) => cat.items);

  const handleNavigate = (currentId, direction) => {
    const buttons = listContainerRef.current?.querySelectorAll('button[data-faq-id]');
    if (!buttons || buttons.length === 0) return;

    const arr = Array.from(buttons);
    const currentIndex = arr.findIndex((b) => b.getAttribute('data-faq-id') === String(currentId));
    if (direction === 'home') {
      arr[0]?.focus();
    } else if (direction === 'end') {
      arr[arr.length - 1]?.focus();
    } else if (typeof direction === 'number' && currentIndex >= 0) {
      const next = (currentIndex + direction + arr.length) % arr.length;
      arr[next]?.focus();
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-12 py-12 px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <section className="text-center space-y-4">
        <Badge variant="teal" size="sm" className="font-semibold uppercase tracking-wider">
          Knowledge Base
        </Badge>
        <h1 className="font-display text-3xl font-extrabold text-surface-heading sm:text-4xl lg:text-5xl">
          Frequently Asked Questions
        </h1>
        <p className="font-body mx-auto max-w-2xl text-base text-surface-muted leading-relaxed">
          Everything you need to know about SkillCoins, task scopes, two-way reviews, and verifiable credentials.
        </p>
      </section>

      {/* Search & Category Filter Controls */}
      <section className="space-y-4">
        <Input
          type="search"
          label="Search FAQ"
          placeholder="Filter by keyword (e.g. SkillCoins, blind reviews, uploads)..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          leftIcon={<Search className="h-4 w-4 text-surface-muted" />}
        />

        <div
          role="tablist"
          aria-label="FAQ Categories"
          className="flex flex-wrap gap-2 pt-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'all'}
            onClick={() => setSelectedCategory('all')}
            className={`rounded-chip px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal ${
              selectedCategory === 'all'
                ? 'bg-teal text-white shadow-soft'
                : 'bg-surface-card text-surface-text border border-surface-border hover:border-teal/40'
            }`}
          >
            All Questions
          </button>
          {faqData.categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={selectedCategory === cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`rounded-chip px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal ${
                selectedCategory === cat.id
                  ? 'bg-teal text-white shadow-soft'
                  : 'bg-surface-card text-surface-text border border-surface-border hover:border-teal/40'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </section>

      {/* Accordion Categories */}
      <section ref={listContainerRef} className="space-y-10" aria-label="FAQ List">
        {allFilteredItems.length === 0 ? (
          <Card className="p-8 text-center border-surface-border bg-surface-card">
            <HelpCircle className="mx-auto h-8 w-8 text-surface-muted" aria-hidden="true" />
            <h2 className="mt-3 font-display text-lg font-bold text-surface-heading">
              No matching questions found
            </h2>
            <p className="mt-1 text-sm text-surface-muted">
              Try adjusting your search terms or view all categories.
            </p>
          </Card>
        ) : (
          filteredCategories.map((cat) => (
            <div key={cat.id} className="space-y-4">
              <div className="flex items-center justify-center gap-2">
                <h2 className="font-display text-xl font-bold text-surface-heading text-center">
                  {cat.name}
                </h2>
                <Badge variant="neutral" size="sm">
                  {cat.items.length}
                </Badge>
              </div>

              <FaqAccordion
                items={cat.items}
                openId={openId}
                onToggle={toggleItem}
                onNavigate={handleNavigate}
              />
            </div>
          ))
        )}
      </section>

      {/* Still have questions card */}
      <section className="rounded-card border border-surface-border bg-surface-card p-6 text-center space-y-2 shadow-soft">
        <h2 className="font-display text-lg font-bold text-surface-heading">
          Have a question not answered here?
        </h2>
        <p className="text-sm text-surface-muted max-w-lg mx-auto">
          Reach out to our campus community team or your department liaison for assistance.
        </p>
        <div className="pt-2">
          <Link
            to="/contact"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-text hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
          >
            Contact Campus Support &rarr;
          </Link>
        </div>
      </section>
    </div>
  );
}

export default FaqPage;
