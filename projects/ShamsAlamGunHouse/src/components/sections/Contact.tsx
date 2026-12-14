import { Phone, MessageCircle } from "lucide-react";
import { siteConfig } from "@/data/siteConfig";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { RevealOnScroll } from "@/components/ui/RevealOnScroll";

export function Contact() {
  return (
    <section id="contact" className="py-16 sm:py-20 bg-charcoal">
      <div className="container-px">
        <SectionHeading
          eyebrow="Get In Touch"
          title="Bring Your Firearm In"
          description="Reach out for a quote, a service booking, or just to ask a question — we reply personally, every time."
        />

        <RevealOnScroll direction="up" className="mx-auto max-w-xl">
          <div className="pb-2">
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <a href={siteConfig.contact.phoneHref} className="btn-primary">
                <Phone size={18} />
                Call Now
              </a>

              <a
                href={siteConfig.contact.whatsappHref(
                  "Hello, I would like to enquire about a service.",
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost"
              >
                <MessageCircle size={18} />
                WhatsApp Us
              </a>
            </div>
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}
