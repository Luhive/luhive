import { definePost } from "~/modules/blog/model/blog-schema";

/**
 * A draft that shows a guide without photos. Nothing in it is advice. Copy it to start a new guide or
 * story (docs/blog.md), and keep this one a draft.
 */
export default definePost({
  category: "guide",
  status: "draft",
  publishedOn: "2026-01-20",
  author: "Sample Author",
  text: {
    en: {
      title: "Sample guide: this is not real advice",
      shortSummary: "A sample that shows how a guide looks without photos.",
      takeaways: [
        "The first takeaway is something a reader can do today.",
        "The second names something concrete: a tool, a number or a mistake.",
        "The third says when this advice does not fit.",
      ],
      body: `
        The first paragraph names the problem and who has it. Keep it short, so the reader knows
        in a few seconds that this guide is for them.

        ## A heading for the first step

        Say what to do, then why it works. One small example helps more than a long explanation.

        ## A heading for the next step

        Headings carry a guide, because most readers look for one step and leave. Use as many as
        there are steps.

        The last paragraph says what to try first.
      `,
    },
    az: {
      title: "Nümunə bələdçi: buradakılar real məsləhət deyil",
      shortSummary: "Bələdçinin fotosuz necə göründüyünü göstərən nümunə.",
      takeaways: [
        "Birinci fikir oxucunun elə bu gün edə biləcəyi bir işdir.",
        "İkinci fikir konkret bir şeydən danışır: alət, rəqəm və ya səhv.",
        "Üçüncü fikir bu məsləhətin nə vaxt uyğun olmadığını deyir.",
      ],
      body: `
        Birinci abzas problemi və onun kimə aid olduğunu deyir. Qısa yaz ki, oxucu bələdçinin
        onun üçün olduğunu bir neçə saniyəyə bilsin.

        ## Birinci addım üçün başlıq

        Əvvəlcə nə etməyi, sonra bunun niyə işlədiyini de. Kiçik bir nümunə uzun izahdan daha
        çox kömək edir.

        ## Növbəti addım üçün başlıq

        Bələdçini başlıqlar daşıyır, çünki oxucuların çoxu bir addımı axtarır və gedir. Neçə
        addım varsa, o qədər başlıq işlət.

        Son abzas nədən başlamağı deyir.
      `,
    },
  },
});
