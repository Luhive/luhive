import { definePost } from "~/modules/blog/model/blog-schema";

export default definePost({
  status: "published",
  eventDate: "2026-11-17",
  publishedOn: "2026-12-27",
  author: "Ali Aliyev",
  community: {
    slug: "oyu-incubation",
    name: "Odlar Yurdu Universiteti Startap və İnkubasiya Mərkəzi",
  },
  eventSlug: "oyu-cyberai-hackathon-2026",
  eventName: "OYU CyberAi Hackathon 2026",
  cover: {
    file: "cover.jpg",
    width: 1200,
    height: 800,
    alt: {
      en: "The ZeroTrace team on stage with the first prize cheque for 3000 AZN",
      az: "ZeroTrace komandası 3000 AZN-lik birinci yer çeki ilə səhnədə",
    },
  },
  photos: [
    {
      file: "photo-1.jpg",
      width: 1200,
      height: 800,
      alt: {
        en: "A participant gets a badge at the hackathon's registration desk",
        az: "Hakatonun qeydiyyat masasında iştirakçıya kart verilir",
      },
    },
    {
      file: "photo-2.jpg",
      width: 1200,
      height: 800,
      alt: {
        en: "A full hall at the opening, with guests in the front row",
        az: "Açılışda dolu zal, ön cərgədə qonaqlar",
      },
    },
    {
      file: "photo-3.jpg",
      width: 1200,
      height: 800,
      alt: {
        en: "Guests and participants listen during the opening",
        az: "Qonaqlar və iştirakçılar açılışda dinləyir",
      },
    },
    {
      file: "photo-4.jpg",
      width: 1200,
      height: 800,
      alt: {
        en: "A row of young people on stage holding letters of thanks",
        az: "Əllərində təşəkkürnamə tutan gənclər səhnədə bir cərgədə",
      },
    },
  ],
  text: {
    en: {
      title: "OYU CyberAI Hackathon: two days, 20 student teams, one winner",
      shortSummary: "One day to build, one day to pitch, and ZeroTrace took home 3,000 AZN",
      searchDescription:
        "Recap of the OYU CyberAI Hackathon 2026 at Odlar Yurdu University in Baku: 20 student teams, 10 finalists, and ZeroTrace won the 3,000 AZN first prize",
      summary:
        "On 17 and 18 November students of Odlar Yurdu University built tools for cybersecurity with AI. 20 teams took part, 10 of them made it to the final, and ZeroTrace won",
      place: "Odlar Yurdu University, Baku",
      takeaways: [
        "Many teams did strong work, but only a few had a product that worked, and that decided who reached the final",
        "A real security problem and solid technical work counted the most, 25 points each out of 100",
        "Five minutes is enough for a pitch when two of them are a live demo",
      ],
      body: `
        ## Three directions

        Every team had to pick a real security problem in one of three directions. The first was using AI to find and stop threats such as phishing, scams and deepfakes. The second was protecting networks, apps and data. The third was about people: training, games and tools that make it harder to fool someone

        One rule was strict: tests were allowed only in environments the organizers approved, never on someone else's system

        ## Build day, pitch day

        The first day was for building. The schedule ran from nine in the morning until half past ten at night, with three building sprints and a round of mentor meetings in between

        That night 10 teams were chosen for the final. On pitch day each team had five minutes to show the problem, the solution and a live demo, and two more for questions from the jury

        ## The results

        ZeroTrace took first place and 3,000 AZN, Lucy came second with 2,000 AZN and RedAct third with 1,000 AZN

        The prizes also included courses from Holberton School: Generative AI for the top three teams, and Cybersecurity for fourth and fifth place
      `,
      aboutEvent: `
        The OYU CyberAI Hackathon 2026 took place on 17 and 18 November 2026 at Odlar Yurdu University, 13 Koroghlu Rahimov Street, Baku. It was open to students of the university, in teams of two to five

        It was organized by the university's Startup and Incubation Center together with its Information Technologies and Cybersecurity department. Registration, team announcements and certificates ran on Luhive
      `,
    },
    az: {
      title: "OYU CyberAI Hackathon: iki gün, 20 komanda, bir qalib",
      shortSummary: "Bir gün qurmaq, bir gün təqdim etmək, 3000 AZN isə ZeroTrace-ə getdi",
      searchDescription:
        "Odlar Yurdu Universitetində keçirilən OYU CyberAI Hackathon 2026-dan qeydlər: 20 tələbə komandası, 10 finalçı, 3000 AZN-lik birinci yer ZeroTrace-in oldu",
      summary:
        "17-18 noyabrda Odlar Yurdu Universitetinin tələbələri AI ilə kibertəhlükəsizlik həlləri qurdu. 20 komanda iştirak etdi, 10-u finala çıxdı, qalib ZeroTrace oldu",
      place: "Odlar Yurdu Universiteti, Bakı",
      takeaways: [
        "Çox komanda güclü iş göstərdi, amma işləyən məhsul qurub ortaya qoyanlar az idi və finalı bu həll etdi",
        "Ən çox bal real təhlükəsizlik probleminə və texniki icraya verilirdi, hər birinə 100 baldan 25",
        "İki dəqiqəsi canlı demodursa, pitch üçün beş dəqiqə bəs edir",
      ],
      body: `
        ## Üç istiqamət

        Hər komanda üç istiqamətdən birində real təhlükəsizlik problemi seçməli idi. Birincisi phishing, scam və deepfake kimi təhdidləri AI ilə tapıb qarşısını almaq idi. İkincisi şəbəkələri, tətbiqləri və məlumatları qorumaq. Üçüncüsü isə insanla bağlı idi: aldadılmağı çətinləşdirən təlimlər, oyunlar və alətlər

        Bir qayda ciddi idi: testlər yalnız təşkilatçıların icazə verdiyi mühitdə aparıla bilərdi, başqasının sistemində yox

        ## Bir gün qurmaq, bir gün təqdim etmək

        Birinci gün qurmaq üçün idi. Proqram səhər 9-dan axşam 10:30-a qədər davam edirdi: üç building sprint və arada mentorlarla görüşlər

        Həmin gecə final üçün 10 komanda seçildi. Pitch günü hər komandanın problemi, həlli və canlı demonu göstərməyə 5 dəqiqəsi, münsiflərin sualları üçün isə daha 2 dəqiqəsi var idi

        ## Nəticələr

        Birinci yeri və 3000 AZN-i ZeroTrace, ikinci yeri və 2000 AZN-i Lucy, üçüncü yeri və 1000 AZN-i RedAct qazandı

        Mükafatlara Holberton School-un kursları da daxil idi: ilk üç komanda üçün Generative AI, dördüncü və beşinci yerlər üçün Cybersecurity
      `,
      aboutEvent: `
        OYU CyberAI Hackathon 2026 17-18 noyabr 2026-cı ildə Odlar Yurdu Universitetində, Bakı, Koroğlu Rəhimov küçəsi 13 ünvanında keçirildi. Hakatonda universitetin tələbələri 2-5 nəfərlik komandalarla iştirak edirdi

        Tədbiri universitetin Startap və İnkubasiya Mərkəzi İnformasiya texnologiyaları və Kibertəhlükəsizlik kafedrası ilə birlikdə təşkil etdi. Qeydiyyat, komandalara elanlar və sertifikatlar Luhive üzərindən aparıldı
      `,
    },
  },
});
