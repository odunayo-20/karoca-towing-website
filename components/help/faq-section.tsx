import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { business } from "@/lib/business";
import type { Dictionary } from "@/lib/i18n/dictionary";

export function FaqSection({ dictionary }: { dictionary: Dictionary }) {
  const { faq } = dictionary.helpPage;
  const items = [
    faq.cost,
    faq.arrival,
    { question: faq.waitingQuestion, answer: dictionary.steps.safety.text },
    faq.forSomeoneElse,
    {
      question: faq.areaQuestion,
      answer: dictionary.coverage.text.replace("{city}", business.city),
    },
  ];

  return (
    <section className="bg-background">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_1.6fr] lg:gap-20 lg:py-24">
        <h2 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
          {faq.title}
        </h2>

        <Accordion className="gap-3">
          {items.map((item) => (
            <AccordionItem
              key={item.question}
              className="rounded-2xl border border-ink/15 bg-muted px-5 not-last:border-b"
            >
              <AccordionTrigger className="min-h-16 items-center gap-4 py-4 font-sans text-lg font-semibold not-italic hover:no-underline">
                {item.question}
              </AccordionTrigger>
              {/* hiddenUntilFound keeps answers in the HTML and lets find-in-page open them. */}
              <AccordionContent
                hiddenUntilFound
                className="pb-5 text-base leading-relaxed text-muted-foreground"
              >
                {item.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
