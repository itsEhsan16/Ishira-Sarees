import { STUDIO } from "@/content/pages";
import { WHATSAPP } from "@/content/product";
import { WHATSAPP_DISPLAY } from "@/content/bag";

/** Studio address, hours and ways to reach us (Contact and Draping studio). */
export default function StudioInfo({ className = "" }: { className?: string }) {
  const item = "flex flex-col gap-1.5";
  const label = "t-label text-gold";
  const text = "text-[15px] leading-[1.4] tracking-[0.01em] text-ink";
  const link = `${text} underline decoration-ink/30 underline-offset-4 hover:text-primary hover:decoration-primary`;
  return (
    <dl className={`grid gap-8 sm:grid-cols-2 lg:grid-cols-1 ${className}`}>
      <div className={item}>
        <dt className={label}>WhatsApp</dt>
        <dd>
          <a href={WHATSAPP} target="_blank" rel="noreferrer" className={link}>
            {WHATSAPP_DISPLAY}
          </a>
          <p className="mt-1 text-[13px] text-muted">The quickest way to reach us</p>
        </dd>
      </div>
      <div className={item}>
        <dt className={label}>Email</dt>
        <dd>
          <a href={`mailto:${STUDIO.email}`} className={link}>
            {STUDIO.email}
          </a>
        </dd>
      </div>
      <div className={item}>
        <dt className={label}>Studio</dt>
        <dd className={text}>
          {STUDIO.address.map((l) => (
            <span key={l} className="block">
              {l}
            </span>
          ))}
        </dd>
      </div>
      <div className={item}>
        <dt className={label}>Opening hours</dt>
        <dd className={text}>
          {STUDIO.hours.map((h) => (
            <span key={h.days} className="block">
              {h.days}: {h.time}
            </span>
          ))}
        </dd>
      </div>
    </dl>
  );
}
