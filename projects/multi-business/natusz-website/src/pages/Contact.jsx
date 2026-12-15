import { useState } from "react";
import { Phone, Mail, MapPin, Clock, ArrowUpRight } from "lucide-react";
import PageHeader from "../components/PageHeader";
import WhatsAppIcon from "../components/WhatsAppIcon";
import { site } from "../config/site";
import { whatsappLink } from "../lib/whatsapp";
import Seo from "../components/Seo";

const topics = [
  "Product enquiry",
  "Becoming a stockist or distributor",
  "Doctor or clinic enquiry",
  "Something else",
];

export default function Contact() {
  const [form, setForm] = useState({ name: "", topic: topics[0], message: "" });
  const [prepared, setPrepared] = useState(false);
  const set = (k) => (e) => {
    setPrepared(false);
    setForm((f) => ({ ...f, [k]: e.target.value }));
  };

  const message =
    `Hello ${site.name},\n` +
    `My name is ${form.name.trim()}.\n` +
    `Topic: ${form.topic}\n\n` +
    `${form.message.trim()}`;
  const submit = (e) => {
    e.preventDefault();
    setPrepared(true);
    window.open(whatsappLink(message), "_blank", "noopener,noreferrer");
  };

  const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(site.mapQuery)}&output=embed`;

  const details = [
    {
      Icon: Phone,
      label: "Customer care",
      value: site.phoneDisplay,
      href: `tel:${site.phoneTel}`,
    },
    {
      Icon: Mail,
      label: "Email",
      value: site.email,
      href: `mailto:${site.email}`,
    },
    {
      Icon: MapPin,
      label: "Address",
      value: site.address.lines.join(" "),
      href: null,
    },
    {
      Icon: Clock,
      label: "Working hours",
      value: site.hours,
      href: null,
    },
  ];

  return (
    <>
      <Seo
        title="Contact Us | Neu Natusz Healthcare, Dombivli, Thane 421203"
        description="Contact Neu Natusz Healthcare Private Limited in Dombivli, Thane, Maharashtra 421203. Open 10:00 AM – 6:00 PM. Call, email or message us on WhatsApp."
        path="/contact"
      />
      <PageHeader
        title="Let’s talk"
        intro="Questions about a product, availability or working with us? Send a message and we will get back to you."
      />

      <section className="py-10 sm:py-16">
        <div className="container-x grid gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Details */}
          <div className="lg:col-span-5">
            <a
              href={whatsappLink(
                `Hello ${site.name}, I would like to know more about your products.`,
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between rounded-2xl bg-brand-dark p-6 text-white transition hover:brightness-95"
            >
              <div className="flex items-center gap-4">
                <WhatsAppIcon className="h-9 w-9" />
                <div>
                  <p className="font-display text-xl sm:text-2xl">
                    Chat on WhatsApp
                  </p>
                  <p className="text-sm text-white/85">
                    The fastest way to reach us
                  </p>
                </div>
              </div>
              <ArrowUpRight className="h-6 w-6 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>

            <dl className="mt-6 divide-y divide-ink/10 border-y border-ink/10">
              {details.map(({ Icon, label, value, href }) => (
                <div key={label} className="flex gap-4 py-4">
                  <Icon
                    className="mt-1 h-5 w-5 shrink-0 text-brand-dark"
                    strokeWidth={1.6}
                  />
                  <div className="min-w-0">
                    <dt className="text-sm text-ink/80">{label}</dt>
                    <dd className="mt-1 break-words font-semibold sm:text-lg">
                      {href ? (
                        <a
                          href={href}
                          className="transition hover:text-brand-dark"
                        >
                          {value}
                        </a>
                      ) : (
                        value
                      )}
                    </dd>
                  </div>
                </div>
              ))}
            </dl>
          </div>

          {/* Form */}
          <form
            onSubmit={submit}
            className="rounded-2xl bg-mist p-5 sm:p-10 lg:col-span-7"
          >
            <h2 className="text-2xl sm:text-3xl">Send us a message</h2>
            <p className="mt-2 text-sm text-ink/85">
              This opens WhatsApp with your message ready to send.
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium">
                Your name
                <input
                  required
                  value={form.name}
                  onChange={set("name")}
                  autoComplete="name"
                  className="mt-2 w-full rounded-lg border border-ink/20 bg-paper px-4 py-3 text-base outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
                />
              </label>
              <label className="block text-sm font-medium">
                What is this about?
                <select
                  value={form.topic}
                  onChange={set("topic")}
                  className="mt-2 w-full rounded-lg border border-ink/20 bg-paper px-4 py-3 text-base outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
                >
                  {topics.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </label>
              <label className="block text-sm font-medium sm:col-span-2">
                Message
                <textarea
                  required
                  rows={5}
                  value={form.message}
                  onChange={set("message")}
                  className="mt-2 w-full resize-y rounded-lg border border-ink/20 bg-paper px-4 py-3 text-base outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
                />
              </label>
            </div>

            <button type="submit" className="btn-ink mt-6 w-full sm:w-auto">
              <WhatsAppIcon className="h-4 w-4" /> Send on WhatsApp
            </button>
            {prepared && (
              <p role="status" className="mt-4 text-sm">
                Your message is ready. Finish sending in{" "}
                <a
                  className="underline"
                  href={whatsappLink(message)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  WhatsApp
                </a>
                .
              </p>
            )}
          </form>
        </div>
      </section>

      {/* Map */}
      <section className="pb-14 sm:pb-20">
        <div className="container-x">
          <a
            href={mapSrc.replace("&output=embed", "")}
            target="_blank"
            rel="noopener noreferrer"
            className="mb-5 inline-flex items-center gap-2 font-semibold text-brand-dark"
          >
            Open in Google Maps <ArrowUpRight size={18} />
          </a>
          <div className="overflow-hidden rounded-2xl border border-ink/10">
            <iframe
              title={`${site.legalName} location`}
              src={mapSrc}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-[260px] w-full  sm:h-[360px]"
            />
          </div>
        </div>
      </section>
    </>
  );
}
