import { defaultLocale, isLocale, type Locale } from "./config";

/**
 * Text for the not-found and error screens.
 *
 * Kept apart from the main dictionaries because these screens are Client
 * Components that receive no props from the server: importing every full
 * dictionary here would ship all of them to the browser.
 * `call` repeats each dictionary's `hero.callCta`.
 */
interface StatusMessages {
  call: string;
  home: string;
  notFound: { title: string; text: string };
  error: { title: string; text: string; retry: string };
}

const statusMessages: Record<Locale, StatusMessages> = {
  hr: {
    call: "Nazovite odmah",
    home: "Na početnu stranicu",
    notFound: {
      title: "Stranica nije pronađena",
      text: "Ova stranica ne postoji ili je premještena. Ako vam treba pomoć na cesti, nazovite nas.",
    },
    error: {
      title: "Nešto je pošlo po zlu",
      text: "Stranicu nije moguće učitati. Pokušajte ponovno ili nas nazovite ako vam treba pomoć na cesti.",
      retry: "Pokušaj ponovno",
    },
  },
  en: {
    call: "Call now",
    home: "Go to the home page",
    notFound: {
      title: "Page not found",
      text: "This page doesn’t exist or has moved. If you need help on the road, call us.",
    },
    error: {
      title: "Something went wrong",
      text: "The page could not load. Try again, or call us if you need help on the road.",
      retry: "Try again",
    },
  },
  de: {
    call: "Jetzt anrufen",
    home: "Zur Startseite",
    notFound: {
      title: "Seite nicht gefunden",
      text: "Diese Seite existiert nicht oder wurde verschoben. Wenn Sie Hilfe auf der Straße brauchen, rufen Sie uns an.",
    },
    error: {
      title: "Etwas ist schiefgelaufen",
      text: "Die Seite konnte nicht geladen werden. Versuchen Sie es erneut oder rufen Sie uns an, wenn Sie Hilfe auf der Straße brauchen.",
      retry: "Erneut versuchen",
    },
  },
  it: {
    call: "Chiama ora",
    home: "Vai alla home page",
    notFound: {
      title: "Pagina non trovata",
      text: "Questa pagina non esiste o è stata spostata. Se hai bisogno di aiuto su strada, chiamaci.",
    },
    error: {
      title: "Qualcosa è andato storto",
      text: "Impossibile caricare la pagina. Riprova o chiamaci se hai bisogno di aiuto su strada.",
      retry: "Riprova",
    },
  },
  cs: {
    call: "Zavolat hned",
    home: "Na úvodní stránku",
    notFound: {
      title: "Stránka nenalezena",
      text: "Tato stránka neexistuje nebo byla přesunuta. Pokud potřebujete pomoc na silnici, zavolejte nám.",
    },
    error: {
      title: "Něco se pokazilo",
      text: "Stránku se nepodařilo načíst. Zkuste to znovu, nebo nám zavolejte, pokud potřebujete pomoc na silnici.",
      retry: "Zkusit znovu",
    },
  },
  pl: {
    call: "Zadzwoń teraz",
    home: "Przejdź do strony głównej",
    notFound: {
      title: "Nie znaleziono strony",
      text: "Ta strona nie istnieje lub została przeniesiona. Jeśli potrzebujesz pomocy na drodze, zadzwoń do nas.",
    },
    error: {
      title: "Coś poszło nie tak",
      text: "Nie udało się załadować strony. Spróbuj ponownie lub zadzwoń do nas, jeśli potrzebujesz pomocy na drodze.",
      retry: "Spróbuj ponownie",
    },
  },
  sl: {
    call: "Pokličite zdaj",
    home: "Na domačo stran",
    notFound: {
      title: "Strani ni mogoče najti",
      text: "Ta stran ne obstaja ali je bila premaknjena. Če potrebujete pomoč na cesti, nas pokličite.",
    },
    error: {
      title: "Prišlo je do napake",
      text: "Strani ni bilo mogoče naložiti. Poskusite znova ali nas pokličite, če potrebujete pomoč na cesti.",
      retry: "Poskusi znova",
    },
  },
  es: {
    call: "Llamar ahora",
    home: "Ir a la página de inicio",
    notFound: {
      title: "Página no encontrada",
      text: "Esta página no existe o se ha movido. Si necesitas ayuda en carretera, llámanos.",
    },
    error: {
      title: "Algo salió mal",
      text: "No se pudo cargar la página. Inténtalo de nuevo o llámanos si necesitas ayuda en carretera.",
      retry: "Reintentar",
    },
  },
};

/** Falls back to the default language when the URL has no valid locale. */
export function getStatusMessages(lang: unknown): {
  locale: Locale;
  messages: StatusMessages;
} {
  const locale = typeof lang === "string" && isLocale(lang) ? lang : defaultLocale;
  return { locale, messages: statusMessages[locale] };
}
