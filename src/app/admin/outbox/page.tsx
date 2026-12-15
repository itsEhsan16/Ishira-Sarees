import type { Metadata } from "next";
import { AdminTitle, Empty, dateTime } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/data";

export const metadata: Metadata = { title: "Sent emails" };

export default function AdminOutbox() {
  return <Outbox />;
}

async function Outbox() {
  await requireAdmin();
  const mails = await db.outbox.list();
  return (
    <div>
      <AdminTitle
        title="Sent emails"
        sub={
          process.env.RESEND_API_KEY
            ? "A copy of the last 300 emails the site sent."
            : "Email sending isn't connected yet, so nothing leaves the site. Every email it would send is kept here (the last 300). Password reset links work from here."
        }
      />
      {mails.length ? (
        <ul className="flex flex-col gap-3">
          {mails.map((m) => (
            <li key={m.id}>
              <details className="rounded-2xl border border-ink/12 bg-white/60 px-5 py-3">
                <summary className="flex cursor-pointer flex-wrap items-baseline justify-between gap-2 text-[14px]">
                  <span className="text-ink">{m.subject}</span>
                  <span className="text-[12px] text-muted">
                    To {m.to} · {m.kind} · {dateTime(m.createdAt)}
                  </span>
                </summary>
                <iframe title={m.subject} srcDoc={m.html} sandbox="allow-popups allow-popups-to-escape-sandbox" className="mt-4 h-[560px] w-full rounded-lg border border-ink/10 bg-white" />
              </details>
            </li>
          ))}
        </ul>
      ) : (
        <Empty>No emails yet.</Empty>
      )}
    </div>
  );
}
