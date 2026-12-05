import type { Metadata } from "next";
import Image from "next/image";
import PageMotion from "@/components/motion/PageMotion";
import Nav from "@/components/home/Nav";
import Footer from "@/components/home/Footer";
import AuthForm from "@/components/account/AuthForm";

export const metadata: Metadata = {
  title: "Create an account | Ishira",
  robots: { index: false },
};

export default function RegisterPage() {
  return (
    <PageMotion>
      <Nav tagline={false} />
      <main className="container-x grid gap-10 py-section md:grid-cols-2 md:items-center md:gap-[clamp(40px,6vw,96px)]">
        <div data-clip className="relative hidden aspect-[4/5] overflow-hidden rounded-2xl md:block">
          <Image src="/images/collection-soft-silk.jpg" alt="" fill priority sizes="50vw" className="object-cover" />
        </div>
        <div className="mx-auto w-full max-w-[480px]">
          <AuthForm mode="register" />
        </div>
      </main>
      <Footer />
    </PageMotion>
  );
}
