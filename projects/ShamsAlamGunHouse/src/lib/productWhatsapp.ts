import { siteConfig } from "@/data/siteConfig";
import type { Product } from "@/types";

export const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

/** Turns 9415281681 / 09415281681 / +91 94152 81681 into 919415281681. Empty if invalid. */
export function normalizeNumber(raw?: string): string {
  const d = (raw || "").replace(/\D/g, "");
  if (d.length === 10) return "91" + d;
  if (d.length === 11 && d.startsWith("0")) return "91" + d.slice(1);
  return d.length >= 11 ? d : "";
}

/** WhatsApp link to the product's own number, or the shop's default number. */
export function productWhatsappHref(p: Product): string {
  const number = p.whatsapp || siteConfig.contact.whatsappNumber;
  const lines = ["Hello, I'd like to buy this item:", "", p.name];
  if (p.category) lines.push(`Category: ${p.category}`);
  if (p.price > 0) lines.push(`Price: ${currency.format(p.price)}`);
  if (/^https?:/i.test(p.image)) lines.push("", `Photo: ${p.image}`);
  lines.push(
    "",
    `Link: ${window.location.origin}/restorations?product=${encodeURIComponent(p.id)}`,
  );
  return `https://wa.me/${number}?text=${encodeURIComponent(lines.join("\n"))}`;
}
