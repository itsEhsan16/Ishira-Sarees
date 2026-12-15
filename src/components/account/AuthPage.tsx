import Image from "@/components/ui/SmartImage";
import { Suspense, type ReactNode } from "react";
import PageMotion from "@/components/motion/PageMotion";
import Nav from "@/components/home/Nav";
import Footer from "@/components/home/Footer";

/** Photo on the left, a form card on the right (sign in, register, password reset). */
export default function AuthPage({ children }: { children: ReactNode }) {
  return (
    <PageMotion>
      <Nav tagline={false} />
      <main className="container-x grid gap-10 py-section md:grid-cols-2 md:items-center md:gap-[clamp(40px,6vw,96px)]">
        <div data-clip className="relative hidden aspect-[4/5] overflow-hidden rounded-2xl md:block">
          <Image src="/images/product-1.jpg" alt="" fill priority sizes="50vw" className="object-cover" />
        </div>
        <div className="mx-auto w-full max-w-[480px]">
          <Suspense fallback={<div className="h-[480px] rounded-2xl bg-sand/35" aria-busy="true" />}>{children}</Suspense>
        </div>
      </main>
      <Footer />
    </PageMotion>
  );
}
