import type { Metadata } from "next";
import AccountShell from "@/components/account/AccountShell";
import { PasswordForm, ProfileForm } from "@/components/account/ProfileForms";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Profile | Ishira", robots: { index: false } };

export default function ProfilePage() {
  return (
    <AccountShell title="Profile" active="/account/profile">
      <Profile />
    </AccountShell>
  );
}

async function Profile() {
  const user = await requireUser("/account/profile");
  return (
    <div className="flex max-w-[640px] flex-col gap-12">
      <section className="flex flex-col gap-5" aria-labelledby="details">
        <h2 id="details" className="font-serif text-[24px] text-ink">
          Your details
        </h2>
        <ProfileForm user={{ firstName: user.firstName, lastName: user.lastName, phone: user.phone, email: user.email, newsletter: user.newsletter }} />
      </section>
      <section className="flex flex-col gap-5" aria-labelledby="password">
        <h2 id="password" className="font-serif text-[24px] text-ink">
          Password
        </h2>
        <PasswordForm />
      </section>
    </div>
  );
}
