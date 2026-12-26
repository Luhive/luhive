import { definePost } from "~/modules/blog/model/blog-schema";

export default definePost({
  status: "published",
  eventDate: "2026-12-26",
  publishedOn: "2026-12-27",
  author: "Ali Aliyev",
  community: { slug: "startup-grind-baku", name: "Startup Grind Baku" },
  eventSlug: "at-19-i-said-no-to-america-now-i-m-building-an-ai-company",
  eventName: "At 19 I Said No to America. Now I'm Building an AI Company",
  cover: {
    file: "cover.jpg",
    width: 1280,
    height: 852,
    alt: {
      en: "Two people talk on chairs in front of a screen while the audience listens",
      az: "Ekranın qarşısında iki nəfər stulda oturub söhbət edir, iştirakçılar dinləyir",
    },
  },
  photos: [
    {
      file: "photo-1.jpg",
      width: 1280,
      height: 720,
      alt: {
        en: "The speaker and the host sit facing each other during the conversation",
        az: "Spiker və aparıcı söhbət zamanı üzbəüz oturub",
      },
    },
    {
      file: "photo-2.jpg",
      width: 1280,
      height: 960,
      alt: {
        en: "The conversation seen from behind the audience",
        az: "Söhbətin iştirakçıların arxasından görünüşü",
      },
    },
    {
      file: "photo-3.jpg",
      width: 1280,
      height: 960,
      alt: {
        en: "People sit in two rows and listen",
        az: "İştirakçılar iki cərgədə oturub dinləyir",
      },
    },
    {
      file: "photo-4.jpg",
      width: 1280,
      height: 960,
      alt: {
        en: "A group photo of the speaker, the host and the audience",
        az: "Spikerin, aparıcının və iştirakçıların birgə şəkli",
      },
    },
  ],
  text: {
    en: {
      title: "Teymur Kuseba at Startup Grind Baku: sell first, build later",
      shortSummary:
        "No investment, no grant, starting from zero? The founder of InnMedia would begin with sales",
      searchDescription:
        "Recap of the Startup Grind Baku talk with Teymur Kuseba, founder of InnMedia, at Holberton School Azerbaijan: sales before product, and AI tools",
      summary:
        "On 26 December we sat down at Holberton School Azerbaijan with Teymur Kuseba, founder of InnMedia, an AI platform for media teams. We talked about selling before the product is ready, starting from zero and choosing an AI tool",
      place: "Holberton School Azerbaijan, Baku",
      speakers: [
        {
          name: "Teymur Kuseba",
          role: "Founder of InnMedia",
          linkedin: "https://www.linkedin.com/in/kuseba",
        },
      ],
      takeaways: [
        "If you have a product and no sales, look at your team first",
        "You can start selling before the product is ready",
        "Expect silence: 1 person in 100 answers",
        "Asking which AI is the best is like asking which pizza is the best",
      ],
      body: `
        ## Whose problem is it?

        Teymur has a simple way to look at it. If you build a product and nobody buys it, that is your team's problem. If you sell without a product, that is the customer's problem

        ## Starting again from zero

        Somebody asked what he would do if he started from zero today, with no investment and no grant. The answer was short: sales. He would sell before building the product

        ## One answer in a hundred

        Selling also means hearing nothing back. Out of 100 people, 1 answered. But things can move fast too: InnMedia signed a contract with ByteDance, the company behind TikTok, within a week

        ## Which AI is the best?

        This question came up as well, and Teymur answered it with another one: what kind of question is that, which pizza is the best?
      `,
      aboutEvent: `
        "At 19 I Said No to America. Now I'm Building an AI Company" was a fireside chat with questions from the audience and networking. It was open to students, early-stage founders and anyone curious about building with AI. It took place on Saturday, 26 December 2026, from 14:00 to 15:30 at Holberton School Azerbaijan, 89 Atatürk Avenue

        The organizer, Startup Grind Baku, is the local chapter of Startup Grind, a global community for startups and entrepreneurs. It runs free events in Baku, such as talks with founders and investors
      `,
    },
    az: {
      title: "Teymur Kuseba Startup Grind Baku'da: əvvəl satış, sonra məhsul",
      shortSummary:
        "İnvestisiya yox, qrant yox, sıfırdan başlayırsan? InnMedia'nın founder'i satışdan başlayardı",
      searchDescription:
        "Holberton School Azerbaijan'da InnMedia'nın founder'i Teymur Kuseba ilə Startup Grind Baku görüşündən qeydlər: məhsuldan əvvəl satış və AI",
      summary:
        "26 dekabrda Holberton School Azerbaijan'da media komandaları üçün AI platforması olan InnMedia'nın founder'i Teymur Kuseba ilə görüşdük. Məhsul hazır olmadan satışdan, sıfırdan başlamaqdan və AI seçməkdən danışdıq",
      place: "Holberton School Azerbaijan, Bakı",
      speakers: [
        {
          name: "Teymur Kuseba",
          role: "InnMedia'nın founder'i",
          linkedin: "https://www.linkedin.com/in/kuseba",
        },
      ],
      takeaways: [
        "Məhsul var, satış yoxdursa, əvvəlcə komandana bax",
        "Məhsul hazır olmadan da satışa başlamaq olar",
        "Cavabsız qalmağa hazır ol: 100 nəfərdən 1-i cavab verir",
        "Hansı AI daha yaxşıdır sualı hansı pizza daha yaxşıdır sualı kimidir",
      ],
      body: `
        ## Bu kimin problemidir?

        Teymur buna sadə baxır. Məhsul düzəldirsənsə və satış yoxdursa, bu sənin komandanın problemidir. Məhsul olmadan satırsansa, bu artıq müştərinin problemidir

        ## Yenidən sıfırdan

        Soruşdular ki, bu gün sıfırdan başlasaydı, investisiya və qrant olmasaydı, nə edərdi. Cavab qısa oldu: satış. Məhsulu düzəltməmişdən əvvəl satış edərdi

        ## Yüz nəfərdən bir cavab

        Satış həm də cavabsız qalmaq deməkdir. 100 nəfərdən 1-i cavab verib. Amma bəzən hər şey sürətli olur: InnMedia TikTok'un sahibi ByteDance ilə 1 həftəyə müqavilə bağlayıb

        ## Hansı AI daha yaxşıdır?

        Bu sual da verildi. Teymur sualla cavab verdi: bu nə sualdır, hansı pizza daha yaxşıdır?
      `,
      aboutEvent: `
        "At 19 I Said No to America. Now I'm Building an AI Company" sual-cavab və networking ilə keçən fireside chat idi. Tədbir tələbələr, yeni başlayan founder'lər və AI ilə məhsul qurmaqla maraqlanan hər kəs üçün açıq idi. 26 dekabr 2026, şənbə günü saat 14:00-dan 15:30-dək Holberton School Azerbaijan'da, Atatürk prospekti 89 ünvanında keçirildi

        Təşkilatçı Startup Grind Baku startaplar və sahibkarlar üçün qlobal icma olan Startup Grind'in Bakı nümayəndəliyidir. Bakıda founder'lər və investorlarla görüşlər kimi pulsuz tədbirlər keçirir
      `,
    },
  },
});
