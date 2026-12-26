import { definePost } from "~/modules/blog/model/blog-schema";

export default definePost({
  status: "published",
  publishedOn: "2026-12-26",
  eventDate: "2026-12-25",
  author: "Ali Aliyev",
  community: { slug: "spacexai-baku", name: "SpaceXAI Baku" },
  eventSlug: "grok-bot-baku-meetup",
  eventName: "Grok Bot Baku Meetup",
  cover: {
    file: "cover.jpg",
    width: 1280,
    height: 852,
    alt: {
      en: "The speaker stands next to a screen with the opening slide of the talk",
      az: "Spiker çıxışın ilk slaydı görünən ekranın yanında dayanıb",
    },
  },
  photos: [
    {
      file: "photo-1.jpg",
      width: 1280,
      height: 960,
      alt: {
        en: "The speaker talks to a room of people sitting on chairs",
        az: "Spiker stullarda oturan iştirakçılara danışır",
      },
    },
    {
      file: "photo-2.jpg",
      width: 1280,
      height: 960,
      alt: {
        en: "People in two rows listen to the talk",
        az: "İki cərgədə oturan iştirakçılar çıxışı dinləyir",
      },
    },
    {
      file: "photo-3.jpg",
      width: 1280,
      height: 960,
      alt: {
        en: "Three people stand next to the Grok Bot Baku banner",
        az: "Üç nəfər Grok Bot Baku bannerinin yanında dayanıb",
      },
    },
  ],
  text: {
    en: {
      title: "Grok Bot Baku Meetup: how Jamal Aghayev works with a bot",
      shortSummary:
        "A bot sits in the co-founder's place, but 2 of 10 daily tasks are still done by hand",
      searchDescription:
        "Recap of the Grok Bot Baku Meetup at Holberton School Azerbaijan: how founder Jamal Aghayev uses a bot for daily work, and what stays manual",
      summary:
        "On 25 December we met at Holberton School Azerbaijan to hear how founder Jamal Aghayev uses Grok Bot at work. We came for the bot, and left talking about focus and reading",
      place: "Holberton School Azerbaijan, Baku",
      speakers: [{ name: "Jamal Aghayev", role: "Founder", linkedin: "https://www.linkedin.com/in/jamalaghayev" }],
      takeaways: [
        "AI can do almost everything. That doesn't mean you should do everything",
        "Sort your tasks into three groups: agents only, you with agents, only you",
        "Keep a few tasks manual on purpose",
        "Watch competitors to understand how they think, not to copy them",
      ],
      body: `
        When Jamal's co-founder left for the army, Jamal put a Grok bot in that place and kept working

        The bot reads 500 to 600 tweets and reports what is happening in San Francisco and in the market. Jamal understands design and code, but does neither by hand. The job is deciding what needs to be done

        ## Choosing what to ignore

        There is too much information, so the real work is choosing what not to look at. I see this in myself at Luhive. A new tool or model comes out every day, and it's easy to follow the hype while the important work waits

        ## Feeding your brain

        Jamal calls it brain nutrition: books, numbers, and studying how competitors think. It's hard to find time for a 500 page book while building a startup. I think a good essay on the bus counts too

        ## Two tasks by hand

        Jamal does 10 tasks a day. Some go to agents, some are shared with them, and some are only for Jamal. Two are always done by hand, to keep the brain from getting dull
      `,
      aboutEvent: `
        Grok Bot Baku Meetup was an evening for founders and people who build with AI in Baku. Jamal Aghayev gave a talk called "Daily use-cases for multiplayer founders". It took place on Friday, 25 December 2026, from 19:00 to 21:00 at Holberton School Azerbaijan, 89 Atatürk Avenue

        The organizer, SpaceXAI Baku, is a community of people in Azerbaijan who build in public. Its members follow news and events together and find partners for new products
      `,
    },
    az: {
      title: "Grok Bot Baku Meetup: Jamal Aghayev botla necə işləyir",
      shortSummary:
        "Co-founder'in yerində bot var, amma gündəlik 10 işdən 2-si həmişə əl ilə görülür",
      searchDescription:
        "Holberton School Azerbaijan'da keçirilən Grok Bot Baku Meetup'dan qeydlər: founder Jamal Aghayev botu gündəlik işində necə istifadə edir",
      summary:
        "25 dekabrda Holberton School Azerbaijan'da yığışdıq və founder Jamal Aghayev'in Grok Bot'u işində necə istifadə etdiyini dinlədik. Bot üçün gəlmişdik, diqqət və oxumaq haqqında danışaraq çıxdıq",
      place: "Holberton School Azerbaijan, Bakı",
      speakers: [{ name: "Jamal Aghayev", role: "Founder", linkedin: "https://www.linkedin.com/in/jamalaghayev" }],
      takeaways: [
        "AI ilə hər şeyi edə bilirik, amma bu o demək deyil ki, hər şeyi etməliyik",
        "İşlərini üç yerə böl: yalnız agentlər, sən və agentlər, yalnız sən",
        "Bir neçə işi bilərəkdən əl ilə gör",
        "Rəqibləri köçürmək üçün yox, necə düşündüklərini anlamaq üçün izlə",
      ],
      body: `
        Co-founder'i əsgərliyə gedəndə Jamal onun yerinə Grok bot qoydu və işinə davam etdi

        Bot 500-600 tweet'i oxuyur, San-Fransiskoda və bazarda nə baş verdiyini çıxarır. Jamal dizaynı da, proqramlaşdırmanı da bilir, amma heç birini əl ilə etmir. Onun işi nə edilməli olduğuna qərar verməkdir

        ## Nəyə baxmayacağını seçmək

        Məlumat o qədər çoxdur ki, əsas iş diqqətini nəyə ayırmayacağını seçməkdir. Bunu Luhive'da özümdə də görürəm. Hər gün yeni bir tool, yeni bir model çıxır, əsas iş qalır, sən isə hype'a qapılırsan

        ## Beyni yedizdirmək

        Jamal buna brain nutrition deyir: kitab, rəqəmlər, rəqiblərin necə düşündüyünü analiz etmək. Startup qura-qura 500 səhifəlik kitaba vaxt tapmaq çətindir. Mənə görə avtobusda oxuduğun yaxşı bir esse də sayılır

        ## Əl ilə görülən iki iş

        Jamal gündə 10 iş görür. Bir hissəsini agentlər, bir hissəsini agentlərlə birlikdə, bir hissəsini isə yalnız özü edir. İkisi həmişə əl ilə görülür ki, beyni korelməsin
      `,
      aboutEvent: `
        Grok Bot Baku Meetup Bakıda founder'lər və AI ilə məhsul quranlar üçün keçirilən axşam görüşü idi. Jamal Aghayev "Daily use-cases for multiplayer founders" mövzusunda danışdı. Tədbir 25 dekabr 2026, cümə günü saat 19:00-dan 21:00-dək Holberton School Azerbaijan'da, Atatürk prospekti 89 ünvanında keçirildi

        Təşkilatçı SpaceXAI Baku Azərbaycanda "build in public" prinsipi ilə məhsul quranların icmasıdır. Üzvlər xəbərləri və tədbirləri birlikdə izləyir, yeni məhsulları üçün partnyor tapır
      `,
    },
  },
});
