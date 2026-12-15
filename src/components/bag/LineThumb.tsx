import Image from "@/components/ui/SmartImage";
import type { BagLine } from "@/content/bag";
import { MaskIcon } from "@/components/ui/primitives";

/** A bag line's picture: the saree photo, or the gift icon for a gift card. */
export default function LineThumb({ line, className, sizes }: { line: Pick<BagLine, "image">; className: string; sizes: string }) {
  return (
    <div className={`relative shrink-0 overflow-hidden rounded-lg bg-sand ${className}`}>
      {line.image ? (
        <Image src={line.image} alt="" fill sizes={sizes} className="object-cover" />
      ) : (
        <span className="absolute inset-0 grid place-items-center bg-sand/60 text-primary">
          <MaskIcon src="/icons/gift.svg" size={34} />
        </span>
      )}
    </div>
  );
}
