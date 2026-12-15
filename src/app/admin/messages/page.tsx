import type { Metadata } from "next";
import { AdminTitle, Empty, dateTime, smallBtn } from "@/components/admin/ui";
import ActionButton from "@/components/admin/ActionButton";
import { setMessageStatus } from "@/app/actions/admin";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/data";

export const metadata: Metadata = { title: "Messages" };

export default function AdminMessages() {
  return <Messages />;
}

async function Messages() {
  await requireAdmin();
  const messages = await db.messages.list();
  return (
    <div>
      <AdminTitle title="Messages" sub="From the contact form. Reply by email, then mark it replied." />
      {messages.length ? (
        <ul className="flex flex-col gap-4">
          {messages.map((m) => (
            <li key={m.id} className={`rounded-2xl border p-5 ${m.status === "new" ? "border-gold/60 bg-gold/8" : "border-ink/12 bg-white/60"}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex flex-col gap-0.5">
                  <p className="text-[15px] text-ink">
                    {m.name} · {m.topic}
                    {m.orderNumber && ` · ${m.orderNumber}`}
                  </p>
                  <p className="text-[12px] text-muted">
                    {m.email}
                    {m.phone && ` · ${m.phone}`} · {dateTime(m.createdAt)}
                  </p>
                </div>
                <div className="flex gap-2">
                  <a
                    href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.topic}`)}`}
                    className={smallBtn}
                  >
                    Reply
                  </a>
                  <ActionButton run={() => setMessageStatus(m.id, m.status === "new" ? "replied" : "new")} className={smallBtn}>
                    {m.status === "new" ? "Mark replied" : "Mark new"}
                  </ActionButton>
                </div>
              </div>
              <p className="mt-3 whitespace-pre-wrap text-[14px] leading-[1.6] text-ink">{m.message}</p>
            </li>
          ))}
        </ul>
      ) : (
        <Empty>No messages yet.</Empty>
      )}
    </div>
  );
}
