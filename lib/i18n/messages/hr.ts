import type { Dictionary } from "../dictionary";

const hr: Dictionary = {
  meta: {
    title: "Šlep služba i prijevoz — {city} | Karoca Transporti",
    description:
      "Šlepanje i prijevoz — {city}: automobili, bageri i radni strojevi te brodovi. Brza popravka vozila, najam prikolica i usluge dizalice. Uvijek otvoreno. Nazovite Karoca Transporti.",
  },
  nav: {
    gallery: "Galerija",
    services: "Usluge",
    howItWorks: "Kako radimo",
    contact: "Kontakt",
    help: "Pomoć",
    about: "O nama",
  },
  howItWorksPage: {
    meta: {
      title: "Kako funkcionira pomoć na cesti — {city} | Karoca Transporti",
      description:
        "Saznajte kako zatražiti šlepanje i pomoć na cesti, koje podatke pripremiti, kako ostati sigurno dok čekate i gdje provjeriti stanje u prometu.",
    },
    title: "Kako funkcionira pomoć na cesti — {city}",
    intro:
      "Trebate pomoć na cesti? Saznajte što očekivati nakon poziva tvrtki Karoca Transporti, koje podatke pripremiti i što učiniti dok čekate.",
    trafficInfo: {
      title: "Provjerite stanje na cestama u Hrvatskoj",
      text: "HAK objavljuje službene prometne informacije i stanje na cestama u Hrvatskoj. Provjerite najnovije izvješće prije nastavka putovanja.",
      linkLabel: "Pogledajte HAK-ovo izvješće o stanju na cestama",
    },
  },
  header: {
    call: "Nazovi",
    languageLabel: "Odaberite jezik",
    mainNavLabel: "Glavna navigacija",
    menuLabel: "Izbornik",
    closeLabel: "Zatvori",
  },
  hero: {
    title: "Šlepanje i prijevoz — {city}",
    text: "Stali ste na cesti ili treba prevesti nešto teško? Nazovite, recite nam gdje ste i što trebate pa ćemo potvrditi kako možemo pomoći.",
    callCta: "Nazovite odmah",
    imageAlt: "Logotip Karoca Transporti: šlep vozilo s platformom prevozi automobil",
    slideshow: {
      label: "Fotografije naših usluga",
      pause: "Zaustavi prikaz",
      play: "Pokreni prikaz",
      goTo: "Prikaži fotografiju {number}",
      alts: {
        seafront: "Šlep vozilo s platformom utovaruje automobil uz luku",
        recovery: "Šlep vozilo s platformom i dva radnika izvlače automobil na obalnoj cesti",
        battery: "Tehničar pokreće akumulator automobila pokraj parkiranog šlep vozila s platformom",
      },
    },
  },
  services: {
    title: "Što radimo",
    intro: "Prijevoz automobila, strojeva i brodova, brza popravka, najam prikolica i usluge dizalice.",
    items: {
      carTransport: {
        title: "Prijevoz automobila",
        text: "Od kvara ili nesreće do servisa, vašeg doma ili bilo kamo gdje treba.",
      },
      machineryTransport: {
        title: "Prijevoz bagera i strojeva",
        text: "Građevinska oprema i radni strojevi na gradilišta i između lokacija.",
      },
      boatTransport: {
        title: "Prijevoz brodova",
        text: "Kopneni prijevoz brodova i drugih plovila do marine, radionice ili skladišta.",
      },
      repair: {
        title: "Brzi servis i popravak vozila",
        text: "Brze popravke i servis da što prije ponovno krenete.",
      },
      trailerRental: {
        title: "Najam prikolica",
        text: "Prikolice za najam kad vam treba dodatni prostor za prijevoz.",
      },
      crane: {
        title: "Usluge dizalice",
        text: "Dizalica za podizanje i premještanje teških tereta.",
      },
    },
  },
  steps: {
    title: "Kako radimo",
    intro: "Tri koraka, jedan poziv.",
    items: [
      {
        title: "Nazovite nas",
        text: "Javite nam gdje se nalazite i što se dogodilo.",
      },
      {
        title: "Dogovorimo detalje",
        text: "Potvrđujemo uslugu i šaljemo vozača na vašu lokaciju.",
      },
      {
        title: "Vozač stiže",
        text: "Preuzimamo vozilo i vozimo ga na dogovoreno odredište.",
      },
    ],
    safety: {
      title: "Dok čekate",
      text: "Ostanite na sigurnom mjestu, uključite sva četiri pokazivača smjera i postavite sigurnosni trokut. Ako je netko ozlijeđen, prvo nazovite 112.",
    },
  },
  coverage: {
    title: "Gdje djelujemo",
    text: "Karoca Transporti — {city}. Nazovite i recite nam gdje se nalazite pa ćemo potvrditi možemo li pomoći na vašoj lokaciji.",
    availabilityTitle: "Provjerite dostupnost",
    availabilityText: "Nazovite kako bismo potvrdili možemo li vam trenutačno pomoći.",
  },
  cta: {
    title: "Trebate šlep ili prijevoz?",
    text: "Nazovite nas i pošaljemo vozača.",
  },
  servicesPage: {
    meta: {
      title: "Usluge – Karoca Transporti",
      description:
        "Prijevoz automobila, bagera i strojeva, prijevoz brodova, brza popravka vozila, najam prikolica i usluge dizalice. Pogledajte što radimo i nazovite nas.",
    },
    title: "Naše usluge",
    intro:
      "Što god je zaustavilo vaše vozilo, nazovite nas. Evo s čime vam možemo pomoći.",
    indexLabel: "Usluge",
    allLink: "Sve usluge detaljno",
    towingLinkLabel: "Više o prijevozu automobila",
    serviceLinkLabel: "Više o ovoj usluzi",
    detailsTitle: "Što možete očekivati",
    details: {
      carTransport:
        "Utovarimo vaš automobil, kombi ili motocikl i odvezemo ga u servis, kući ili na drugu adresu po vašem izboru. Odredište nam recite kad nazovete.",
      machineryTransport:
        "Prevozimo bagere, građevinsku opremu i druge radne strojeve na gradilišta i između lokacija. Recite nam o kojem se stroju radi i kamo ga treba odvesti.",
      boatTransport:
        "Prevozimo brodove i druga plovila kopnom do marine, radionice ili skladišta. Recite nam veličinu plovila i gdje se nalazi.",
      repair:
        "Brzo servisiramo i popravljamo vozila da što prije ponovno budete na cesti. Nazovite nas i opišite problem.",
      trailerRental:
        "Iznajmljujemo prikolice kad vam treba dodatni prostor za prijevoz. Nazovite nas i pitajte što je dostupno i na koliko dugo.",
      crane:
        "Pružamo usluge dizalice za podizanje i premještanje teških tereta. Recite nam što treba podići i gdje.",
    },
    pricing: {
      title: "Kako se određuje cijena",
      text: "Svaka intervencija je drugačija pa cijena ovisi o situaciji. Nazovite nas i reći ćemo vam cijenu za vaš slučaj.",
      factors: [
        { title: "Udaljenost", text: "Od vaše lokacije do odredišta." },
        { title: "Vozilo ili teret", text: "Automobil, stroj, brod ili drugi teret." },
        { title: "Vrijeme", text: "Kada trebate pomoć: danju, noću ili blagdanom." },
        { title: "Oprema", text: "Je li potrebna dizalica, vitlo ili druga posebna oprema." },
      ],
    },
  },
  helpPage: {
    meta: {
      title: "Pomoć – Karoca Transporti",
      description:
        "Što nam reći kad nazovete, odgovori na česta pitanja i kako nas dobiti u bilo koje doba.",
    },
    title: "Pomoć",
    intro:
      "Najbrži put do pomoći je poziv. Ovi odgovori pokrivaju najčešća pitanja.",
    checklist: {
      title: "Što nam reći kad nazovete",
      intro: "Ako ovo pripremite, uštedjet ćemo vrijeme.",
      items: [
        "Gdje ste: adresa, naziv ceste, kilometarska oznaka ili obližnji orijentir.",
        "Vaše vozilo ili teret: marka, model, boja i registarska oznaka ili vrsta i veličina stroja ili broda.",
        "Što trebate: šlepanje nakon kvara ili nesreće, prijevoz stroja ili broda, popravak, prikolicu ili dizalicu.",
        "Kamo treba ići: u servis, kući ili na drugu adresu.",
        "Broj telefona na koji vas možemo dobiti.",
      ],
    },
    faq: {
      title: "Česta pitanja",
      cost: {
        question: "Koliko će to koštati?",
        answer:
          "Cijena ovisi o udaljenosti, vozilu, vremenu i potrebnoj posebnoj opremi. Nazovite nas i reći ćemo vam cijenu za vaš slučaj.",
      },
      arrival: {
        question: "Koliko brzo možete stići?",
        answer:
          "Ovisi o tome gdje se nalazite i o prometu. Kad nazovete, reći ćemo vam otprilike kada vozač stiže.",
      },
      forSomeoneElse: {
        question: "Mogu li nazvati za nekog drugog?",
        answer:
          "Da. Recite nam točno gdje je vozilo i dajte nam broj telefona osobe koja čeka uz njega.",
      },
      waitingQuestion: "Što da radim dok čekam?",
      areaQuestion: "Radite li na mom području?",
    },
  },
  aboutPage: {
    meta: {
      title: "O nama – Karoca Transporti",
      description:
        "Tko smo i kako radimo u tvrtki Karoca Transporti, službi za šlepanje i prijevoz.",
    },
    title: "O nama",
    intro: "Kad vam vozilo stane ili treba prevesti nešto teško, odvozimo ga tamo gdje treba.",
    who: {
      title: "Tko smo",
      paragraphs: [
        "Karoca Transporti je služba za šlepanje i prijevoz. Prevozimo automobile, bagere, radne strojeve i brodove, brzo popravljamo vozila, iznajmljujemo prikolice i pružamo usluge dizalice.",
        "Naš pristup je jednostavan: javimo se na poziv, jasno vam kažemo što ćemo napraviti i dođemo do vas.",
      ],
    },
    principles: {
      title: "Na što možete računati",
      intro: "Što možete očekivati svaki put kad nas nazovete.",
      items: {
        available: {
        title: "Dostupni u svako doba",
        text: "Kvarovi ne poštuju radno vrijeme. Možete nas nazvati danju i noću, vikendom i blagdanom.",
      },
        price: {
        title: "Cijena prije početka",
        text: "Prije nego što krenemo, kažemo vam koliko će usluga koštati.",
      },
        care: {
        title: "Pažnja prema vašem vozilu",
        text: "S vašim vozilom postupamo kao da je naše, od utovara do predaje.",
      },
        communication: {
        title: "Jasna komunikacija",
        text: "Kažemo vam što ćemo napraviti i otprilike kada stižemo, bez nejasnih obećanja.",
      },
      },
    },
    servicesLink: "Pogledajte sve usluge",
  },
  contactPage: {
    meta: {
      title: "Kontakt – Karoca Transporti",
      description:
        "Nazovite Karoca Transporti ili nam pišite putem obrasca za pitanja koja nisu hitna.",
    },
    title: "Kontakt",
    intro: "Za pomoć na cesti nazovite. Za sve ostalo nam pišite.",
    channels: {
      phone: "Telefon",
      email: "E-pošta",
      whatsapp: "Pišite nam na WhatsApp",
    },
    base: {
      title: "Naša lokacija",
      mapLink: "Otvori u Google kartama",
    },
    form: {
      title: "Pošaljite nam poruku",
      intro: "Za ponude, poslovne upite ili pitanja o obavljenoj usluzi. Odgovaramo e-poštom ili telefonom.",
      urgentNote: "Poruke nisu za hitne slučajeve. Ako vam pomoć na cesti treba odmah, nazovite nas.",
      name: "Ime i prezime",
      email: "E-pošta",
      phone: "Telefon",
      optional: "neobavezno",
      message: "Poruka",
      privacy: "Vaše podatke koristimo samo kako bismo odgovorili na poruku.",
      privacyLink: "Pravila privatnosti",
      submit: "Pošalji poruku",
      submitting: "Šaljemo…",
      successTitle: "Poruka je poslana",
      successText: "Hvala vam. Javit ćemo vam se što prije.",
      sendAnother: "Pošalji novu poruku",
      errors: {
        nameRequired: "Upišite svoje ime.",
        emailInvalid: "Upišite ispravnu adresu e-pošte.",
        phoneInvalid: "Upišite ispravan broj telefona ili ostavite polje prazno.",
        messageShort: "Napišite barem 10 znakova.",
        messageLong: "Poruka može imati najviše 2.000 znakova.",
        rateLimited: "Previše poruka s vaše veze. Pokušajte ponovno za nekoliko minuta ili nas nazovite.",
        unavailable: "Obrazac trenutačno nije dostupan. Molimo nazovite nas.",
        failed: "Poruka nije poslana. Pokušajte ponovno ili nas nazovite.",
      },
    },
  },
  gallery: {
    meta: {
      title: "Galerija – Karoca Transporti",
      description: "Fotografije šlep vozila, izvlačenja vozila i pomoći na cesti.",
    },
    title: "Naša vozila na terenu",
    intro: "Pobliže pogledajte šlepanje na platformi, pomoć na cesti i izvlačenja vozila.",
    categories: {
      all: "Sve fotografije",
      towing: "Vuča i prijevoz",
      recovery: "Izvlačenje vozila",
      roadside: "Pomoć na cesti",
    },
    lightbox: {
      close: "Zatvori fotografiju",
      previous: "Prethodna fotografija",
      next: "Sljedeća fotografija",
      counter: "{current} / {total}",
    },
    photos: {
      truckCoast: {
        alt: "Šlep vozilo prevozi oštećeni kombi uz obalnu cestu",
        title: "Prijevoz kombija uz obalu",
        location: "Zadarska obala",
      },
      fleetHighway: {
        alt: "Žuto šlep vozilo prevozi srebrnu limuzinu autocestom A1 u sumrak pokraj Masleničkog mosta",
        title: "Prijevoz vozila autocestom A1",
        location: "Autocesta A1 · Maslenica",
      },
      nightRecovery: {
        alt: "Noćno izvlačenje automobila na navoz šlep vozila s upaljenim žutim rotirkama uz jadransku magistralu",
        title: "Noćna intervencija na magistrali",
        location: "Jadranska magistrala D8",
      },
      winchRecovery: {
        alt: "Šlep vozilo s vitlom izvlači bijeli SUV sa šljunčanog ruba dalmatinske ceste",
        title: "Izvlačenje vitlom s bankine",
        location: "Zadarsko zaleđe",
      },
      roadsideBattery: {
        alt: "Tehničar pomoći na cesti pokreće akumulator plavog automobila prijenosnim boosterom na parkiralištu u Zadru",
        title: "Pokretanje akumulatora na terenu",
        location: "Zadar",
      },
      urbanTowing: {
        alt: "Utovar sivog SUV-a na žutu platformu šlep vozila uz kamenu rivu kod trajektne luke u Zadru",
        title: "Utovar u gradskoj jezgri i luci",
        location: "Trajektna luka Zadar",
      },
    },
  },
  shareLocation: {
    button: "Pošaljite svoju lokaciju",
    locating: "Tražimo vašu lokaciju…",
    hint: "Pošaljite nam svoj točan položaj SMS-om ili WhatsAppom.",
    found: "Vaša lokacija spremna je za slanje",
    accuracy: "Točnost oko {meters} m.",
    viewMap: "Provjerite na karti",
    sms: "Pošalji SMS-om",
    whatsapp: "Pošalji WhatsAppom",
    message: "Pozdrav, trebam pomoć na cesti. Moja lokacija: {link}",
    denied: "Pristup lokaciji je blokiran. Dopustite ga u postavkama preglednika ili nas nazovite i opišite gdje se nalazite.",
    unavailable: "Nismo uspjeli pronaći vašu lokaciju. Nazovite nas i recite nam obližnji orijentir, naziv ceste ili kilometarsku oznaku.",
  },
  bookingPage: {
    meta: {
      title: "Rezervirajte planirani prijevoz vozila – Karoca Transporti",
      description: "Zatražite planirani prijevoz vozila od tvrtke Karoca Transporti: navedite vozilo, mjesto preuzimanja, odredište i datum, a mi ćemo vam se javiti radi potvrde.",
    },
    title: "Rezervirajte planirani prijevoz",
    intro: "Trebate prevesti vozilo, a nije hitno? Recite nam što, odakle i kada, a mi ćemo vam se javiti da potvrdimo detalje i cijenu.",
    note: "Ovaj obrazac služi samo za planirani prijevoz. Ako vam pomoć na cesti treba sada, nazovite nas.",
    promo: {
      title: "Planirani prijevoz?",
      text: "Trebate prevesti vozilo do servisa ili na novu adresu? Rezervirajte online, a mi ćemo vam se javiti radi potvrde.",
      link: "Rezerviraj prijevoz",
    },
    form: {
      name: "Ime",
      phone: "Telefon",
      email: "E-pošta",
      vehicle: "Vozilo",
      vehicleHint: "npr. Volkswagen Golf, kombi ili motocikl",
      pickup: "Adresa preuzimanja",
      destination: "Adresa odredišta",
      date: "Željeni datum",
      notes: "Napomene",
      notesHint: "Željeno vrijeme, je li vozilo u voznom stanju, bilo što drugo što trebamo znati",
      privacy: "Vaše podatke koristimo samo za organizaciju ovog prijevoza.",
      submit: "Pošalji zahtjev",
      successTitle: "Zahtjev je poslan",
      successText: "Hvala vam. Javit ćemo vam se da potvrdimo detalje i cijenu.",
      sendAnother: "Pošalji novi zahtjev",
      errors: {
        nameRequired: "Unesite svoje ime.",
        phoneRequired: "Unesite broj telefona na koji vas možemo nazvati.",
        emailInvalid: "Unesite ispravnu adresu e-pošte ili ostavite polje prazno.",
        vehicleRequired: "Navedite koje vozilo treba prevesti.",
        pickupRequired: "Unesite adresu preuzimanja.",
        destinationRequired: "Unesite adresu odredišta.",
        dateInvalid: "Odaberite današnji ili neki kasniji datum.",
        notesLong: "Napomene neka budu kraće od 1.000 znakova.",
      },
    },
  },
  requestPage: {
    meta: {
      title: "Zatražite vuču online – Karoca Transporti",
      description: "Zatražite vuču ili pomoć na cesti online: recite nam gdje je vozilo i što se dogodilo, a mi ćemo vas nazvati da potvrdimo cijenu i dolazak.",
    },
    title: "Zatražite vuču",
    intro: "Pet kratkih koraka. Nazvat ćemo vas da potvrdimo cijenu i kada možemo doći.",
    stepLabel: "Korak {current} od {total}",
    back: "Natrag",
    continue: "Dalje",
    change: "Promijeni",
    loading: "Učitavanje obrasca…",
    steps: {
      pickup: "Gdje je vozilo?",
      details: "Što se dogodilo?",
      destination: "Kamo da ga odvezemo?",
      contact: "Kako vas možemo dobiti?",
      review: "Provjerite i pošaljite",
    },
    pickup: {
      address: "Adresa ili lokacija",
      addressHint: "Ulica i mjesto ili cesta i najbliži orijentir ili kilometarska oznaka.",
      note: "Orijentir, ulaz ili kat",
      useLocation: "Koristi moju lokaciju",
      locating: "Tražimo vašu lokaciju…",
      locationDenied: "Pristup lokaciji je isključen. Upišite adresu ili u postavkama preglednika dopustite lokaciju za ovu stranicu.",
      locationUnavailable: "Vašu lokaciju nije moguće pronaći. Upišite adresu.",
      accuracyWarning: "Vaša lokacija je točna samo na oko {meters} m. Pomaknite kartu tako da je oznaka na vašem vozilu.",
      lookingUp: "Tražimo adresu…",
    },
    search: {
      searching: "Pretraživanje…",
      results: "Pronađeno adresa: {count}. Strelicama odaberite.",
      noResults: "Adresa nije pronađena. Provjerite upis ili opišite mjesto svojim riječima.",
      failed: "Pretraživanje adresa trenutačno ne radi. Upišite adresu svojim riječima.",
    },
    map: {
      pickLabel: "Karta: pomaknite je tako da je oznaka na vašem vozilu",
      viewLabel: "Karta s mjestom preuzimanja i odredištem",
      pinHint: "Pomaknite kartu da oznaka bude na vašem vozilu",
      unavailable: "Karta se nije učitala. Upišite adresu.",
      pickup: "Preuzimanje",
      destination: "Odredište",
    },
    start: {
      title: "Zatražite vuču online",
      submit: "Dalje",
      note: "Bez online plaćanja. Nazvat ćemo vas da potvrdimo cijenu.",
    },
    details: {
      situationLabel: "Što se dogodilo",
      situations: {
        wontStart: "Ne pali",
        accident: "Prometna nesreća",
        flatTyre: "Probušena guma",
        outOfFuel: "Nestalo goriva",
        lockedOut: "Ključevi zaključani unutra",
        stuck: "Zaglavljeno ili izvan ceste",
      },
      vehicleLabel: "Vaše vozilo",
      vehicles: {
        car: "Osobni automobil",
        van: "Kombi ili SUV",
        motorbike: "Motocikl",
        truck: "Kamion",
        machinery: "Bager ili stroj",
        boat: "Brod",
      },
      plate: "Registarska oznaka",
      accidentWarning: "Ako je netko ozlijeđen, prvo nazovite 112.",
    },
    destination: {
      kinds: {
        advise: {
          title: "Još ne znam",
          text: "Predložit ćemo servis kada vas nazovemo.",
        },
        address: {
          title: "Na adresu",
          text: "Servis, vaš dom ili drugo mjesto.",
        },
      },
      address: "Adresa odredišta",
    },
    contact: {
      name: "Ime",
      phone: "Telefon",
      phoneHint: "Na ovaj broj zovemo da potvrdimo zahtjev.",
      email: "E-pošta",
      payment: "Plaćanje",
      payments: {
        cash: "Gotovinom vozaču",
        card: "Karticom vozaču",
      },
      cashOnly: "Vozaču plaćate gotovinom na licu mjesta. Online plaćanja nema.",
      notes: "Još nešto što trebamo znati",
    },
    review: {
      priceNote: "Online plaćanja nema. Cijenu i vrijeme dolaska potvrđujemo kada vas nazovemo.",
      privacy: "Ove podatke koristimo samo za obradu ovog zahtjeva.",
      submit: "Pošalji zahtjev",
    },
    success: {
      title: "Zahtjev je zaprimljen",
      text: "Broj vašeg zahtjeva je #{reference}. Nazvat ćemo vas na {phone}.",
      urgent: "Ako je hitno ili ste u opasnosti, nazovite nas odmah.",
      newRequest: "Započni novi zahtjev",
      track: "Pratite svoj zahtjev",
    },
    tracking: {
      title: "Vaš zahtjev #{reference}",
      autoUpdate: "Ova se stranica osvježava sama.",
      callPrompt: "Imate pitanje ili se nešto promijenilo? Nazovite nas.",
      emailLink: "Pratite svoj zahtjev:",
      emailCall: "Pitanja? Nazovite nas:",
      labels: {
        pickup: "Preuzimanje",
        vehicle: "Vozilo",
        driver: "Vozač",
        price: "Dogovorena cijena",
        requested: "Zatraženo",
      },
      statuses: {
        new: { title: "Zahtjev je zaprimljen", text: "Zaprimili smo vaš zahtjev. Nazvat ćemo vas da potvrdimo cijenu." },
        assigned: { title: "Vozač je dodijeljen", text: "Vašem je zahtjevu dodijeljen vozač." },
        en_route: { title: "Vozač je na putu", text: "Vaš je vozač na putu do vas." },
        arrived: { title: "Vozač je stigao", text: "Vaš je vozač stigao na mjesto preuzimanja." },
        completed: { title: "Posao je završen", text: "Posao je završen. Hvala što ste odabrali nas." },
        cancelled: { title: "Zahtjev je otkazan", text: "Ovaj je zahtjev otkazan. Ako vam je i dalje potrebna pomoć, nazovite nas." },
      },
    },
    errors: {
      pickupRequired: "Unesite gdje se vozilo nalazi.",
      situationRequired: "Odaberite što se dogodilo.",
      vehicleRequired: "Odaberite vrstu vozila.",
      destinationRequired: "Unesite adresu odredišta ili odaberite „Još ne znam”.",
      textLong: "Tekst je predugačak. Skratite ga.",
      nameRequired: "Unesite svoje ime.",
      phoneRequired: "Unesite broj telefona na koji vas možemo nazvati.",
      emailInvalid: "Unesite ispravnu adresu e-pošte ili ostavite polje prazno.",
      paymentRequired: "Odaberite način plaćanja.",
    },
  },
  privacyPage: {
    meta: {
      title: "Pravila privatnosti – Karoca Transporti",
      description: "Kako Karoca Transporti postupa s osobnim podacima na ovoj web stranici: kontakt obrazac, hosting, statistika i vaša prava.",
    },
    title: "Pravila privatnosti",
    intro: "Koje osobne podatke ova web stranica obrađuje, zašto i koja su vaša prava.",
    sections: [
      {
        title: "Tko je odgovoran",
        paragraphs: [
          "Za osobne podatke koji se obrađuju na ovoj web stranici odgovoran je {name}, {city}, Hrvatska. Možete nas kontaktirati telefonom na {phone}.",
        ],
      },
      {
        title: "Online zahtjev za vuču",
        paragraphs: [
          "Kada pošaljete zahtjev za vuču, primamo i pohranjujemo vaše ime, broj telefona, adresu e-pošte (ako je navedete), adresu i položaj preuzimanja na karti, vozilo i što se dogodilo, odredište, vaše napomene i jezik stranice. Podaci se spremaju u bazu podataka (Neon), a o zahtjevu nas e-poštom obavještava Resend. Koristimo ih da vas nazovemo, pošaljemo pomoć i vodimo evidenciju posla. Pravna je osnova vaš zahtjev (čl. 6. st. 1. t. b GDPR-a) i naša zakonska obveza vođenja računovodstvenih evidencija (čl. 6. st. 1. t. c GDPR-a). Zahtjev čuvamo onoliko koliko to traže posao te naše računovodstvene i zakonske obveze.",
          "Ako dodirnete „Koristi moju lokaciju”, položaj se utvrđuje na vašem uređaju i sprema uz zahtjev samo ako ga pošaljete. Kada pomičete kartu ili upisujete adresu, tekst ili položaj šalju se našem poslužitelju, koji od usluge adresa Photon (komoot) traži pronalazak mjesta. Photon ne prima vašu IP adresu.",
        ],
      },
      {
        title: "E-poruke o vašem zahtjevu",
        paragraphs: [
          "Ako navedete adresu e-pošte, šaljemo vam potvrdu i poruku svaki put kada se promijeni status vašeg zahtjeva, s poveznicom na stranicu koja prikazuje status. Te se poruke šalju putem usluge Resend. Poveznica sadrži dugačak nasumični kôd i svatko tko je ima može otvoriti stranicu pa je nemojte dijeliti.",
        ],
      },
      {
        title: "Karte",
        paragraphs: [
          "Karte se prikazuju pomoću MapLibrea, s pločicama karte iz OpenFreeMapa. Vaš preglednik učitava pločice izravno s OpenFreeMapa, koji stoga prima vašu IP adresu i područje koje gledate. Karte se učitavaju samo na stranicama koje ih prikazuju.",
        ],
      },
      {
        title: "Računi osoblja i poslovnih korisnika",
        paragraphs: [
          "Naše osoblje i poslovni korisnici prijavljuju se u privatna područja. Pohranjujemo ime, adresu e-pošte, hashiranu lozinku (nikada samu lozinku), tvrtku te tko je što promijenio na poslu. Prijava postavlja jedan kolačić koji vas drži prijavljenima do 30 minuta neaktivnosti; potreban je da bi prijava radila. Radi ograničavanja pogađanja lozinki nekoliko se minuta čuva zapis o pokušajima prijave, napravljen od jednosmjernog kôda vaše IP adrese i e-pošte.",
        ],
      },
      {
        title: "Kontakt obrazac",
        paragraphs: [
          "Kada pošaljete poruku, primamo vaše ime, adresu e-pošte, broj telefona (ako ga navedete), vašu poruku i jezik stranice koju ste koristili. Obrazac nam to šalje e-poštom putem usluge za dostavu e-pošte Resend. Podaci se ne spremaju u bazu podataka na ovoj web stranici.",
          "Te podatke koristimo samo kako bismo vam odgovorili. Pravna osnova je vaš zahtjev (čl. 6. st. 1. t. (b) GDPR-a) i naš legitimni interes da odgovaramo na upite (čl. 6. st. 1. t. (f) GDPR-a). Poruke čuvamo samo dok su nam potrebne za rješavanje vašeg upita, osim ako zakon ne zahtijeva duže čuvanje.",
        ],
      },
      {
        title: "Telefonski pozivi",
        paragraphs: [
          "Kada nas nazovete, vidimo vaš broj telefona i koristimo podatke koje nam date, poput vaše lokacije i vozila, kako bismo vam pomogli.",
        ],
      },
      {
        title: "Obrazac za rezervaciju prijevoza",
        paragraphs: [
          "Kada rezervirate planirani prijevoz, primamo vaše ime, broj telefona, adresu e-pošte (ako je navedete), podatke o vozilu, adrese preuzimanja i odredišta, željeni datum i napomene. Podaci se šalju i koriste jednako kao poruke iz kontakt obrasca: samo za organizaciju prijevoza, i ne spremaju se u bazu podataka na ovoj web stranici.",
        ],
      },
      {
        title: "Dijeljenje lokacije",
        paragraphs: [
          "Ako dodirnete „Pošaljite svoju lokaciju”, preglednik traži vaše dopuštenje i određuje vaš položaj na vašem uređaju. Ova web stranica ne prima i ne sprema vašu lokaciju: ona se samo dodaje u SMS ili WhatsApp poruku koju nam zatim sami odlučite poslati.",
        ],
      },
      {
        title: "WhatsApp",
        paragraphs: [
          "Ako nam pišete na WhatsApp, WhatsApp obrađuje poruku prema vlastitim pravilima privatnosti. Mi vidimo vaš broj telefona i ono što pošaljete te to koristimo samo kako bismo vam pomogli.",
        ],
      },
      {
        title: "Hosting i sigurnost",
        paragraphs: [
          "Ova web stranica smještena je kod usluge Vercel. Kao i svaki web poslužitelj, obrađuje vašu IP adresu i tehničke podatke o svakom zahtjevu kako bi prikazala stranice i održala sigurnost. Kako bismo spriječili zlouporabu kontakt obrasca, vaša se IP adresa kratko drži u memoriji poslužitelja i ne sprema se.",
        ],
      },
      {
        title: "Statistika",
        paragraphs: [
          "Posjete ovoj web stranici brojimo u vlastitoj bazi podataka kako bismo vidjeli koje se stranice i gumbi koriste i koliko se brzo stranice učitavaju. Ne postavljaju se kolačići, vaša IP adresa i ime ne spremaju se i ništa se ne dijeli s drugim tvrtkama: svaka kartica preglednika dobiva nasumičan broj koji nestaje kad je zatvorite. Ništa se ne bilježi ako preglednik šalje Do Not Track. Ti se podaci brišu nakon 180 dana.",
        ],
      },
      {
        title: "Kolačići",
        paragraphs: [
          "Ova web stranica ne koristi kolačiće za posjetitelje. Samo privatna područja za osoblje i poslovne korisnike postavljaju jedan kolačić koji vas drži prijavljenima.",
        ],
      },
      {
        title: "Prijenos izvan EU-a",
        paragraphs: [
          "Vercel i Resend mogu obrađivati podatke izvan Europske unije. Takvi se prijenosi temelje na zaštitnim mjerama koje zahtijeva GDPR, poput standardnih ugovornih klauzula Europske komisije.",
        ],
      },
      {
        title: "Fontovi i poveznice na druge stranice",
        paragraphs: [
          "Fontovi se učitavaju s ove web stranice, pa se podaci ne šalju pružateljima fontova. Druge stranice na koje upućujemo, poput HAK-a, imaju vlastita pravila privatnosti.",
        ],
      },
      {
        title: "Vaša prava",
        paragraphs: [
          "Imate pravo na pristup, ispravak ili brisanje svojih podataka, na ograničenje obrade ili prigovor na obradu te na prenosivost podataka. Za ostvarivanje tih prava nazovite nas na {phone}.",
          "Pritužbu možete podnijeti i Agenciji za zaštitu osobnih podataka (AZOP) na azop.hr.",
        ],
      },
    ],
  },
  footer: {
    rights: "Sva prava pridržana.",
    languages: "Jezik",
    pagesTitle: "Stranice",
    privacy: "Pravila privatnosti",
    reviews: "Naše recenzije na Googleu",
  },
};

export default hr;
