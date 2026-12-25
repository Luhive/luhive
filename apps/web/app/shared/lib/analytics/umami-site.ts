const LUHIVE_HOSTNAME = "luhive.com";

/**
 * How the Umami script is set up on one address. A club's visits go to the same Umami website as
 * Luhive's, and are told apart there by hostname or by the tag.
 */
export function getUmamiSite(clubHostname: string | undefined) {
  // Addresses that are not on luhive.com are local or for tests. Their visits are never counted.
  if (!clubHostname?.endsWith(`.${LUHIVE_HOSTNAME}`)) {
    return { hostUrl: `https://${LUHIVE_HOSTNAME}`, tag: "main", domains: LUHIVE_HOSTNAME };
  }
  // A club sends through its own address: a browser blocks sending to luhive.com from there.
  return { hostUrl: `https://${clubHostname}`, tag: "club", domains: clubHostname };
}
