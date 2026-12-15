import type { Metadata } from "next";
import { getPublicSiteSettings } from "@/features/site-settings/services/site-settings.service";
import { LoginForm } from "@/features/auth";

export async function generateMetadata(): Promise<Metadata> {
  const { brand } = await getPublicSiteSettings();
  return {
    title: `Đăng nhập CMS ${brand.shortName}`,
    description: `Đăng nhập để quản lý nội dung ${brand.subtitle}`,
  };
}

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative Heritage Motif Background */}
      <div className="absolute inset-0 pointer-events-none opacity-5">
        <svg
          className="w-full h-full"
          xmlns="http://www.w3.org/2000/svg"
          width="100%"
          height="100%"
          viewBox="0 0 800 800"
        >
          <circle cx="400" cy="400" r="300" stroke="var(--primary)" strokeWidth="2" fill="none" />
          <circle cx="400" cy="400" r="240" stroke="var(--accent)" strokeWidth="1.5" fill="none" />
          <circle cx="400" cy="400" r="180" stroke="var(--primary)" strokeWidth="1" fill="none" />
          <circle cx="400" cy="400" r="100" stroke="var(--accent)" strokeWidth="2" fill="none" />
          {Array.from({ length: 12 }).map((_, i) => (
            <line
              key={i}
              x1="400"
              y1="400"
              x2={400 + 350 * Math.cos((i * 30 * Math.PI) / 180)}
              y2={400 + 350 * Math.sin((i * 30 * Math.PI) / 180)}
              stroke="var(--accent)"
              strokeWidth="1"
            />
          ))}
        </svg>
      </div>

      <div className="relative z-10 w-full max-w-lg py-8">
        <LoginForm />
      </div>
    </div>
  );
}
