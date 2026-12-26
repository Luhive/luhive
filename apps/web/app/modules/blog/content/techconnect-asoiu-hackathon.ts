import { definePost } from "~/modules/blog/model/blog-schema";

export default definePost({
  status: "published",
  eventDate: "2026-11-06",
  publishedOn: "2026-12-27",
  author: "Ali Aliyev",
  community: { slug: "techconnect", name: "Tech Connect" },
  eventSlug: "tech-connect-hackathon",
  eventName: "TechConnect Week '26 - ASOIU Hackathon",
  cover: {
    file: "cover.jpg",
    width: 1600,
    height: 1067,
    alt: {
      en: "Teams work on laptops at tables across the university hall",
      az: "Komandalar universitet zalında masaların arxasında noutbukda işləyir",
    },
  },
  photos: [
    {
      file: "photo-1.jpg",
      width: 1600,
      height: 1067,
      alt: {
        en: "Two people stand and talk to a team at a table full of laptops and cables",
        az: "İki nəfər noutbuk və kabellərlə dolu masanın yanında komanda ilə danışır",
      },
    },
    {
      file: "photo-2.jpg",
      width: 1600,
      height: 1067,
      alt: {
        en: "Two participants at their laptops, with two people holding phones behind them",
        az: "Noutbuk arxasında iki iştirakçı, arxalarında isə telefonla iki nəfər",
      },
    },
    {
      file: "photo-3.jpg",
      width: 1600,
      height: 1067,
      alt: {
        en: "Two participants show their project on a laptop to the people at the table",
        az: "İki iştirakçı layihəsini noutbukda masadakılara göstərir",
      },
    },
    {
      file: "photo-4.jpg",
      width: 1600,
      height: 1067,
      alt: {
        en: "A speaker in a checked shirt at the university podium",
        az: "Damalı köynəkli çıxışçı universitetin kürsüsündə",
      },
    },
    {
      file: "photo-5.jpg",
      width: 1600,
      height: 1067,
      alt: {
        en: "The third-place team on stage next to a white piano",
        az: "Üçüncü yeri tutan komanda səhnədə, ağ pianonun yanında",
      },
    },
    {
      file: "photo-6.jpg",
      width: 1600,
      height: 1067,
      alt: {
        en: "The second-place team on stage with gift bags, the results on the screen behind them",
        az: "İkinci yeri tutan komanda hədiyyələrlə səhnədə, arxadakı ekranda nəticələr",
      },
    },
    {
      file: "photo-7.jpg",
      width: 1600,
      height: 1067,
      alt: {
        en: "The winning team on stage with gift bags",
        az: "Qalib komanda hədiyyələrlə səhnədə",
      },
    },
  ],
  text: {
    en: {
      title: "TechConnect Hackathon at ASOIU: 21 teams, one afternoon, AI for HR",
      shortSummary: "Planned in a day and a half, built in an afternoon, won by QuantumStack",
      searchDescription:
        "Recap of the TechConnect Week '26 hackathon at ASOIU in Baku: 21 teams built AI tools for HR in one afternoon, and QuantumStack took first place",
      summary:
        "On 6 November teams came to ASOIU to build AI tools for HR in one afternoon. Almost 40 teams applied, 27 were accepted and 21 were scored by the jury. QuantumStack won",
      place: "ASOIU, Baku",
      takeaways: [
        "A working product counted for more than anything else, 30 points out of 100",
        "Splitting the plan into selection, process and ending made a day and a half enough",
        "The ending matters more than it seems, because everyone's effort deserves to be valued",
      ],
      body: `
        ## The task

        The theme was automating HR with AI. Teams of two to five could choose one of four problems: screening CVs, building a CV that fits a job post, automating hiring documents, or keeping a talent database that finds the right people for a new role

        You didn't have to be an AI expert to join. The day was planned to start with a short training, and then it was time to build

        ## A day and a half to prepare

        It was the first time we carried the full responsibility for a hackathon this big, and we had a day and a half to plan it. We split the work into three parts: selection, process and ending

        Almost 40 teams applied in one night. We went through their plans and accepted 27

        ## The results

        Five judges scored 21 teams on five things: a working product, the problem and its value, technical depth, business potential and the pitch

        QuantumStack took first place, Focus came second and OfferGuard third
      `,
      fromTheRoom:
        "Small problems came up during the day and were solved quickly. At the end it wasn't only the winners who got something with their name on it: the members of all 21 teams received a personal certificate",
      aboutEvent: `
        The TechConnect AI Hackathon took place on Friday, 6 November 2026, from 13:00 to 18:00 at Azerbaijan State Oil and Industry University (ASOIU) in Baku. It was part of TechConnect Week '26, a week of AI sessions at ten universities with a main event at Baku Events Hall on 7 November

        Tech Connect held it together with Cursor Community, with prizes from AzInTelecom and ALAS. Registration, team selection and certificates ran on Luhive
      `,
    },
    az: {
      title: "ADNSU-da TechConnect Hackathon: 21 komanda, bir günorta, HR üçün AI",
      shortSummary: "Gün yarıma planlandı, bir günortaya quruldu, qalib QuantumStack oldu",
      searchDescription:
        "TechConnect Week '26 çərçivəsində ADNSU-da keçirilən hackathondan qeydlər: 21 komanda bir günortaya HR üçün AI həlləri qurdu, qalib QuantumStack oldu",
      summary:
        "6 noyabrda komandalar bir günortaya HR üçün AI həlləri qurmaq üçün ADNSU-ya gəldi. 40-a yaxın komanda müraciət etdi, 27-si qəbul olundu, 21-ni münsiflər qiymətləndirdi. Qalib QuantumStack oldu",
      place: "ADNSU, Bakı",
      takeaways: [
        "Ən çox bal işlək məhsula verilirdi, 100 baldan 30-u",
        "Planı seçim, proses və sonluq kimi üç hissəyə böləndə gün yarım bəs etdi",
        "Sonluq düşünüləndən daha önəmlidir, çünki hər kəsin əməyi dəyər görməlidir",
      ],
      body: `
        ## Tapşırıq

        Mövzu HR proseslərinin AI ilə avtomatlaşdırılması idi. 2-5 nəfərlik komandalar dörd istiqamətdən birini seçə bilərdi: CV-lərin seçilməsi, vakansiyaya uyğun CV hazırlanması, işə qəbul sənədlərinin avtomatlaşdırılması və ya yeni vakansiyaya uyğun adamı tapan namizəd bazası

        Qoşulmaq üçün AI mütəxəssisi olmaq lazım deyildi. Plana görə gün qısa təlimlə başlayır, sonra isə qurmaq vaxtı gəlirdi

        ## Hazırlığa gün yarım

        İlk dəfə idi ki, bu boyda hackathonun məsuliyyətini tam götürürdük və planlamağa gün yarım vaxtımız var idi. İşi üç hissəyə böldük: seçim, proses, sonluq

        Bir gecədə 40-a yaxın komanda müraciət etdi. Planlarına baxıb 27-sini qəbul etdik

        ## Nəticələr

        Beş münsif 21 komandanı beş meyar üzrə qiymətləndirdi: işlək məhsul, problem və dəyər, texniki dərinlik, biznes potensialı və təqdimat

        Birinci yeri QuantumStack, ikinci yeri Focus, üçüncü yeri isə OfferGuard tutdu
      `,
      fromTheRoom:
        "Gün ərzində xırda problemlər oldu, amma tez həll etdik. Sonda isə üzərində öz adı olan sertifikatı yalnız qaliblər yox, 21 komandanın hamısının üzvləri aldı",
      aboutEvent: `
        TechConnect AI Hackathon 6 noyabr 2026, cümə günü saat 13:00-dan 18:00-dək Bakıda, Azərbaycan Dövlət Neft və Sənaye Universitetində (ADNSU) keçirildi. O, TechConnect Week '26-nın bir hissəsi idi: həftə boyu on universitetdə AI görüşləri, 7 noyabrda isə Baku Events Hall'da əsas tədbir

        Hackathonu Tech Connect Cursor Community ilə birgə keçirdi, mükafatlar AzInTelecom və ALAS-dan idi. Qeydiyyat, komandaların seçimi və sertifikatlar Luhive üzərindən aparıldı
      `,
    },
  },
});
