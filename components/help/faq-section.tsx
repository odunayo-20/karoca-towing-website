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
      <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:py-20">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
          {faq.title}
        </h2>
        <Accordion className="mt-8 border-y border-border">
          {items.map((item) => (
            <AccordionItem key={item.question}>
              <AccordionTrigger className="min-h-14 items-center py-4 text-lg font-semibold">
                {item.question}
              </AccordionTrigger>
              {/* hiddenUntilFound keeps answers in the HTML and lets find-in-page open them. */}
              <AccordionContent
                hiddenUntilFound
                className="pb-5 text-base leading-relaxed text-muted-foreground">
                {item.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
