import Image from "next/image";

type PageBackdropProps = {
  /** Stronger wash for denser content pages */
  tone?: "soft" | "strong";
};

export default function PageBackdrop({ tone = "soft" }: PageBackdropProps) {
  const wash =
    tone === "strong"
      ? "linear-gradient(180deg, rgb(243 247 251 / 0.2) 0%, rgb(243 247 251 / 0.42) 55%, rgb(243 247 251 / 0.62) 100%)"
      : "linear-gradient(180deg, rgb(243 247 251 / 0.12) 0%, rgb(243 247 251 / 0.28) 50%, rgb(243 247 251 / 0.5) 100%)";

  const washDark =
    tone === "strong"
      ? "linear-gradient(180deg, rgb(13 21 32 / 0.35) 0%, rgb(13 21 32 / 0.55) 55%, rgb(13 21 32 / 0.72) 100%)"
      : "linear-gradient(180deg, rgb(13 21 32 / 0.25) 0%, rgb(13 21 32 / 0.4) 50%, rgb(13 21 32 / 0.6) 100%)";

  return (
    <div className="absolute inset-0 -z-10 overflow-hidden" aria-hidden>
      <Image
        src="/images/scroll-dreamscape.png"
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover object-center"
      />
      <div className="absolute inset-0 dark:hidden" style={{ background: wash }} />
      <div
        className="absolute inset-0 hidden dark:block"
        style={{ background: washDark }}
      />
    </div>
  );
}
