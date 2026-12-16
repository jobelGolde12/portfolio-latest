'use client';

import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Mail, MapPin, CheckCircle, ArrowUpRight, Copy, Check, FileDown } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { SOCIAL_ICONS } from './Icons';
import { SOCIAL_LINKS } from '@/lib/seo';
import { DURATION, EASE_OUT } from '@/lib/motion';

/* ─── Data ─────────────────────────────────────────── */

const EMAIL = 'jobelgolde45@gmail.com';

const contactInfo = [
  { icon: Mail, label: 'Email', value: EMAIL, href: `mailto:${EMAIL}` },
  {
    icon: MapPin,
    label: 'Location',
    value: 'Bonga, Bulan, Sorsogon',
    href: 'https://maps.google.com/?q=Bonga+Bulan+Sorsogon',
  },
];

type FormStatus = 'idle' | 'submitting' | 'success' | 'error';
type FieldName = 'name' | 'email' | 'message';
type FieldErrors = Partial<Record<FieldName, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Plain-language checks so people see the problem before sending. */
function validateField(name: FieldName, value: string): string | undefined {
  const trimmed = value.trim();
  if (name === 'name') {
    if (!trimmed) return 'Please add your name.';
    if (trimmed.length < 2) return 'That name looks too short.';
  }
  if (name === 'email') {
    if (!trimmed) return 'Please add your email so I can reply.';
    if (!EMAIL_PATTERN.test(trimmed)) return 'This email address is missing something.';
  }
  if (name === 'message') {
    if (!trimmed) return 'Please write a message.';
    if (trimmed.length < 10) return 'A sentence or two helps me answer well.';
  }
  return undefined;
}

export default function Contact() {
  const [copied, setCopied] = useState(false);
  const [formState, setFormState] = useState<Record<FieldName, string>>({
    name: '',
    email: '',
    message: '',
  });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<FormStatus>('idle');
  const reduceMotion = useReducedMotion();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormState((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
    if (status === 'error') setStatus('idle');
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFieldErrors((prev) => ({ ...prev, [name]: validateField(name as FieldName, value) }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const errors: FieldErrors = {
      name: validateField('name', formState.name),
      email: validateField('email', formState.email),
      message: validateField('message', formState.message),
    };
    const hasErrors = Object.values(errors).some(Boolean);
    setFieldErrors(errors);
    if (hasErrors) {
      setStatus('idle');
      return;
    }

    setStatus('submitting');

    try {
      const response = await fetch('https://formspree.io/f/xkodwqyj', {
        method: 'POST',
        body: new FormData(e.currentTarget),
        headers: { Accept: 'application/json' },
      });

      if (response.ok) {
        setStatus('success');
        setFormState({ name: '', email: '', message: '' });
      } else {
        setStatus('error');
      }
    } catch {
      setStatus('error');
    }
  };

  const copyEmail = async () => {
    await navigator.clipboard.writeText(EMAIL);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section id="contact" aria-labelledby="contact-heading" className="py-24 md:py-32">
      <div className="mx-auto max-w-[1920px] px-5 sm:px-8 lg:px-16">
        <SectionHeading
          label="Get in touch"
          title="Start a conversation."
          description="Open to new roles, freelance work, or a question about something I built. I usually reply within a day."
          id="contact-heading"
          className="mb-12 md:mb-16"
        />

        <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          {/* ── Left column: info ── */}
          <div className="space-y-8 lg:col-span-5">
            <Badge status="success" label="Available for new roles" />

            <ul className="space-y-2 border-t border-border-subtle pt-6">
              {contactInfo.map((info) => (
                <li key={info.label}>
                  <a
                    href={info.href}
                    target={info.label === 'Location' ? '_blank' : undefined}
                    rel={info.label === 'Location' ? 'noopener noreferrer' : undefined}
                    className="group flex items-center gap-4 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-bg-base"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-border-subtle text-text-secondary transition-colors duration-200 group-hover:border-ink group-hover:text-accent-signal">
                      <info.icon className="h-4 w-4" aria-hidden />
                    </span>
                    <span className="min-w-0">
                      <span className="editorial-label block">{info.label}</span>
                      <span className="mt-0.5 block truncate font-mono text-[13px] leading-[1.45] text-text-primary transition-colors duration-200 group-hover:text-text-secondary">
                        {info.value}
                      </span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={copyEmail}
                className="inline-flex min-h-11 items-center gap-2 rounded-sm border border-border-subtle px-4 py-2.5 font-mono text-[12px] font-bold uppercase text-text-secondary transition-colors duration-[180ms] hover:border-ink hover:text-accent-signal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-bg-base"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-accent-signal" aria-hidden />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden />
                )}
                {copied ? 'Copied' : 'Copy email'}
              </button>
              <a
                href="/jobel-golde-resume.pdf"
                download
                className="inline-flex min-h-11 items-center gap-2 rounded-sm border border-border-subtle px-4 py-2.5 font-mono text-[12px] font-bold uppercase text-text-secondary transition-colors duration-[180ms] hover:border-ink hover:text-accent-signal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-bg-base"
              >
                <FileDown className="h-3.5 w-3.5" aria-hidden />
                Download résumé
              </a>
            </div>

            <div>
              <p className="editorial-label mb-3">Social</p>
              <div className="flex gap-2">
                {SOCIAL_LINKS.map((social) => {
                  const Icon = SOCIAL_ICONS[social.icon];
                  return (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex h-11 w-11 items-center justify-center rounded-sm border border-border-subtle text-text-secondary transition-colors duration-200 hover:border-ink hover:text-accent-signal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-bg-base"
                      aria-label={`${social.label} (opens in new tab)`}
                    >
                      <Icon className="h-4 w-4" aria-hidden />
                    </a>
                  );
                })}
              </div>
            </div>
          </div>

          {/* ── Right column: form ── */}
          <div className="lg:col-span-7">
            <div aria-live="polite">
              {status === 'success' ? (
                <motion.div
                  initial={reduceMotion ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: DURATION.base, ease: EASE_OUT }}
                  className="flex flex-col items-start rounded-sm border border-border-subtle bg-accent-soft p-6 sm:p-8"
                  role="status"
                >
                  <CheckCircle className="mb-3 h-6 w-6 text-accent-signal" aria-hidden />
                  <h3 className="font-display text-lg font-normal text-text-primary">
                    Message sent
                  </h3>
                  <p className="mt-1.5 text-base leading-[1.63] text-text-secondary">
                    Thanks — I&apos;ll get back to you within a day.
                  </p>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Input
                      label="Your name"
                      name="name"
                      value={formState.name}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={fieldErrors.name}
                      required
                      placeholder="Jane Doe"
                      autoComplete="name"
                    />
                    <Input
                      label="Your email"
                      type="email"
                      name="email"
                      value={formState.email}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={fieldErrors.email}
                      required
                      placeholder="jane@example.com"
                      autoComplete="email"
                    />
                  </div>

                  <Textarea
                    label="Your message"
                    name="message"
                    value={formState.message}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={fieldErrors.message}
                    required
                    placeholder="What are you building, and where does it need help?"
                    rows={5}
                  />

                  {status === 'error' && (
                    <p role="alert" className="text-[13px] leading-[1.45] text-danger">
                      Something went wrong sending your message. Please try again — or email me
                      directly at{' '}
                      <a href={`mailto:${EMAIL}`} className="underline underline-offset-2">
                        {EMAIL}
                      </a>
                      .
                    </p>
                  )}

                  <Button
                    type="submit"
                    variant="primary"
                    disabled={status === 'submitting'}
                    className="w-full sm:w-auto"
                  >
                    {status === 'submitting' ? (
                      <>
                        <motion.span
                          animate={reduceMotion ? undefined : { rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                          className="h-3.5 w-3.5 rounded-full border-2 border-on-ink/30 border-t-on-ink"
                          aria-hidden
                        />
                        Sending...
                      </>
                    ) : (
                      <>
                        Send message
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                      </>
                    )}
                  </Button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
