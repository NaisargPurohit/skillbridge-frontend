import React, { useState } from 'react';
import { siteConfig } from '../config/site.js';
import { Badge } from '../components/ui/Badge.jsx';
import { Card } from '../components/ui/Card.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Select } from '../components/ui/Select.jsx';
import { Textarea } from '../components/ui/Textarea.jsx';
import { Button } from '../components/ui/Button.jsx';
import { MapPin, Mail, Send, CheckCircle2 } from 'lucide-react';

export function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    topic: 'general',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState({});

  const topics = [
    { label: 'General Inquiry', value: 'general' },
    { label: 'Student Support & Tasks', value: 'student-support' },
    { label: 'Campus Organisation Partnership', value: 'partnership' },
    { label: 'Accessibility Feedback', value: 'accessibility' },
    { label: 'Privacy & Data Request', value: 'privacy' },
  ];

  const validate = () => {
    const nextErrors = {};
    if (!formData.name.trim()) {
      nextErrors.name = 'Please enter your name.';
    }
    if (!formData.email.trim()) {
      nextErrors.email = 'Please enter your campus or personal email.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!formData.message.trim()) {
      nextErrors.message = 'Please provide details about your inquiry.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitted(true);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-12 py-12 px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <section className="space-y-3 text-center sm:text-left">
        <Badge variant="teal" size="sm" className="font-semibold uppercase tracking-wider">
          Contact Us
        </Badge>
        <h1 className="font-display text-3xl font-extrabold text-surface-heading sm:text-4xl">
          Get in Touch with SkillBridge
        </h1>
        <p className="font-body text-base text-surface-muted leading-relaxed max-w-2xl">
          Have a question about micro-tasks, campus partnerships, accessibility, or your account?
          Our team is here to help.
        </p>
      </section>

      <div className="grid gap-8 lg:grid-cols-5">
        {/* Office & Direct Contact Info (2 cols) */}
        <section aria-labelledby="office-info-heading" className="space-y-6 lg:col-span-2">
          <Card className="border-surface-border bg-surface-card p-6 shadow-soft space-y-6">
            <h2 id="office-info-heading" className="font-display text-lg font-bold text-surface-heading">
              Campus Office
            </h2>

            {/* Address with configured details */}
            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-brand-text shrink-0 mt-0.5" aria-hidden="true" />
              <div className="text-xs leading-relaxed text-surface-muted space-y-1">
                <p className="font-semibold text-surface-heading">{siteConfig.contact.address.desk}</p>
                <p>{siteConfig.contact.address.institution}</p>
                <p>{siteConfig.contact.address.street}</p>
                <p>{siteConfig.contact.address.city}</p>
                {siteConfig.contact.address.roomNote ? (
                  <p className="mt-1 text-[11px] font-semibold text-[#92400E] dark:text-[#FCD34D] bg-amber/10 p-1.5 rounded-sm border border-amber/30">
                    {siteConfig.contact.address.roomNote}
                  </p>
                ) : null}
              </div>
            </div>

            <hr className="border-surface-border" />

            {/* Direct Inboxes */}
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 text-brand-text shrink-0 mt-0.5" aria-hidden="true" />
                <div className="text-xs leading-relaxed text-surface-muted">
                  <p className="font-semibold text-surface-heading">General Support</p>
                  <a
                    href={`mailto:${siteConfig.contact.generalEmail}`}
                    className="text-brand-text hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-teal"
                  >
                    {siteConfig.contact.generalEmail}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 text-brand-text shrink-0 mt-0.5" aria-hidden="true" />
                <div className="text-xs leading-relaxed text-surface-muted">
                  <p className="font-semibold text-surface-heading">Accessibility Desk</p>
                  <a
                    href={`mailto:${siteConfig.contact.accessibilityEmail}`}
                    className="text-brand-text hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-teal"
                  >
                    {siteConfig.contact.accessibilityEmail}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 text-brand-text shrink-0 mt-0.5" aria-hidden="true" />
                <div className="text-xs leading-relaxed text-surface-muted">
                  <p className="font-semibold text-surface-heading">Privacy &amp; Data Rights</p>
                  <a
                    href={`mailto:${siteConfig.contact.privacyEmail}`}
                    className="text-brand-text hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-teal"
                  >
                    {siteConfig.contact.privacyEmail}
                  </a>
                </div>
              </div>
            </div>
          </Card>
        </section>

        {/* Contact Form (3 cols) */}
        <section aria-labelledby="form-heading" className="lg:col-span-3">
          <Card className="border-surface-border bg-surface-card p-6 sm:p-8 shadow-soft">
            <h2 id="form-heading" className="font-display text-xl font-bold text-surface-heading mb-1">
              Send a Message
            </h2>
            <p className="text-xs text-surface-muted mb-6">
              We respond to inquiries within two business days.
            </p>

            {submitted ? (
              <div
                role="status"
                aria-live="polite"
                className="rounded-card border border-leaf/30 bg-leaf/10 p-6 text-center space-y-3"
              >
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-leaf text-white">
                  <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="font-display text-lg font-bold text-surface-heading">Message Received</h3>
                <p className="text-sm text-surface-muted leading-relaxed max-w-md mx-auto">
                  Thank you for reaching out, {formData.name}. Our campus coordinator will get back to
                  you at {formData.email}.
                </p>
                <div className="pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSubmitted(false);
                      setFormData({ name: '', email: '', topic: 'general', message: '' });
                    }}
                  >
                    Send Another Message
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <Input
                  label="Your Full Name"
                  variant="light"
                  required
                  placeholder="e.g. Maya Lin"
                  value={formData.name}
                  onChange={(e) => {
                    setFormData({ ...formData, name: e.target.value });
                    if (errors.name) setErrors({ ...errors, name: undefined });
                  }}
                  error={errors.name}
                />

                <Input
                  type="email"
                  label="Campus or Personal Email"
                  variant="light"
                  required
                  placeholder="e.g. student@skillbridge.edu"
                  value={formData.email}
                  onChange={(e) => {
                    setFormData({ ...formData, email: e.target.value });
                    if (errors.email) setErrors({ ...errors, email: undefined });
                  }}
                  error={errors.email}
                />

                <Select
                  label="Inquiry Topic"
                  variant="light"
                  options={topics}
                  value={formData.topic}
                  onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                />

                <Textarea
                  label="Your Message"
                  variant="light"
                  required
                  rows={4}
                  placeholder="How can we help you?"
                  value={formData.message}
                  onChange={(e) => {
                    setFormData({ ...formData, message: e.target.value });
                    if (errors.message) setErrors({ ...errors, message: undefined });
                  }}
                  error={errors.message}
                />

                <div className="pt-2">
                  <Button
                    type="submit"
                    variant="primary"
                    className="w-full sm:w-auto"
                    rightIcon={<Send className="h-4 w-4" />}
                  >
                    Send Inquiry
                  </Button>
                </div>
              </form>
            )}
          </Card>
        </section>
      </div>
    </div>
  );
}

export default ContactPage;
