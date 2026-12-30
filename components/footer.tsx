"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowRight, CheckCircle2, Mail, MapPin, Phone } from "lucide-react"

import { BrandLogo } from "@/components/brand-logo"
import { Button } from "@/components/ui/button"

const QUICK_LINKS = [
  { label: "Home", href: "/" },
  { label: "Catering Services", href: "/packages" },
  { label: "Become a Partner", href: "/register?role=manager" },
  { label: "Customer Login", href: "/login" },
  { label: "Create Account", href: "/register" },
] as const

const COMPANY_LINKS = [
  { label: "About Us", href: "/about" },
  { label: "Services & Packages", href: "/packages" },
  { label: "Contact Support", href: "/contact" },
  { label: "Partner Dashboard", href: "/dashboard/manager" },
] as const

function SocialLinks() {
  return (
    <div className="flex items-center gap-2.5">
      {/* New X Logo */}
      <a
        href="https://x.com"
        target="_blank"
        rel="noreferrer"
        aria-label="CaterPro on X"
        className="flex size-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-200 transition-colors hover:border-primary/60 hover:bg-primary hover:text-white"
      >
        <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      </a>

      {/* Instagram Logo */}
      <a
        href="https://instagram.com"
        target="_blank"
        rel="noreferrer"
        aria-label="CaterPro on Instagram"
        className="flex size-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-200 transition-colors hover:border-primary/60 hover:bg-primary hover:text-white"
      >
        <svg
          viewBox="0 0 24 24"
          className="size-4 fill-none stroke-current"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
        </svg>
      </a>

      {/* LinkedIn Logo */}
      <a
        href="https://linkedin.com"
        target="_blank"
        rel="noreferrer"
        aria-label="CaterPro on LinkedIn"
        className="flex size-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-200 transition-colors hover:border-primary/60 hover:bg-primary hover:text-white"
      >
        <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden="true">
          <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93zM6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37z" />
        </svg>
      </a>

      {/* Facebook Logo */}
      <a
        href="https://facebook.com"
        target="_blank"
        rel="noreferrer"
        aria-label="CaterPro on Facebook"
        className="flex size-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-200 transition-colors hover:border-primary/60 hover:bg-primary hover:text-white"
      >
        <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden="true">
          <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4z" />
        </svg>
      </a>
    </div>
  )
}

export function Footer() {
  const [email, setEmail] = React.useState("")
  const [subscribed, setSubscribed] = React.useState(false)

  const handleSubscribe = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!email.trim()) return
    setSubscribed(true)
    setEmail("")
  }

  return (
    <footer className="border-t border-border bg-brand-navy text-slate-200">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand & Short Description */}
          <div className="space-y-4 lg:col-span-4">
            <BrandLogo variant="footer" />
            <p className="max-w-sm text-sm leading-relaxed text-slate-300">
              CaterPro connects event hosts across Bangladesh with trusted
              catering partners on one centralized platform—compare transparent
              BDT packages, coordinate menus, and manage bookings effortlessly.
            </p>
            <div className="pt-1">
              <p className="mb-2.5 text-xs font-semibold tracking-wider text-slate-400 uppercase">
                Follow CaterPro
              </p>
              <SocialLinks />
            </div>
          </div>

          {/* Quick Navigation */}
          <div className="space-y-4 lg:col-span-2">
            <h3 className="text-sm font-semibold tracking-wide text-white uppercase">
              Quick Links
            </h3>
            <ul className="space-y-2.5 text-sm">
              {QUICK_LINKS.map((link) => (
                <li key={link.href + link.label}>
                  <Link
                    href={link.href}
                    className="text-slate-300 transition-colors hover:text-primary"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Important Pages */}
          <div className="space-y-4 lg:col-span-2">
            <h3 className="text-sm font-semibold tracking-wide text-white uppercase">
              Platform
            </h3>
            <ul className="space-y-2.5 text-sm">
              {COMPANY_LINKS.map((link) => (
                <li key={link.href + link.label}>
                  <Link
                    href={link.href}
                    className="text-slate-300 transition-colors hover:text-primary"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info & Newsletter */}
          <div className="space-y-5 lg:col-span-4">
            <div className="space-y-3">
              <h3 className="text-sm font-semibold tracking-wide text-white uppercase">
                Contact Information
              </h3>
              <ul className="space-y-2.5 text-sm text-slate-300">
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                  <span>House 42, Road 11, Banani, Dhaka 1213, Bangladesh</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="size-4 shrink-0 text-primary" />
                  <a
                    href="mailto:hello@caterpro.com.bd"
                    className="transition-colors hover:text-white"
                  >
                    hello@caterpro.com.bd
                  </a>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone className="size-4 shrink-0 text-primary" />
                  <a
                    href="tel:+8801711000123"
                    className="transition-colors hover:text-white"
                  >
                    +880 1711-000123
                  </a>
                </li>
              </ul>
            </div>

            {/* Newsletter Subscription (UI Requirement) */}
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <h4 className="text-sm font-semibold text-white">
                Seasonal Menus & Event Tips
              </h4>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                Subscribe for curated catering guides and new partner launches.
              </p>

              {subscribed ? (
                <div className="mt-3 flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-300">
                  <CheckCircle2 className="size-4 shrink-0" />
                  <span>You&apos;re subscribed to CaterPro updates.</span>
                </div>
              ) : (
                <form
                  onSubmit={handleSubscribe}
                  className="mt-3 flex flex-col gap-2 sm:flex-row"
                >
                  <label htmlFor="footer-newsletter" className="sr-only">
                    Email address
                  </label>
                  <input
                    id="footer-newsletter"
                    type="email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="Enter your email"
                    className="h-9 flex-1 rounded-xl border border-white/15 bg-white/10 px-3 text-sm text-white placeholder:text-slate-400 focus:border-primary focus:ring-2 focus:ring-primary/40 focus:outline-none"
                  />
                  <Button type="submit" size="default" className="shrink-0">
                    Subscribe
                    <ArrowRight className="size-4" />
                  </Button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} CaterPro. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/about" className="transition-colors hover:text-white">
              About Us
            </Link>
            <Link href="/packages" className="transition-colors hover:text-white">
              Services
            </Link>
            <Link href="/contact" className="transition-colors hover:text-white">
              Contact
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
