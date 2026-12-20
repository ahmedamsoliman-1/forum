import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { SiteHeader } from "@/components/site-header";
import { PlatformRail } from "@/components/platform-rail";
import { MobileTabBar } from "@/components/mobile-tab-bar";
import { SiteFooter } from "@/components/site-footer";
import { AmbientBackground } from "@/components/motion/ambient-background";
import { PageTransition } from "@/components/motion/page-transition";
import { getSessionUser } from "@/lib/auth";
import { roleFor } from "@/lib/repo";
import { appName, appUrl } from "@/lib/env";
import "./globals.css";

export function generateMetadata(): Metadata {
  const name = appName();
  const url = appUrl();
  return {
    metadataBase: new URL(url),
    title: {
      default: `${name} — discover, ask, get answers`,
      template: `%s · ${name}`,
    },
    description:
      "One place for every product: browse the catalog, ask questions, and get answers from the community and the people who build it.",
    applicationName: name,
    openGraph: {
      type: "website",
      url,
      siteName: name,
      title: `${name} — the front door to everything I build`,
      description:
        "Discover the products, ask anything, get answers from the community and the maintainer.",
    },
    twitter: { card: "summary_large_image" },
    robots: { index: true, follow: true },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#eef1f8" },
    { media: "(prefers-color-scheme: dark)", color: "#060810" },
  ],
  width: "device-width",
  initialScale: 1,
};

// Dark is the native mode: only an explicit saved choice forces light.
const themeScript = `(function(){var el=document.documentElement;el.classList.add('js');try{var t=localStorage.getItem('forum-theme');var d=t?t==='dark':true;if(d)el.classList.add('dark');else el.classList.remove('dark');}catch(e){el.classList.add('dark');}})();`;

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const name = appName();
  const user = await getSessionUser();
  const role = user ? await roleFor(user.email) : "member";

  return (
    <html
      lang="en"
      className={`${GeistSans.variable} ${GeistMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <noscript>
          <style>{`.reveal,.reveal-item{opacity:1!important;transform:none!important;transition:none!important}`}</style>
        </noscript>
      </head>
      <body>
        <AmbientBackground />
        <div className="relative flex min-h-screen flex-col">
          <SiteHeader appName={name} signedIn={Boolean(user)} />
          <div className="shell flex w-full flex-1 items-start gap-0 lg:gap-8">
            <PlatformRail role={role} />
            <div className="min-w-0 flex-1 pb-24 md:pb-6">
              <PageTransition>{children}</PageTransition>
            </div>
          </div>
          <SiteFooter appName={name} />
          <MobileTabBar />
        </div>
      </body>
    </html>
  );
}
