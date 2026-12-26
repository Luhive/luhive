import { OG_IMAGE_HEIGHT, OG_IMAGE_WIDTH } from "~/shared/lib/og/og-factory";

const INK = "#141414";
const MUTED = "#6b6b6b";

const MARGIN = 72;
const TILE = { width: 500, height: 486, radius: 28 };
const SMALL_TILE = { width: 242, height: 235, radius: 22, gap: 16 };
const CALENDAR_RATIO = 265 / 340;
/** The list shows this many photos and the calendar, two by two. */
export const LIST_PHOTO_COUNT = 3;
const TEXT_WIDTH = OG_IMAGE_WIDTH - 2 * MARGIN - TILE.width - 56;
/** Longer titles get smaller letters. */
const SHORT_TITLE = 24;
const LONG_TITLE = 60;

type BlogOgTemplateProps = {
  title: string;
  /** One quiet line or two below the title. */
  text: string;
  /** The last line: the community of a post, or the address of the list. */
  source: { name: string; logoUrl: string | null };
  /** The cover of a post, `LIST_PHOTO_COUNT` photos for the list, or none for the calendar alone. */
  photoUrls: string[];
  calendarUrl: string;
  markUrl: string;
};

/** One design for the list and for a post: words on the left, a tile on the right. */
export function BlogOgTemplate({
  title,
  text,
  source,
  photoUrls,
  calendarUrl,
  markUrl,
}: BlogOgTemplateProps) {
  const titleSize = title.length < SHORT_TITLE ? 64 : title.length > LONG_TITLE ? 42 : 48;
  return (
    <div
      style={{
        width: OG_IMAGE_WIDTH,
        height: OG_IMAGE_HEIGHT,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: `0 ${MARGIN}px`,
        backgroundColor: "#ffffff",
        fontFamily: "Geologica",
        fontWeight: 500,
        color: INK,
      }}
    >
      <div
        style={{
          width: TEXT_WIDTH,
          height: TILE.height,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <img src={markUrl} width={32} height={32} />
          <div style={{ display: "flex", fontSize: 30, letterSpacing: -1.2 }}>Luhive</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div
            style={{
              display: "flex",
              fontSize: titleSize,
              letterSpacing: titleSize * -0.04,
              lineHeight: 1.15,
              textWrap: "balance",
            }}
          >
            {title}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 27,
              letterSpacing: -0.8,
              lineHeight: 1.35,
              textWrap: "balance",
              color: MUTED,
            }}
          >
            {text}
          </div>
        </div>

        <div style={{ height: 40, display: "flex", alignItems: "center", gap: 12 }}>
          {source.logoUrl && (
            <img
              src={source.logoUrl}
              width={40}
              height={40}
              style={{ borderRadius: 20, objectFit: "cover" }}
            />
          )}
          <div style={{ display: "flex", fontSize: 26, letterSpacing: -0.8 }}>
            {source.name}
          </div>
        </div>
      </div>

      {photoUrls.length === LIST_PHOTO_COUNT ? (
        <div
          style={{
            width: TILE.width,
            height: TILE.height,
            display: "flex",
            flexWrap: "wrap",
            gap: SMALL_TILE.gap,
          }}
        >
          {photoUrls.map((url) => (
            <Tile key={url} {...SMALL_TILE} photoUrl={url} calendarUrl={calendarUrl} />
          ))}
          <Tile {...SMALL_TILE} calendarUrl={calendarUrl} />
        </div>
      ) : (
        <Tile {...TILE} photoUrl={photoUrls[0]} calendarUrl={calendarUrl} />
      )}
    </div>
  );
}

type TileProps = {
  width: number;
  height: number;
  radius: number;
  photoUrl?: string;
  calendarUrl: string;
};

/** A photo, or the calendar without one. */
function Tile({ width, height, radius, photoUrl, calendarUrl }: TileProps) {
  const calendarHeight = Math.round(height * 0.7);
  return (
    <div
      style={{
        width,
        height,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        borderRadius: radius,
        backgroundColor: "#fdeee5",
      }}
    >
      {photoUrl ? (
        <img
          src={photoUrl}
          width={width}
          height={height}
          style={{ objectFit: "cover", borderRadius: radius }}
        />
      ) : (
        <img
          src={calendarUrl}
          width={Math.round(calendarHeight * CALENDAR_RATIO)}
          height={calendarHeight}
        />
      )}
    </div>
  );
}
