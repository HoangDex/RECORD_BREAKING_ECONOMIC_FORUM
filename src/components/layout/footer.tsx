"use client";

import Link from "@/components/ui/app-link";
import { HefIcon } from "@/components/icons";
import { Mail, MapPin, Phone } from "lucide-react";
import { BrandLogo } from "@/components/icons";
import { TranslatedText } from "@/features/i18n/client";
import type { SiteSettings } from "@/features/site-settings/types/site-settings.types";
import { contactFormAnchor, contactRequestEvent } from "@/features/contact/data/contact-request-types";

export function Footer({ settings: { brand, footer } }: { settings: SiteSettings }) {
  return (
    <footer className="border-t border-brand-divider bg-linear-to-b from-background to-brand-footer text-foreground">
      <div className="mx-auto w-full max-w-[1840px] px-4 py-14 sm:px-8 lg:px-12 xl:px-16 2xl:max-w-[1920px] 2xl:px-24">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-5">
          <div className="space-y-4">
            <BrandLogo size="md" href="/" brand={brand} />
            <p className="max-w-sm text-xs leading-relaxed text-muted-foreground">
              {brand.slogan && (
                <>
                  <TranslatedText>{brand.slogan}</TranslatedText>.{" "}
                </>
              )}
              <TranslatedText>{footer.description}</TranslatedText>
            </p>
            <address className="space-y-1.5 pt-1 text-xs text-muted-foreground not-italic">
              {footer.address && (
                <p className="flex items-start gap-1.5">
                  <MapPin className="mt-0.5 size-3.5 shrink-0 text-hef-gold" aria-hidden />
                  <TranslatedText>{footer.address}</TranslatedText>
                </p>
              )}
              {footer.email && (
                <a
                  href={"mailto:" + footer.email}
                  className="flex items-center gap-1.5 hover:underline"
                >
                  <Mail className="size-3.5 shrink-0 text-hef-gold" aria-hidden />
                  {footer.email}
                </a>
              )}
              {footer.phone && (
                <a
                  href={"tel:" + footer.phone.replace(/[^+0-9]/g, "")}
                  className="flex items-center gap-1.5 hover:underline"
                >
                  <Phone className="size-3.5 shrink-0 text-hef-gold" aria-hidden />
                  {footer.phone}
                </a>
              )}
            </address>
          </div>

          {footer.groups.map((group, index) => (
            <div key={index} className="space-y-3">
              <h2 className="text-xs font-bold tracking-wider text-brand-primary-text uppercase">
                <TranslatedText>{group.title}</TranslatedText>
              </h2>
              <ul className="space-y-2 text-xs font-medium text-muted-foreground">
                {group.links.map((link, position) => (
                  <li key={position}>
                    <Link
                      href={link.href}
                      className="transition-colors hover:text-brand-primary-text"
                      onNavigate={() => {
                        if (!link.href.startsWith("/contact?")) return;
                        const target = new URL(link.href, window.location.origin);
                        if (
                          window.location.pathname === target.pathname &&
                          window.location.search === target.search &&
                          target.hash === `#${contactFormAnchor}`
                        ) {
                          window.dispatchEvent(new Event(contactRequestEvent));
                        }
                      }}
                    >
                      {link.icon && <HefIcon name={link.icon} size="xs" className="mr-1 inline-block align-text-bottom" aria-hidden />}
                  <TranslatedText>{link.title}</TranslatedText>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-brand-highlight/40 pt-6 text-xs text-brand-support-text sm:flex-row">
          <TranslatedText>{footer.copyright}</TranslatedText>
          <span className="font-serif text-hef-gold italic">
            <TranslatedText>{brand.slogan}</TranslatedText>
          </span>
        </div>
      </div>
    </footer>
  );
}
