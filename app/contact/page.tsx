"use client"

import * as React from "react"
import { CheckCircle2, Clock, Mail, MapPin, Phone, Send } from "lucide-react"

import { Button } from "@/components/ui/button"

export default function ContactPage() {
  const [submitted, setSubmitted] = React.useState(false)

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitted(true)
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <div>
            <p className="text-xs font-semibold tracking-wider text-primary uppercase">
              Contact CaterPro
            </p>
            <h1 className="mt-2 font-heading text-3xl font-extrabold text-foreground sm:text-4xl">
              We&apos;re Here to Help With Your Next Event
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Have questions about booking a caterer, onboarding your catering
              business, or managing an active event? Reach out to our team.
            </p>
          </div>

          <div className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-sm">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 size-5 shrink-0 text-primary" />
              <div>
                <p className="text-sm font-semibold text-foreground">
                  Headquarters
                </p>
                <p className="text-sm text-muted-foreground">
                  420 Culinary Plaza, Suite 300, Austin, TX 78701
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 size-5 shrink-0 text-primary" />
              <div>
                <p className="text-sm font-semibold text-foreground">Email</p>
                <p className="text-sm text-muted-foreground">
                  hello@caterpro.com
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 size-5 shrink-0 text-primary" />
              <div>
                <p className="text-sm font-semibold text-foreground">Phone</p>
                <p className="text-sm text-muted-foreground">
                  +1 (555) 234-8910
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 size-5 shrink-0 text-primary" />
              <div>
                <p className="text-sm font-semibold text-foreground">
                  Support Hours
                </p>
                <p className="text-sm text-muted-foreground">
                  Mon – Sat, 8:00 AM – 8:00 PM CST
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
            <h2 className="font-heading text-xl font-bold text-foreground">
              Send Us a Message
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Our hospitality specialists respond within one business day.
            </p>

            {submitted ? (
              <div className="mt-6 flex flex-col items-start gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6">
                <CheckCircle2 className="size-6 text-emerald-600 dark:text-emerald-400" />
                <h3 className="font-heading text-lg font-bold text-foreground">
                  Message Received
                </h3>
                <p className="text-sm text-muted-foreground">
                  Thank you for reaching out to CaterPro. A member of our team
                  will reply shortly.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setSubmitted(false)}
                >
                  Send Another Inquiry
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-name"
                      className="text-sm font-medium text-foreground"
                    >
                      Full Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      placeholder="Nadia Rahman"
                      className="h-10 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground focus:border-primary focus:ring-2 focus:ring-ring/30 focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-email"
                      className="text-sm font-medium text-foreground"
                    >
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      placeholder="nadia@example.com"
                      className="h-10 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground focus:border-primary focus:ring-2 focus:ring-ring/30 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-topic"
                    className="text-sm font-medium text-foreground"
                  >
                    Inquiry Topic
                  </label>
                  <select
                    id="contact-topic"
                    className="h-10 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground focus:border-primary focus:ring-2 focus:ring-ring/30 focus:outline-none"
                  >
                    <option>Event Booking Question</option>
                    <option>Become a Catering Partner</option>
                    <option>Payments &amp; Invoices</option>
                    <option>General Support</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-message"
                    className="text-sm font-medium text-foreground"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    required
                    placeholder="Tell us about your event date, expected guests, or catering partnership inquiry..."
                    className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:ring-2 focus:ring-ring/30 focus:outline-none"
                  />
                </div>

                <Button type="submit" size="lg">
                  Send Message
                  <Send className="size-4" />
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
