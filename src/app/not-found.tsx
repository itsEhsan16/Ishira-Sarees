import Image from "@/components/ui/SmartImage";
import Link from "next/link";
import PageMotion from "@/components/motion/PageMotion";
import Nav from "@/components/home/Nav";
import Footer from "@/components/home/Footer";
import { outlineBtnSm, primaryBtnSm } from "@/components/ui/form";

export default function NotFound() {
  return (
    <PageMotion>
      <Nav tagline={false} />
      <main className="container-x flex min-h-[70vh] flex-col items-center justify-center gap-[18px] py-24 text-center">
        <div className="relative size-[110px]">
          <Image src="/images/collections/peacock-medallion.png" alt="" fill sizes="110px" className="object-contain" />
        </div>
        <p className="t-label text-gold">Page not found</p>
        <h1 className="font-display text-[clamp(40px,4vw,56px)] leading-none text-ink">We couldn&apos;t find that page</h1>
        <p className="t-body-l max-w-[520px] text-muted">It may have moved, or the saree may have found its home.</p>
        <div className="flex flex-wrap justify-center gap-3.5">
          <Link href="/shop" className={primaryBtnSm}>
            Shop sarees
          </Link>
          <Link href="/" className={outlineBtnSm}>
            Home
          </Link>
        </div>
      </main>
      <Footer />
    </PageMotion>
  );
}
