import Link from "next/link";
import BookMeetingLink from "@/components/ui/BookMeetingLink";
import WhatsAppLink from "@/components/ui/WhatsAppLink";

const links = [
  { href: "/invest", label: "Invest", text: "Off-plan, secondary and commercial property" },
  { href: "/areas", label: "Areas", text: "Guides to UAE communities" },
  { href: "/calculators", label: "Calculators", text: "Work out costs and returns" },
  { href: "/insights", label: "Insights", text: "Articles for international investors" },
];

/**
 * Shown for any address that doesn't exist, inside the normal menu and footer.
 * No entrance animation: an error page should never look blank.
 */
export default function NotFoundContent() {
  return (
    <main className="page-shell">
      <div className="pt-8 sm:pt-12">
        <h1 className="page-h1">We can&apos;t find that page</h1>
        <span aria-hidden className="mt-5 block h-px w-12 bg-maroon" />
        <p className="page-lead">The link may be old or mistyped. Here are some good places to go next.</p>
        <ul className="mt-8 divide-y divide-ink/10 border-y border-ink/10">
          {links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="group flex min-h-16 items-center justify-between gap-4 py-3 text-left"
              >
                <span>
                  <span className="block font-semibold text-ink group-hover:text-maroon">{link.label}</span>
                  <span className="block text-sm text-ink-muted">{link.text}</span>
                </span>
                <span aria-hidden className="text-maroon">
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="cta-row mt-8">
          <BookMeetingLink href="/strategy-session" className="btn-primary" />
          <WhatsAppLink
            message="Hi Morgan, I couldn't find a page on your website. Can you help?"
            className="btn-ghost-dark"
          >
            Ask on WhatsApp
          </WhatsAppLink>
        </div>
      </div>
    </main>
  );
}
