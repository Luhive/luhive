import { definePost } from "~/modules/blog/model/blog-schema";

export default definePost({
  status: "published",
  eventDate: "2026-12-19",
  publishedOn: "2026-12-27",
  author: "Ali Aliyev",
  community: { slug: "summeet", name: "SumMeet Community" },
  eventSlug: "summeet-founder-meet-xengelethon",
  eventName: "Xəngələthon - SumMeet Founder Meet",
  cover: {
    file: "cover.jpg",
    width: 1600,
    height: 1067,
    alt: {
      en: "Ten people sit around a long table with plates of xəngəl",
      az: "On nəfər üstündə xəngəl olan uzun süfrənin ətrafında oturub",
    },
  },
  photos: [
    {
      file: "photo-1.jpg",
      width: 1280,
      height: 720,
      alt: {
        en: "Five people in winter jackets take a selfie on a train in the evening",
        az: "Qış gödəkçəli beş nəfər axşam qatarda selfi çəkir",
      },
    },
    {
      file: "photo-2.jpg",
      width: 1200,
      height: 1200,
      alt: {
        en: "The pixel art poster of Xəngələthon: three people at a table with xəngəl",
        az: "Xəngələthon'un piksel posteri: xəngəl süfrəsində üç nəfər",
      },
    },
  ],
  text: {
    en: {
      title: "Xəngələthon: founders, ideas and xəngəl in Sumgait",
      shortSummary: "San Francisco has Founder Feast, London has ScaleUp Dinners, and Sumgait has xəngəl",
      searchDescription:
        "Recap of Xəngələthon, the SumMeet founder meetup in Sumgait, Azerbaijan: no pitches and no slides, only founders, ideas and a table of xəngəl",
      summary:
        "On 19 December SumMeet put founders around one table in Sumgait. There was no stage and no pitch, only conversation and xəngəl, a traditional Azerbaijani dish of hand-cut pasta with meat",
      place: "Sumgait, Azerbaijan",
      body: `
        ## Why a table

        Most founder events here are a room, a screen and a stage. We wanted to see what happens when it's just a table

        ## TAM, SAM, SOM and SUM

        How big can the market of one community get? We did the math

        TAM is every founder in Azerbaijan. SAM is the founders who eat xəngəl. SOM is the founders who love xəngəl and are free on a Saturday. And SUM is the founders who get up and go to Sumgait for it, the ones in the photo

        Even in a niche this small, people came
      `,
      fromTheRoom:
        "Almost everyone at the table came from Baku. Only two were from Sumgait, and they were the organizers. Dear founders of Sumgait, next time we'll wait for you in Baku",
      aboutEvent: `
        Xəngələthon was an informal meetup for startup founders and people with an idea. It took place on Saturday, 19 December 2026, from 16:00 to 18:00 at a restaurant in Sumgait. Seats were limited, and everyone paid for their own order

        SumMeet organized it together with Luhive. SumMeet is a community in Sumgait for curious minds, builders and innovators
      `,
    },
    az: {
      title: "Xəngələthon: Sumqayıtda founder'lər, ideyalar və xəngəl",
      shortSummary: "San-Fransiskoda Founder Feast, Londonda ScaleUp Dinners, Sumqayıtda isə xəngəl",
      searchDescription:
        "SumMeet'in Sumqayıtda keçirdiyi Xəngələthon'dan qeydlər: pitch yox, slayd yox, sadəcə founder'lər, ideyalar və xəngəl süfrəsi",
      summary:
        "19 dekabrda SumMeet founder'ləri Sumqayıtda bir süfrə ətrafına yığdı. Nə səhnə var idi, nə pitch, sadəcə söhbət və xəngəl",
      place: "Sumqayıt",
      body: `
        ## Niyə süfrə

        Burada founder tədbirlərinin çoxu otaq, ekran və səhnədən ibarətdir. Biz isə yalnız süfrə olanda nə baş verdiyini görmək istədik

        ## TAM, SAM, SOM və SUM

        Bir community'nin bazarı nə qədər ola bilər? Hesabladıq

        TAM Azərbaycandakı bütün founder'lərdir. SAM xəngəl yeyən founder'lərdir. SOM şənbə günü işi olmayan və xəngəl yeməyi sevən founder'lərdir. SUM isə bunun üçün durub Sumqayıta gedən founder'lərdir, yəni şəkildəkilər

        Bu qədər nişə düşsək də, maraq oldu
      `,
      fromTheRoom:
        "Süfrədəkilərin demək olar hamısı Bakıdan gəlmişdi. Sumqayıtdan cəmi 2 nəfər var idi, onlar da təşkilatçı idi. Əziz Sumqayıtlı founder'lər, gələn dəfə sizi Bakıya gözləyəcəyik",
      aboutEvent: `
        Xəngələthon startap quranlar və ideya sahibləri üçün qeyri-rəsmi görüş idi. Tədbir 19 dekabr 2026, şənbə günü saat 16:00-dan 18:00-dək Sumqayıtda, restoranda keçirildi. Yerlər məhdud idi və hər kəs öz sifarişini özü ödədi

        Tədbiri SumMeet Luhive ilə birlikdə təşkil etdi. SumMeet Sumqayıtda maraqlı insanları, quranları və innovatorları birləşdirən icmadır
      `,
    },
  },
});
