import { redirect } from "react-router";
import { Routes } from "~/shared/lib/routing/routes";

// /brand and /press are the addresses people guess; both live at /branding.
export function loader() {
  return redirect(Routes.branding, 301);
}
