import { Container } from "./Container";

/** Dark title band used at the top of inner website pages. */
export function PageHero({ eyebrow, title, children }: { eyebrow: string; title: string; children: React.ReactNode }) {
  return (
    <div className="bg-ink text-white">
      <Container className="flex flex-col gap-3 py-14">
        <span className="font-semibold text-accent">{eyebrow}</span>
        <h1 className="text-[34px] leading-[1.2] sm:text-[46px]">{title}</h1>
        <p className="m-0 max-w-[720px] text-lg leading-relaxed text-on-dark">{children}</p>
      </Container>
    </div>
  );
}
