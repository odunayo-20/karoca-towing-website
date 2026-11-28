import type { Dictionary } from "../dictionary";

const pl: Dictionary = {
  meta: {
    title: "Surać Towing – holowanie i pomoc drogowa",
    description:
      "Holowanie i pomoc drogowa: holowanie pojazdu, uruchamianie na kable, wymiana opony, dostawa paliwa, otwieranie pojazdu i wydobywanie. Zadzwoń do nas.",
  },
  nav: {
    services: "Usługi",
    howItWorks: "Jak to działa",
    coverage: "Obszar działania",
    help: "Pomoc",
    about: "O nas",
  },
  header: {
    call: "Zadzwoń",
    languageLabel: "Wybierz język",
    mainNavLabel: "Nawigacja główna",
    menuLabel: "Menu",
    closeLabel: "Zamknij",
  },
  hero: {
    badge: "Czynni całą dobę",
    title: "Awaria na drodze? Zadzwoń do nas.",
    text: "Holowanie i pomoc drogowa o każdej porze. Zadzwoń, powiedz, gdzie jesteś i co się stało, a my wyślemy kierowcę.",
    callCta: "Zadzwoń teraz",
    servicesCta: "Nasze usługi",
    ready: {
      title: "Przygotuj przed rozmową",
      items: ["Gdzie jesteś", "Pojazd i numer rejestracyjny", "Co się stało"],
      helpLink: "Więcej wskazówek do rozmowy",
    },
  },
  services: {
    title: "Czym się zajmujemy",
    intro: "Od zwykłej awarii po pojazd utknięty poza drogą.",
    items: {
      towing: {
        title: "Holowanie pojazdu",
        text: "Transport do warsztatu lub pod wskazany adres.",
      },
      jumpStart: {
        title: "Uruchamianie na kable",
        text: "Uruchamiamy silnik, gdy akumulator jest rozładowany.",
      },
      tyreChange: {
        title: "Wymiana opony",
        text: "Zakładamy koło zapasowe, abyś mógł jechać dalej.",
      },
      fuel: {
        title: "Dostawa paliwa",
        text: "Dowozimy tyle paliwa, by dojechać do najbliższej stacji.",
      },
      lockout: {
        title: "Otwieranie pojazdu",
        text: "Otwieramy samochód, gdy klucze zostały w środku.",
      },
      recovery: {
        title: "Wydobywanie pojazdu",
        text: "Pojazdy utknięte w błocie, śniegu lub poza drogą.",
      },
    },
  },
  steps: {
    title: "Jak to działa",
    intro: "Trzy kroki, jeden telefon.",
    items: [
      {
        title: "Zadzwoń do nas",
        text: "Powiedz, gdzie jesteś i co się stało.",
      },
      {
        title: "Ustalamy szczegóły",
        text: "Potwierdzamy usługę i wysyłamy kierowcę na miejsce.",
      },
      {
        title: "Kierowca przyjeżdża",
        text: "Zabieramy pojazd i wieziemy go we wskazane miejsce.",
      },
    ],
    safety: {
      title: "W oczekiwaniu na pomoc",
      text: "Zostań w bezpiecznym miejscu, włącz światła awaryjne i ustaw trójkąt ostrzegawczy. Jeśli ktoś jest ranny, najpierw zadzwoń pod numer 112.",
    },
  },
  coverage: {
    title: "Gdzie działamy",
    text: "Obsługujemy {city} i okolice. Jeśli jesteś poza tym obszarem, zadzwoń – sprawdzimy, co możemy zrobić.",
    hoursTitle: "Godziny pracy",
    hoursText: "Codziennie, całą dobę.",
    phoneTitle: "Telefon",
  },
  cta: {
    title: "Potrzebujesz pomocy drogowej?",
    text: "Zadzwoń, a wyślemy kierowcę.",
  },
  servicesPage: {
    meta: {
      title: "Usługi – Surać Towing",
      description:
        "Holowanie, uruchamianie na kable, wymiana opony, dostawa paliwa, otwieranie pojazdu i wydobywanie. Zobacz, czym się zajmujemy, i zadzwoń.",
    },
    title: "Nasze usługi",
    intro:
      "Cokolwiek zatrzymało Twój pojazd, zadzwoń do nas. Oto w czym możemy pomóc.",
    indexLabel: "Usługi",
    allLink: "Wszystkie usługi w szczegółach",
    details: {
      towing:
        "Ładujemy Twój samochód, busa lub motocykl i zawozimy do warsztatu, do domu lub pod inny wskazany adres. Podaj nam cel, gdy zadzwonisz.",
      jumpStart:
        "Jeśli silnik nie odpala z powodu rozładowanego akumulatora, przyjeżdżamy i próbujemy go uruchomić na miejscu. Jeśli to nie pomoże, możemy odholować pojazd.",
      tyreChange:
        "Zakładamy koło zapasowe przy drodze. Jeśli nie masz zapasu lub jest uszkodzony, zawieziemy pojazd do wulkanizatora.",
      fuel: "Skończyło się paliwo? Przywozimy tyle, by dojechać do najbliższej stacji. Powiedz nam, czy pojazd jeździ na benzynę, czy na olej napędowy.",
      lockout:
        "Klucze zostały w środku lub zginęły? Otwieramy pojazd ostrożnie. Możemy poprosić o potwierdzenie, że pojazd należy do Ciebie.",
      recovery:
        "Utknąłeś w błocie, śniegu, rowie lub poza drogą? Wyciągamy pojazd na twarde podłoże i w razie potrzeby odholowujemy.",
    },
    pricing: {
      title: "Jak ustalamy cenę",
      text: "Każda interwencja jest inna, więc cena zależy od sytuacji. Zadzwoń, a podamy cenę dla Twojego przypadku.",
      factors: [
        { title: "Odległość", text: "Od Twojej lokalizacji do celu." },
        { title: "Rodzaj pojazdu", text: "Samochód osobowy, bus, motocykl lub ciężarówka." },
        { title: "Pora", text: "Kiedy potrzebujesz pomocy: w dzień, w nocy lub w święto." },
        { title: "Sprzęt", text: "Czy potrzebna jest wyciągarka lub inny specjalny sprzęt." },
      ],
    },
  },
  helpPage: {
    meta: {
      title: "Pomoc – Surać Towing",
      description:
        "Co nam powiedzieć, gdy dzwonisz, odpowiedzi na częste pytania i jak się z nami skontaktować o każdej porze.",
    },
    title: "Pomoc i kontakt",
    intro:
      "Najszybciej uzyskasz pomoc, dzwoniąc do nas. Te odpowiedzi dotyczą najczęstszych pytań.",
    checklist: {
      title: "Co nam powiedzieć, gdy dzwonisz",
      intro: "Przygotowanie tych informacji oszczędza czas.",
      items: [
        "Gdzie jesteś: adres, nazwa drogi, kilometr lub pobliski punkt orientacyjny.",
        "Twój pojazd: marka, model, kolor i numer rejestracyjny.",
        "Co się stało: nie odpala, wypadek, przebita opona, brak paliwa, zatrzaśnięte klucze lub utknięcie.",
        "Dokąd zawieźć pojazd: do warsztatu, do domu lub pod inny adres.",
        "Numer telefonu, pod którym możemy się z Tobą skontaktować.",
      ],
    },
    faq: {
      title: "Częste pytania",
      cost: {
        question: "Ile to będzie kosztować?",
        answer:
          "Cena zależy od odległości, pojazdu, pory i ewentualnego specjalnego sprzętu. Zadzwoń, a podamy cenę dla Twojego przypadku.",
      },
      arrival: {
        question: "Jak szybko do mnie dojedziecie?",
        answer:
          "To zależy od tego, gdzie jesteś, i od ruchu. Gdy zadzwonisz, powiemy, kiedy mniej więcej przyjedzie kierowca.",
      },
      forSomeoneElse: {
        question: "Czy mogę zadzwonić w imieniu kogoś innego?",
        answer:
          "Tak. Powiedz nam dokładnie, gdzie jest pojazd, i podaj numer telefonu osoby, która przy nim czeka.",
      },
      waitingQuestion: "Co robić w oczekiwaniu na pomoc?",
      areaQuestion: "Czy działacie w mojej okolicy?",
    },
  },
  aboutPage: {
    meta: {
      title: "O nas – Surać Towing",
      description:
        "Kim jesteśmy i jak pracujemy: Surać Towing, holowanie i pomoc drogowa.",
    },
    title: "O nas",
    intro: "Gdy Twój pojazd stanie, uruchomimy go albo zawieziemy tam, gdzie trzeba.",
    who: {
      title: "Kim jesteśmy",
      paragraphs: [
        "Surać Towing to firma zajmująca się holowaniem i pomocą drogową. Pomagamy przy awariach, wypadkach, przebitych oponach, pustych bakach, zatrzaśniętych kluczach i pojazdach, które utknęły poza drogą.",
        "Nasze podejście jest proste: odbieramy telefon, jasno mówimy, co zrobimy i ile to będzie kosztować, i przyjeżdżamy do Ciebie.",
      ],
    },
    principles: {
      title: "Na co możesz liczyć",
      intro: "Nasze zobowiązania przy każdym telefonie.",
      items: {
        available: {
        title: "Dostępni całą dobę",
        text: "Awarie nie trzymają się godzin pracy. Możesz dzwonić w dzień i w nocy, w weekendy i święta.",
      },
        price: {
        title: "Cena przed rozpoczęciem",
        text: "Zanim wyruszymy, powiemy Ci, ile będzie kosztować usługa.",
      },
        care: {
        title: "Dbałość o Twój pojazd",
        text: "Traktujemy Twój pojazd jak własny, od załadunku po przekazanie.",
      },
        communication: {
        title: "Jasna komunikacja",
        text: "Mówimy, co zrobimy i mniej więcej kiedy przyjedziemy, bez mglistych obietnic.",
      },
      },
    },
    servicesLink: "Zobacz wszystkie usługi",
  },
  footer: {
    rights: "Wszelkie prawa zastrzeżone.",
    languages: "Język",
  },
};

export default pl;
