import { definePost } from "~/modules/blog/model/blog-schema";

/**
 * A draft that shows the layout. Nothing in it happened. Copy it to start a new recap
 * (docs/blog.md), and keep this one a draft.
 */
export default definePost({
  status: "draft",
  eventDate: "2026-01-15",
  author: "Sample Author",
  community: { slug: "sample-community", name: "Sample Community" },
  eventSlug: "sample-event",
  eventName: "Sample Event",
  cover: {
    file: "cover.jpg",
    width: 1600,
    height: 1067,
    alt: {
      en: "Placeholder for the cover photo",
      az: "Əsas foto üçün yer",
    },
  },
  photos: [
    {
      file: "photo-1.jpg",
      width: 1600,
      height: 1067,
      alt: { en: "Placeholder for a wide photo", az: "Enli foto üçün yer" },
      caption: {
        en: "Sample caption: say who is in the photo and what they are doing",
        az: "Nümunə izah: fotoda kim var və nə edir",
      },
    },
    {
      file: "photo-2.jpg",
      width: 1200,
      height: 1500,
      alt: { en: "Placeholder for a tall photo", az: "Hündür foto üçün yer" },
    },
  ],
  text: {
    en: {
      title: "Sample recap: this event did not happen",
      shortSummary: "A sample that shows how a recap looks. The event, people and place are not real",
      searchDescription: "Recap of the event at the venue in the city: who spoke and what about",
      summary:
        "This is a sample recap, and the event in it did not happen. In a real one, two sentences here say what the event was about and why it mattered",
      place: "Sample Venue, Baku",
      speakers: [
        { name: "Sample Speaker One", role: "What they do, in a few words" },
        { name: "Sample Speaker Two" },
      ],
      takeaways: [
        "The first takeaway is one idea a reader can use without having been there",
        "The second names something concrete: a tool, a number or a mistake",
        "The third can be a question the room did not agree on",
      ],
      body: `
        The first paragraph sets the scene. Who came, what brought them together, and what
        happened first. Keep it short and write it the way you would tell a friend

        The next paragraph follows one person or one idea. Names and small facts make a recap
        worth reading, so choose the ones you can stand behind

        ## A heading for a longer recap

        A line that starts with two number signs is a heading. Use one or two of them when the
        text is long, and leave them out when it is not

        The last paragraph says what comes next for this community, if anything is planned
      `,
      fromTheRoom:
        "This box holds one small true detail that only somebody who was there would know",
      aboutEvent:
        "Say what the event was, when and where it took place and who ran it, for a reader who has never heard of it. Then say in one sentence what the community does",
    },
    az: {
      title: "Nümunə qeyd: bu tədbir keçirilməyib",
      shortSummary: "Qeydin necə göründüyünü göstərən nümunə. Tədbir, insanlar və məkan real deyil",
      searchDescription: "Şəhərdəki məkanda keçirilən tədbirdən qeydlər: kim danışdı və nə haqqında",
      summary:
        "Bu, nümunə qeyddir və burada təsvir olunan tədbir keçirilməyib. Real qeyddə bu iki cümlə tədbirin nə haqqında olduğunu və niyə vacib olduğunu deyir",
      place: "Nümunə məkan, Bakı",
      speakers: [
        { name: "Birinci Nümunə Spiker", role: "Nə işlə məşğul olduğu, bir neçə sözlə" },
        { name: "İkinci Nümunə Spiker" },
      ],
      takeaways: [
        "Birinci fikir oxucunun tədbirdə olmadan da istifadə edə biləcəyi bir ideyadır",
        "İkinci fikir konkret bir şeydən danışır: alət, rəqəm və ya səhv",
        "Üçüncü fikir zalın razılaşmadığı bir sual ola bilər",
      ],
      body: `
        Birinci abzas səhnəni qurur. Kim gəldi, onları nə bir araya gətirdi və əvvəlcə nə baş
        verdi. Qısa yaz, dostuna danışdığın kimi

        Növbəti abzas bir insanın və ya bir ideyanın ardınca gedir. Qeydi oxumağa dəyər edən
        adlar və kiçik faktlardır, ona görə əmin olduqlarını seç

        ## Uzun qeyd üçün başlıq

        İki diyez işarəsi ilə başlayan sətir başlıqdır. Mətn uzundursa, bir və ya iki başlıq
        işlət, qısadırsa, heç işlətmə

        Son abzas bu icmanı bundan sonra nə gözlədiyini deyir, əgər plan varsa
      `,
      fromTheRoom: "Bu qutuda yalnız orada olan adamın biləcəyi kiçik və doğru bir detal olur",
      aboutEvent:
        "Tədbir haqqında heç nə eşitməmiş oxucu üçün onun nə olduğunu, nə vaxt və harada keçdiyini, kimin təşkil etdiyini de. Sonra icmanın nə etdiyini bir cümlə ilə de",
    },
  },
});
