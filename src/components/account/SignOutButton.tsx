"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { signOut } from "@/app/actions/account";
import { useBag } from "@/components/bag/BagProvider";

export default function SignOutButton({ className = "" }: { className?: string }) {
  const router = useRouter();
  const { forget } = useBag();
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      className={className}
      onClick={() =>
        start(async () => {
          await signOut();
          forget(); // the bag stays with the account, not this browser
          router.push("/");
          router.refresh();
        })
      }
    >
      {pending ? "Signing out…" : "Sign out"}
    </button>
  );
}
