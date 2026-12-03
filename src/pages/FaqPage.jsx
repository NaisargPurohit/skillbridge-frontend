import React, { useState, useRef } from 'react';
import faqData from '../content/faq.json';
import { Card } from '../components/ui/Card.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Input } from '../components/ui/Input.jsx';
import { ChevronDown, Search, HelpCircle } from 'lucide-react';

/**
 * Accessible Accordion Item conforming to WAI-ARIA Accordion Pattern.
 */
function AccordionItem({ item, isOpen, onToggle, index, onKeyDown }) {
  const headingId = `faq-heading-${item.id}`;
  const panelId = `faq-panel-${item.id}`;

  return (
    <div className="border-b border-surface-border last:border-b-0">
      <h3>
        <button
          type="button"
          id={headingId}
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={onToggle}
          onKeyDown={(e) => onKeyDown(e, index)}
          className="flex w-full items-center justify-between py-4 px-5 text-left font-display text-base font-bold text-surface-heading transition-colors hover:text-teal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2"
        >
          <span className="pr-4">{item.question}</span>
          <ChevronDown
            className={`h-5 w-5 shrink-0 text-brand-text transition-transform duration-200 ${
              isOpen ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </button>
      </h3>
      <div
        id={panelId}
        role="region"
        aria-labelledby={headingId}
        hidden={!isOpen}
        className={`${isOpen ? 'block' : 'hidden'} px-5 pb-5 pt-1 text-sm text-surface-muted leading-relaxed`}
      >
        <p>{item.answer}</p>
      </div>
    </div>
  );
}

export function FaqPage() {
  const [openItems, setOpenItems] = useState(() => {
    // Open the first item of the first category by default
    return { [faqData.categories[0]?.items[0]?.id]: true };
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const buttonRefs = useRef([]);

  const toggleItem = (id) => {
    setOpenItems((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleKeyDown = (e, currentIndex, totalItems) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const nextIndex = (currentIndex + 1) % totalItems;
      buttonRefs.current[nextIndex]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const prevIndex = (currentIndex - 1 + totalItems) % totalItems;
      buttonRefs.current[prevIndex]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      buttonRefs.current[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      buttonRefs.current[totalItems - 1]?.focus();
    }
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

  // Flatten items for linear arrow keyboard navigation
  const allFilteredItems = filteredCategories.flatMap((cat) => cat.items);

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
          variant="light"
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
                : 'bg-surface-card text-surface-heading border border-surface-border hover:border-teal/30'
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
                  : 'bg-surface-card text-surface-heading border border-surface-border hover:border-teal/30'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </section>

      {/* Accordion Categories */}
      <section className="space-y-8" aria-label="FAQ List">
        {filteredCategories.length === 0 ? (
          <Card className="p-8 text-center border-surface-border bg-surface-card">
            <HelpCircle className="mx-auto h-8 w-8 text-surface-muted" aria-hidden="true" />
            <h2 className="mt-3 font-display text-lg font-bold text-surface-heading">No matching questions found</h2>
            <p className="mt-1 text-sm text-surface-muted">
              Try adjusting your search terms or view all categories.
            </p>
          </Card>
        ) : (
          filteredCategories.map((cat) => {
            return (
              <div key={cat.id} className="space-y-3">
                <div className="flex items-center gap-2">
                  <h2 className="font-display text-xl font-bold text-surface-heading">{cat.name}</h2>
                  <Badge variant="neutral" size="sm">
                    {cat.items.length}
                  </Badge>
                </div>

                <div className="overflow-hidden rounded-card border border-surface-border bg-surface-card shadow-soft">
                  {cat.items.map((item) => {
                    const globalIndex = allFilteredItems.findIndex((i) => i.id === item.id);
                    const isOpen = Boolean(openItems[item.id]);

                    return (
                      <div
                        key={item.id}
                        ref={(el) => {
                          if (el) {
                            const btn = el.querySelector('button');
                            if (btn && globalIndex >= 0) {
                              buttonRefs.current[globalIndex] = btn;
                            }
                          }
                        }}
                      >
                        <AccordionItem
                          item={item}
                          isOpen={isOpen}
                          onToggle={() => toggleItem(item.id)}
                          index={globalIndex}
                          onKeyDown={(e, idx) =>
                            handleKeyDown(e, idx, allFilteredItems.length)
                          }
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
      </section>

      {/* Still have questions card */}
      <section className="rounded-card border border-surface-border bg-surface-mutedBg p-6 text-center space-y-2">
        <h2 className="font-display text-lg font-bold text-surface-heading">Have a question not answered here?</h2>
        <p className="text-sm text-surface-muted max-w-lg mx-auto">
          Reach out to our campus community team or your department liaison for assistance.
        </p>
        <div className="pt-2">
          <a
            href="/contact"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-text hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
          >
            Contact Campus Support &rarr;
          </a>
        </div>
      </section>
    </div>
  );
}

export default FaqPage;
