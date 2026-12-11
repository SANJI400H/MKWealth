import Link from "next/link";
import BrandLogo from "@/components/ui/BrandLogo";
import SocialIcons from "@/components/ui/SocialIcons";
import CookieSettingsButton from "@/components/consent/CookieSettingsButton";
import NewsletterSignup from "@/components/forms/NewsletterSignup";
import { footerNav } from "@/content/navigation";
import { siteConfig } from "@/lib/site-config";

export default function SiteFooter() {
  return (
    <footer className="border-t border-line bg-paper py-14 sm:py-16">
      <div className="mx-auto mb-14 max-w-content px-5 sm:px-8">
        <div className="flex flex-col gap-6 rounded-3xl border border-ink/10 bg-gradient-to-br from-[#f7f3ef] via-paper to-[#efe6df] px-6 py-8 sm:px-10 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-md">
            <p className="eyebrow">Monthly market report</p>
            <p className="mt-2 font-display text-2xl font-bold text-ink">The UAE numbers Morgan is watching.</p>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              Prices, launches, yields and payment plans across Dubai, Abu Dhabi and Ras Al Khaimah. One email a month.
            </p>
          </div>
          <NewsletterSignup source="footer" className="w-full lg:max-w-lg" />
        </div>
      </div>
      <div className="mx-auto flex max-w-content flex-col gap-10 px-5 sm:px-8 lg:flex-row lg:justify-between">
        <div className="max-w-sm">
          <BrandLogo size="footer" />
          <p className="mt-3 text-sm font-medium text-ink">{siteConfig.name}</p>
          <p className="mt-1 text-sm leading-relaxed text-ink-muted">{siteConfig.role}</p>
          <p className="mt-1 text-sm text-ink-muted">
            {siteConfig.company} {siteConfig.companyRole} · {siteConfig.location}
          </p>
          <p className="mt-3 text-sm">
            <Link href="/about-huspy" className="inline-flex items-center gap-2 font-semibold text-ink hover:text-maroon">
              In partnership with
              <img src="/images/logos/huspy.svg" alt="Huspy" className="h-4 w-auto" />
            </Link>
          </p>
          <div className="mt-8">
            <p className="eyebrow">Follow</p>
            <SocialIcons className="mt-4" />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 text-sm sm:grid-cols-3 lg:grid-cols-5">
          {footerNav.map((column) => (
            <div key={column.title}>
              <p className="eyebrow">{column.title}</p>
              <ul className="mt-4 space-y-2.5 text-ink-muted">
                {column.links.map((link) => (
                  <li key={link.href + link.label}>
                    <Link href={link.href} className="hover:text-ink">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="mx-auto mt-12 max-w-content space-y-2 px-5 text-xs text-ink-muted sm:px-8">
        <p>
          © {new Date().getFullYear()} {siteConfig.name}. Services in partnership with {siteConfig.company}.
        </p>
        <p>
          Educational content only. Not legal, tax, or financial advice. See{" "}
          <Link href="/disclaimer" className="underline-offset-2 hover:underline">
            Disclaimer
          </Link>
          .{" "}
          <CookieSettingsButton className="underline underline-offset-2 hover:text-ink" />
          {" · "}
          <Link href="/privacy" className="underline underline-offset-2 hover:text-ink">
            Privacy
          </Link>
          .
        </p>
      </div>
    </footer>
  );
}
