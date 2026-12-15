import type { FormState } from "@/app/actions/account";

/** The error box at the top of a form: the message and each field problem. */
export default function FormError({ state }: { state: FormState }) {
  if (!state?.error) return null;
  const fields = Object.values(state.fields ?? {}).filter((v) => v !== state.error);
  return (
    <div role="alert" className="rounded-xl border border-oxblood/40 bg-oxblood/5 px-4 py-3 text-[13px] leading-[1.5] text-oxblood">
      <p>{state.error}</p>
      {fields.length > 0 && (
        <ul className="mt-1 list-disc pl-5">
          {fields.map((v) => (
            <li key={v}>{v}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
