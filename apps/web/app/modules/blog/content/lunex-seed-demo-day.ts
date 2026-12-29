import { definePost } from "~/modules/blog/model/blog-schema";

export default definePost({
  status: "published",
  eventDate: "2026-12-27",
  publishedOn: "2026-12-30",
  author: "Ali Aliyev",
  community: {
    slug: "lunexcommunity",
    name: "LuneX Community",
  },
  eventSlug: "lunex-seed-demo-day",
  eventName: "LuneX Seed Demo Day",
  cover: {
    file: "cover.jpg",
    width: 1600,
    height: 1067,
    alt: {
      en: "Group photo of the participants on and in front of the stage at LuneX Seed Demo Day",
      az: "LuneX Seed Demo Day iştirakçılarının səhnədə və səhnənin önündə qrup şəkli",
    },
  },
  photos: [
    {
      file: "photo-1.jpg",
      width: 1200,
      height: 800,
      alt: {
        en: "A speaker at the podium next to a slide about how LuneX grew from a hackathon team into a community",
        az: "Kürsüdə çıxış edən şəxs və LuneX-in hakaton komandasından icmaya necə çevrildiyini göstərən slayd",
      },
    },
    {
      file: "photo-2.jpg",
      width: 1200,
      height: 1178,
      alt: {
        en: "A presenter shows a debate platform with an AI judge on the big screen",
        az: "Təqdimatçı böyük ekranda AI hakimi olan debat platformasını göstərir",
      },
    },
    {
      file: "photo-3.jpg",
      width: 1200,
      height: 800,
      alt: {
        en: "Two presenters at the podium next to a QR code for Tabex",
        az: "İki təqdimatçı kürsüdə, yanlarında Tabex-in QR kodu",
      },
    },
    {
      file: "photo-4.jpg",
      width: 1200,
      height: 800,
      alt: {
        en: "A participant shows something on a phone to two people with papers on the table",
        az: "İştirakçı qarşısında sənədlər olan iki nəfərə telefonunda nəsə göstərir",
      },
    },
    {
      file: "photo-5.jpg",
      width: 1200,
      height: 800,
      alt: {
        en: "Participants stand in a circle and listen to one person talk",
        az: "İştirakçılar dairə qurub danışan bir nəfəri dinləyir",
      },
    },
  ],
  text: {
    en: {
      title: "LuneX Seed Demo Day: teenage founders show what they built in three weeks",
      shortSummary: "44 applications, 22 teams, three weeks online, then a real stage in Baku",
      searchDescription:
        "Recap of LuneX Seed Demo Day at the Azerbaijan Innovation Center in Baku: founders aged 14 to 19 pitched after a three-week incubation program",
      summary:
        "On 27 December the finalists of LuneX Seed, an online incubation program for founders aged 14 to 19, pitched their projects in Baku. The program got 44 applications and worked with 22 teams for three weeks",
      place: "Azerbaijan Innovation Center, Baku",
      takeaways: [
        "Three weeks is enough to get from an idea to something you can open on a big screen",
        "A live demo says more than a slide: one team ran its debate platform in the browser, another put a QR code on the screen",
        "LuneX itself started as a hackathon team, because there were few events for school students",
      ],
      body: `
        ## From a hackathon team to a community

        The day had a short story about LuneX itself. It began with a simple problem: there were few events for school students. A team came together, took first place at a Teens in AI hackathon and kept going

        Since then LuneX has given more than 500 books to schools and grown into a community for people aged 14 to 20 who are interested in technology and startups. LuneX Seed is its incubation program

        ## What was on the screen

        One project was a debate platform with an AI judge. Two people debate by video, take turns in timed rounds and get a score. Logic counts for 30 percent, facts and evidence for 25, and cross-examination for another 25

        The topic on the screen fit the room well: AI should not replace human work in creative industries

        Another team presented Tabex, with its QR code on the big screen

        ## What comes next

        LuneX has two hackathons planned for January 2027: one with ElevenLabs on 16 and 17 January, and Teens in AI on 30 and 31 January
      `,
      fromTheRoom:
        "The debate platform listens to how you speak, not only to what you say. During the demo it showed a warning: too loud, shouting costs points",
      aboutEvent: `
        LuneX Seed Demo Day took place on Sunday, 27 December 2026, from 11:00 to 14:00 at the Azerbaijan Innovation Center, 93 Ataturk Avenue, Baku. It was the final of LuneX Seed, a three-week online incubation program for young people aged 14 to 19, with 12 finalist teams on the program

        It was organized by LuneX Community, a non-profit community of young builders in Azerbaijan, with the support of CodeCrafters. Registration ran on Luhive
      `,
    },
    az: {
      title: "LuneX Seed Demo Day: gənc founder'lər üç həftədə nə qurduqlarını göstərdi",
      shortSummary: "44 müraciət, 22 komanda, üç həftə onlayn iş, sonra isə Bakıda əsl səhnə",
      searchDescription:
        "Azərbaycan İnnovasiya Mərkəzində keçirilən LuneX Seed Demo Day-dən qeydlər: 14-19 yaşlı gənclər üç həftəlik inkubasiyadan sonra layihələrini təqdim etdi",
      summary:
        "27 dekabrda 14-19 yaşlı gənclər üçün onlayn inkubasiya proqramı olan LuneX Seed-in finalçıları Bakıda layihələrini təqdim etdi. Proqrama 44 müraciət gəlmişdi, 22 komanda üç həftə işlədi",
      place: "Azərbaycan İnnovasiya Mərkəzi, Bakı",
      takeaways: [
        "İdeyadan böyük ekranda açıb göstərə biləcəyin bir şeyə çatmaq üçün üç həftə bəs edir",
        "Canlı demo slayddan çox şey deyir: bir komanda debat platformasını brauzerdə işə saldı, digəri ekrana QR kod qoydu",
        "LuneX özü də hakaton komandası kimi başlayıb, çünki məktəblilər üçün tədbir az idi",
      ],
      body: `
        ## Hakaton komandasından icmaya

        Tədbirdə LuneX-in öz hekayəsi də danışıldı. Hər şey sadə bir problemdən başlayıb: məktəblilər üçün tədbir az idi. Bir komanda yığışıb, Teens in AI hakatonunda birinci yeri tutub və davam edib

        O vaxtdan LuneX məktəblərə 500-dən çox kitab verib və texnologiya, startapla maraqlanan 14-20 yaşlı gənclərin icmasına çevrilib. LuneX Seed isə onun inkubasiya proqramıdır

        ## Ekranda nə var idi

        Layihələrdən biri AI hakimi olan debat platforması idi. İki nəfər video ilə debat edir, vaxtı məhdud olan mərhələlərdə növbə ilə danışır və bal alır. Məntiqi ardıcıllıq 30 faiz, faktlar və sübutlar 25, çarpaz sual-cavab da 25 faizdir

        Ekrandakı mövzu da zala uyğun idi: süni intellekt yaradıcı sənayelərdə insan əməyini əvəz etməməlidir

        Başqa bir komanda Tabex-i təqdim etdi, QR kodu da böyük ekranda idi

        ## Bundan sonra

        LuneX 2027-ci ilin yanvarına iki hakaton planlaşdırır: 16-17 yanvarda ElevenLabs hakatonu, 30-31 yanvarda isə Teens in AI
      `,
      fromTheRoom:
        "Debat platforması təkcə nə dediyini yox, necə dediyini də dinləyir. Demo vaxtı ekranda xəbərdarlıq çıxdı: çox ucadan, qışqırıq bal aparır",
      aboutEvent: `
        LuneX Seed Demo Day 27 dekabr 2026-cı il, bazar günü saat 11:00-dan 14:00-dək Azərbaycan İnnovasiya Mərkəzində, Bakı, Atatürk prospekti 93 ünvanında keçirildi. Bu, 14-19 yaşlı gənclər üçün üç həftəlik onlayn inkubasiya proqramı olan LuneX Seed-in finalı idi, proqramda 12 finalçı komanda var idi

        Tədbiri Azərbaycanda gənclərin qeyri-kommersiya icması olan LuneX Community CodeCrafters-in dəstəyi ilə təşkil etdi. Qeydiyyat Luhive üzərindən aparıldı
      `,
    },
  },
});
