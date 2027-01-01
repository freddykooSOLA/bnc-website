import Image from "next/image";
import Link from "next/link";

export type RailCard = {
  id: string;
  title: string;
  meta?: string;
  price?: string;
  href: string;
  image?: string;
};

/** 一層一類目橫滑：常態露 3 卡（App 殼） */
export default function CatalogRail({
  label,
  subtitle,
  href,
  color,
  items,
  allLabel = "全部 >",
}: {
  label: string;
  subtitle?: string;
  href: string;
  color: string;
  items: RailCard[];
  allLabel?: string;
}) {
  if (items.length === 0) return null;
  return (
    <section className="bnc-rail">
      <div className="bnc-rail-head">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="bnc-rail-bar" style={{ background: color }} aria-hidden />
            <h2 className="font-heading text-lg font-semibold text-[#082a2c]">{label}</h2>
          </div>
          {subtitle ? <p className="mt-0.5 pl-3 text-sm font-medium" style={{ color }}>{subtitle}</p> : null}
        </div>
        <Link href={href} className="shrink-0 text-sm font-semibold text-[#082a2c] underline-offset-2 hover:underline hover:text-[#b86308]">
          {allLabel}
        </Link>
      </div>
      <div className="bnc-rail-track">
        {items.map((item) => (
          <Link key={item.id} href={item.href} className="bnc-rail-card">
            <span className="bnc-rail-thumb" style={{ background: color }}>
              {item.image ? (
                <Image src={item.image} alt="" fill sizes="33vw" className="object-cover" />
              ) : null}
            </span>
            <span className="bnc-rail-name">{item.title}</span>
            {item.meta ? <span className="bnc-rail-meta">{item.meta}</span> : null}
            {item.price ? <span className="bnc-rail-price" style={{ color }}>{item.price}</span> : null}
          </Link>
        ))}
      </div>
    </section>
  );
}
