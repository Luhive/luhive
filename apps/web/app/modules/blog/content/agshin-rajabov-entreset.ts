import { definePost } from "~/modules/blog/model/blog-schema";

export default definePost({
  status: "published",
  eventDate: "2026-12-25",
  publishedOn: "2026-12-27",
  author: "Ali Aliyev",
  community: { slug: "entreset", name: "Entreset" },
  eventSlug: "from-a-failed-startup-to-a-startup-studio-agshin-rajabov",
  eventName: "From a failed startup to a startup studio - Agshin Rajabov",
  cover: {
    file: "cover.jpg",
    width: 1200,
    height: 800,
    alt: {
      en: "People sit at small tables in a café and listen to a man in a pink shirt",
      az: "Kafedə kiçik masaların arxasında oturanlar çəhrayı köynəkli kişini dinləyir",
    },
  },
  photos: [
    {
      file: "photo-1.jpg",
      width: 590,
      height: 740,
      alt: {
        en: "A man in a pink shirt explains something, with New Year decorations behind him",
        az: "Çəhrayı köynəkli kişi nəyisə izah edir, arxada Yeni il bəzəkləri var",
      },
    },
    {
      file: "photo-2.jpg",
      width: 720,
      height: 960,
      alt: {
        en: "The group sits in a circle around the café tables",
        az: "İştirakçılar kafe masalarının ətrafında dairəvi oturub",
      },
    },
  ],
  text: {
    en: {
      title: "Agshin Rajabov at Entreset: from a closed AI startup to a startup studio",
      shortSummary: "$40,000 spent, 41 paying customers, renewals that never came, and what he started next",
      searchDescription:
        "Agshin Rajabov at an Entreset meetup in Baku: why he closed his AI startup Emotix after 41 customers, and how he came to start the studio Parvaz",
      summary:
        "On 25 December Entreset and GoUP Alliance invited Agshin Rajabov to talk about the AI startup he closed and the studio he started after it. This is the story behind the talk, taken from what he has written about it in public",
      place: "CoffeeLea Ataturk, Baku",
      speakers: [
        {
          name: "Agshin Rajabov",
          role: "Co-founder of Parvaz",
          linkedin: "https://www.linkedin.com/in/agshin-rajabov",
        },
      ],
      takeaways: [
        "A first payment is not proof. Watch whether people renew",
        "If your only advantage is using AI better, the AI companies will catch up",
        "Building is the easy part, distribution is the hard one",
        "Closing cleanly is better than bleeding slowly",
      ],
      body: `
        ## The first version

        Emotix began as a team of AI agents for founders who don't write code. Agshin later wrote that almost nothing in it worked: the people who came were technical, the promise was unclear and the API costs were killing the product

        So he kept the architecture and changed the purpose. Emotix became a tool that researches a market and checks a startup idea

        ## 41 customers

        He won 3 customers at Web Summit, and two months later there were 41. Real money was coming in for the first time. Then the renewals did not come

        His explanation is simple. Claude, Gemini and Perplexity were starting to do the same research for less, or for free. More effort would not fix that, because the problem was in the structure of the business

        ## Closing it

        In May 2026 he shut the product down and published its whole code as open source. He had spent $35,000 to $40,000. He called it expensive, and also the most valuable education he has paid for

        Only that product closed. The Emotix design studio in Baku and its school kept working

        ## What came next

        In October 2026 Agshin announced Parvaz, a startup studio. It builds the first version of a product, with design and code, and then finds the founder who will run it
      `,
      aboutEvent: `
        "From a failed startup to a startup studio" was an open talk over coffee, with questions, for founders, product and tech teams and people who want to start a startup. It took place on Friday, 25 December 2026, from 18:30 to 19:30 at CoffeeLea, 65A Atatürk Avenue, Baku

        Entreset organized it together with GoUP Alliance. Entreset is a startup community that brings together founders, developers and creators through hackathons and events
      `,
    },
    az: {
      title: "Agshin Rajabov Entreset'də: bağlanan AI startapdan startap studiyasına",
      shortSummary: "$40,000 xərc, 41 müştəri, gəlməyən renewal'lar və bundan sonra başladığı iş",
      searchDescription:
        "Agshin Rajabov Bakıda Entreset görüşündə: 41 müştərisi olan AI startapı Emotix'i niyə bağladı və Parvaz startap studiyasına necə gəldi",
      summary:
        "25 dekabrda Entreset və GoUP Alliance Agshin Rajabov'u bağladığı AI startapdan və ondan sonra qurduğu studiyadan danışmağa dəvət etdi. Burada həmin söhbətin arxasındakı hekayə var, onun özünün açıq yazdıqları əsasında",
      place: "CoffeeLea Ataturk, Bakı",
      speakers: [
        {
          name: "Agshin Rajabov",
          role: "Parvaz'ın co-founder'i",
          linkedin: "https://www.linkedin.com/in/agshin-rajabov",
        },
      ],
      takeaways: [
        "İlk ödəniş hələ sübut deyil. İnsanların yenidən ödəyib-ödəmədiyinə bax",
        "Yeganə üstünlüyün AI'dan daha yaxşı istifadə etməkdirsə, AI şirkətləri sənə çatacaq",
        "Məhsulu qurmaq asan hissədir, çətini onu insanlara çatdırmaqdır",
        "Təmiz bağlamaq yavaş-yavaş itirməkdən yaxşıdır",
      ],
      body: `
        ## İlk versiya

        Emotix kod yazmayan founder'lər üçün AI agentlərdən ibarət komanda kimi başladı. Agshin sonra yazdı ki, orada demək olar heç nə işləmədi: gələnlər texniki adamlar idi, məhsulun nə verdiyi aydın deyildi, API xərcləri isə məhsulu öldürürdü

        O, arxitekturanı saxlayıb məqsədi dəyişdi. Emotix bazarı araşdıran və startap ideyasını yoxlayan alətə çevrildi

        ## 41 müştəri

        Web Summit'də 3 müştəri qazandı, iki ay sonra onların sayı 41 oldu. İlk dəfə real pul gəlirdi. Amma renewal'lar gəlmədi

        Onun izahı sadədir. Claude, Gemini və Perplexity eyni araşdırmanı daha ucuz və ya pulsuz etməyə başlamışdı. Daha çox işləmək bunu həll etmirdi, çünki problem biznesin strukturunda idi

        ## Bağlamaq qərarı

        2026-cı ilin mayında məhsulu bağladı və bütün kodunu open-source etdi. 35-40 min dollar xərcləmişdi. Bunun bahalı olduğunu, amma indiyə qədər ödədiyi ən qiymətli təhsil olduğunu yazdı

        Yalnız həmin məhsul bağlandı. Bakıdakı Emotix dizayn studiyası və məktəbi işini davam etdirdi

        ## Sonra nə oldu

        2026-cı ilin oktyabrında Agshin startap studiyası Parvaz'ı elan etdi. Studiya məhsulun ilk versiyasını dizaynı və kodu ilə birlikdə qurur, sonra onu idarə edəcək founder'i tapır
      `,
      aboutEvent: `
        "From a failed startup to a startup studio" founder'lər, məhsul və texnologiya komandaları və startap qurmaq istəyənlər üçün qəhvə ilə açıq söhbət və sual-cavab idi. Tədbir 25 dekabr 2026, cümə günü saat 18:30-dan 19:30-dək CoffeeLea'da, Bakı, Atatürk prospekti 65A ünvanında keçirildi

        Tədbiri Entreset GoUP Alliance ilə birlikdə təşkil etdi. Entreset founder'ləri, developer'ləri və yaradıcı insanları hackathon və tədbirlərdə bir araya gətirən startap icmasıdır
      `,
    },
  },
});
