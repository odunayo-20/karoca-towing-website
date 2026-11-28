import { CallButton } from "@/components/call-button";
import { business } from "@/lib/business";

interface PageIntroProps {
  title: string;
  intro: string;
  callLabel: string;
}

/** Dark heading band used at the top of inner pages, with the call action. */
export function PageIntro({ title, intro, callLabel }: PageIntroProps) {
  return (
    <section className="bg-ink text-ink-foreground">
      <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-4 py-12 sm:px-6 lg:py-16">
        <h1 className="text-4xl leading-[1.05] font-bold tracking-tight sm:text-5xl">
          {title}
        </h1>
        <p className="max-w-xl text-lg leading-relaxed text-ink-muted">
          {intro}
        </p>
        <CallButton prominent size="xl" className="w-full sm:w-auto">
          {callLabel}
          <span className="font-bold">{business.phone.display}</span>
        </CallButton>
      </div>
      <div className="hazard-stripe h-2" aria-hidden="true" />
    </section>
  );
}
