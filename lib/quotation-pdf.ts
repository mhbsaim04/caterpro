import { jsPDF } from "jspdf"

import type { BookingRecord, CateringPackage } from "@/lib/caterpro-data"

function money(amount: number): string {
  return `BDT ${amount.toLocaleString()}`
}

/**
 * Generates and downloads a quotation PDF for an approved booking.
 * All amounts come from the server-created booking record (snapshot of the
 * package price at booking time), so the PDF always matches the platform total.
 */
export function downloadQuotationPdf(
  booking: BookingRecord,
  pkg?: CateringPackage
): void {
  const doc = new jsPDF({ unit: "pt", format: "a4" })
  const pageWidth = doc.internal.pageSize.getWidth()
  const margin = 48
  const contentWidth = pageWidth - margin * 2
  let y = 56

  const ensureSpace = (needed: number) => {
    if (y + needed > doc.internal.pageSize.getHeight() - 56) {
      doc.addPage()
      y = 56
    }
  }

  const heading = (text: string) => {
    ensureSpace(28)
    doc.setFont("helvetica", "bold")
    doc.setFontSize(12)
    doc.setTextColor(234, 88, 12)
    doc.text(text.toUpperCase(), margin, y)
    y += 18
    doc.setTextColor(30, 30, 30)
  }

  const row = (label: string, value: string) => {
    doc.setFont("helvetica", "normal")
    doc.setFontSize(10.5)
    const lines = doc.splitTextToSize(value, contentWidth * 0.62)
    // Reserve space for every wrapped line — long values (e.g. locations)
    // must advance the cursor by their full rendered height, otherwise the
    // following rows overprint them.
    ensureSpace(lines.length * 14 + 6)
    doc.setTextColor(100, 100, 100)
    doc.text(label, margin, y)
    doc.setTextColor(20, 20, 20)
    doc.text(lines, pageWidth - margin, y, { align: "right" })
    y += Math.max(16, lines.length * 14 + 2)
  }

  const paragraph = (label: string, value: string) => {
    doc.setFont("helvetica", "normal")
    doc.setFontSize(10.5)
    const wrapped = value
      .split("\n")
      .flatMap((segment) => doc.splitTextToSize(segment, contentWidth))
    ensureSpace(18 + wrapped.length * 14 + 4)
    doc.setFont("helvetica", "bold")
    doc.setTextColor(100, 100, 100)
    doc.text(label, margin, y)
    y += 15
    doc.setFont("helvetica", "normal")
    doc.setTextColor(20, 20, 20)
    doc.text(wrapped, margin, y)
    y += wrapped.length * 14 + 4
  }

  // Header
  doc.setFillColor(11, 22, 40)
  doc.rect(0, 0, pageWidth, 84, "F")
  doc.setTextColor(255, 255, 255)
  doc.setFont("helvetica", "bold")
  doc.setFontSize(22)
  doc.text("CaterPro", margin, 42)
  doc.setFontSize(11)
  doc.setFont("helvetica", "normal")
  doc.text("Catering Quotation", margin, 62)
  doc.setFontSize(10)
  doc.text(`Reference: ${booking.id}`, pageWidth - margin, 42, { align: "right" })
  doc.text(
    `Generated: ${new Date().toLocaleDateString()}`,
    pageWidth - margin,
    58,
    { align: "right" }
  )
  doc.setTextColor(20, 20, 20)
  y = 116

  doc.setFont("helvetica", "bold")
  doc.setFontSize(16)
  const titleLines = doc.splitTextToSize(booking.packageTitle, contentWidth)
  doc.text(titleLines, margin, y)
  y += titleLines.length * 19 + 4

  heading("Customer & Caterer")
  row("Customer", booking.customerName)
  row("Customer Email", booking.customerEmail)
  row("Catering Manager", booking.catererName)
  if (pkg?.catererCity) row("Caterer Location", pkg.catererCity)

  y += 8
  heading("Event Details")
  row("Event Type", booking.eventType)
  row("Event Date", booking.eventDate)
  row("Event Location", booking.eventLocation)
  row("Number of Guests", `${booking.guestCount}`)
  if (booking.specialRequirements) {
    y += 4
    paragraph("Special Requirements", booking.specialRequirements)
  }

  y += 8
  heading("Included Menu Items")
  if (pkg && pkg.menuSections.length > 0) {
    doc.setFont("helvetica", "normal")
    doc.setFontSize(10.5)
    for (const section of pkg.menuSections) {
      ensureSpace(34)
      doc.setFont("helvetica", "bold")
      doc.text(section.title, margin, y)
      y += 15
      doc.setFont("helvetica", "normal")
      for (const item of section.items) {
        const detail = typeof item === "string" ? null : item
        const name = typeof item === "string" ? item : item.name
        const category = detail?.category ?? section.title
        const lines = doc.splitTextToSize(
          `• ${name}${detail?.description ? ` — ${detail.description}` : ""} (${category})`,
          contentWidth
        )
        ensureSpace(lines.length * 14 + 4)
        doc.text(lines, margin, y)
        y += 14 * lines.length
      }
      y += 6
    }
  } else {
    doc.setFont("helvetica", "normal")
    doc.setFontSize(10.5)
    doc.text(
      doc.splitTextToSize(
        "Menu details are confirmed with the catering manager for this booking.",
        contentWidth
      ),
      margin,
      y
    )
    y += 16
  }

  y += 8
  heading("Quotation Breakdown")
  row("Package Price per Person", money(booking.pricePerGuest))
  row("Number of Guests", `${booking.guestCount}`)
  row("Subtotal", money(booking.pricePerGuest * booking.guestCount))
  row("Service Fee", money(booking.serviceFee))

  ensureSpace(30)
  doc.setDrawColor(234, 88, 12)
  doc.setLineWidth(1.2)
  doc.line(margin, y, pageWidth - margin, y)
  y += 20
  doc.setFont("helvetica", "bold")
  doc.setFontSize(12)
  doc.text("Total Quotation Amount", margin, y)
  doc.text(money(booking.totalAmount), pageWidth - margin, y, { align: "right" })
  y += 26

  heading("Status")
  row("Booking Status", booking.status)
  row("Payment Status", booking.paymentStatus)
  if (booking.paymentReference) row("Payment Reference", booking.paymentReference)
  if (booking.paidAt) row("Paid On", new Date(booking.paidAt).toLocaleString())

  y += 14
  doc.setFont("helvetica", "italic")
  doc.setFontSize(9.5)
  doc.setTextColor(110, 110, 110)
  const note =
    "Payment is due in full after the catering manager marks the event as Completed. This quotation reflects the fixed package price confirmed at booking time."
  const noteLines = doc.splitTextToSize(note, contentWidth)
  ensureSpace(noteLines.length * 13 + 6)
  doc.text(noteLines, margin, y)

  doc.save(`CaterPro-Quotation-${booking.id}.pdf`)
}
