import { MessageCircle } from "lucide-react";
import { siteConfig } from "@/data/siteConfig";

/**
 * Persistent floating WhatsApp button, fixed to the bottom-right corner
 * on every page. Opens a chat pre-filled with a general enquiry message.
 */
export function WhatsAppFloatButton() {
  return (
    <a
      href={siteConfig.contact.whatsappHref(
        "Hello Sham's Alam Gun House, I'd like to enquire about a service.",
      )}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-[max(.75rem,env(safe-area-inset-right))] z-40 flex size-11 sm:size-12 sm:right-6 items-center justify-center rounded-full bg-ivory shadow-soft transition-colors hover:bg-brass-light"
    >
      <MessageCircle className="text-iron" size={23} />
    </a>
  );
}
