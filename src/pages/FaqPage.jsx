import React from 'react';
import { HelpCircle } from 'lucide-react';

export function FaqPage() {
  const faqs = [
    {
      q: 'Do SkillCoins have real cash value?',
      a: 'No. SkillCoins are virtual campus recognition tokens. They cannot be exchanged for cash or cryptocurrencies. They are used for campus perks, bookstore discounts, and unlocking features.',
    },
    {
      q: 'Who can post tasks on SkillBridge?',
      a: 'Only verified campus organisations, student clubs, research groups, and community partners approved by university administrators can post tasks.',
    },
    {
      q: 'How does the Impact Passport work?',
      a: 'When you submit your deliverables and the requester approves them, the task is permanently cryptographically stamped onto your Impact Passport, which you can share with employers or graduate admissions.',
    },
    {
      q: 'What is a Green Task?',
      a: 'Green Tasks are micro-work focused specifically on campus sustainability, compost tracking, energy conservation, or biodiversity data logging.',
    },
  ];

  return (
    <div className="mx-auto max-w-3xl space-y-8 py-12 px-4 sm:px-6">
      <div className="text-center">
        <h1 className="font-display text-3xl font-extrabold text-ink sm:text-4xl">
          Frequently Asked Questions
        </h1>
        <p className="mt-2 text-sm text-surface-muted">
          Common questions about tasks, SkillCoins, and your Impact Passport.
        </p>
      </div>

      <div className="space-y-4">
        {faqs.map((faq, index) => (
          <div key={index} className="rounded-card border border-teal/15 bg-white p-6 shadow-soft">
            <h2 className="font-display text-base font-bold text-ink flex items-start gap-2.5">
              <HelpCircle className="h-5 w-5 text-teal shrink-0 mt-0.5" />
              <span>{faq.q}</span>
            </h2>
            <p className="mt-2 text-sm text-surface-muted leading-relaxed pl-7">{faq.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default FaqPage;

