import type { Metadata } from "next";
import { AdminTitle, Empty, Table, td, th, shortDate, smallBtn } from "@/components/admin/ui";
import ActionButton from "@/components/admin/ActionButton";
import { removeSubscriber } from "@/app/actions/admin";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/data";

export const metadata: Metadata = { title: "Subscribers" };

export default function AdminSubscribers() {
  return <Subscribers />;
}

async function Subscribers() {
  await requireAdmin();
  const subs = await db.subscribers.list();
  return (
    <div>
      <AdminTitle
        title="Subscribers"
        sub="People who asked for emails about new sarees."
        action={
          subs.length ? (
            <a href="/api/admin/subscribers" className={smallBtn}>
              Download CSV
            </a>
          ) : undefined
        }
      />
      {subs.length ? (
        <Table>
          <thead>
            <tr>
              <th className={th}>Email</th>
              <th className={th}>Signed up from</th>
              <th className={th}>Date</th>
              <th className={th} />
            </tr>
          </thead>
          <tbody>
            {subs.map((s) => (
              <tr key={s.id}>
                <td className={td}>{s.email}</td>
                <td className={td}>{s.source}</td>
                <td className={td}>{shortDate(s.createdAt)}</td>
                <td className={`${td} text-right`}>
                  <ActionButton run={() => removeSubscriber(s.id)} confirmText={`Remove ${s.email}?`} className="text-[12px] text-muted underline">
                    Remove
                  </ActionButton>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      ) : (
        <Empty>No subscribers yet.</Empty>
      )}
    </div>
  );
}
