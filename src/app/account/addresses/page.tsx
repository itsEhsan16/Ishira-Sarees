import type { Metadata } from "next";
import AccountShell from "@/components/account/AccountShell";
import AddressBook from "@/components/account/AddressBook";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/data";

export const metadata: Metadata = { title: "Addresses | Ishira", robots: { index: false } };

export default function AddressesPage() {
  return (
    <AccountShell title="Addresses" active="/account/addresses" intro="Saved addresses fill in at checkout.">
      <Addresses />
    </AccountShell>
  );
}

async function Addresses() {
  const user = await requireUser("/account/addresses");
  return <AddressBook addresses={await db.addresses.list(user.id)} />;
}
