import type { Metadata } from "next";
import { AdminTitle, Empty, Table, td, th, dateTime, smallBtn } from "@/components/admin/ui";
import ActionButton from "@/components/admin/ActionButton";
import { setBookingStatus } from "@/app/actions/admin";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/data";

export const metadata: Metadata = { title: "Studio visits" };

const label = { new: "To confirm", confirmed: "Confirmed", done: "Done", cancelled: "Cancelled" } as const;

export default function AdminBookings() {
  return <Bookings />;
}

async function Bookings() {
  await requireAdmin();
  const bookings = await db.bookings.list();
  return (
    <div>
      <AdminTitle title="Studio visits" sub="Confirming a visit emails the customer (if they gave an email). Message them on WhatsApp too." />
      {bookings.length ? (
        <Table>
          <thead>
            <tr>
              <th className={th}>Visit</th>
              <th className={th}>Who</th>
              <th className={th}>Occasion</th>
              <th className={th}>Status</th>
              <th className={th} />
            </tr>
          </thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b.id}>
                <td className={td}>
                  {new Date(`${b.date}T00:00:00`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })} · {b.time}
                  <span className="block text-[12px] text-muted">Asked {dateTime(b.createdAt)}</span>
                </td>
                <td className={td}>
                  {b.name} · {b.guests}
                  <span className="block text-[12px] text-muted">
                    <a href={`https://wa.me/${b.phone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer" className="underline">
                      {b.phone}
                    </a>
                    {b.email && ` · ${b.email}`}
                  </span>
                </td>
                <td className={td}>{b.reason}</td>
                <td className={td}>{label[b.status]}</td>
                <td className={`${td} whitespace-nowrap text-right`}>
                  <span className="inline-flex gap-2">
                    {b.status === "new" && (
                      <ActionButton run={() => setBookingStatus(b.id, "confirmed")} className={smallBtn}>
                        Confirm
                      </ActionButton>
                    )}
                    {b.status === "confirmed" && (
                      <ActionButton run={() => setBookingStatus(b.id, "done")} className={smallBtn}>
                        Mark done
                      </ActionButton>
                    )}
                    {(b.status === "new" || b.status === "confirmed") && (
                      <ActionButton run={() => setBookingStatus(b.id, "cancelled")} className={smallBtn}>
                        Cancel
                      </ActionButton>
                    )}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      ) : (
        <Empty>No visit requests yet.</Empty>
      )}
    </div>
  );
}
