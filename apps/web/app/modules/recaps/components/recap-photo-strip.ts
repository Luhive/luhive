/** A row of photos that scrolls sideways. It reaches the screen's edges on phones. */
export const photoStripClassName =
  "-mx-5 overflow-x-auto overscroll-x-contain px-5 scroll-px-5 [scrollbar-width:none] md:mx-0 md:px-0 md:scroll-px-0 [&::-webkit-scrollbar]:hidden";

/** Every photo has the same height and keeps its shape, so the next one peeks in. */
export const stripPhotoClassName =
  "h-[58vw] w-auto max-w-none rounded-xl sm:h-[340px] lg:h-[400px]";

/** A photo alone fills the column. */
export const singlePhotoClassName = "h-auto w-full max-w-[600px] rounded-xl";

/** The cover keeps its place while a recap opens or changes its language. */
export const COVER_TRANSITION_NAME = "recap-cover";
