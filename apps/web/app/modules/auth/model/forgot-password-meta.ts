import { authPageMeta } from "~/modules/auth/model/auth-texts";

export function meta({ matches }: { matches?: ({ id: string; loaderData?: unknown } | undefined)[] }) {
  return authPageMeta(matches, "forgotPassword");
}
