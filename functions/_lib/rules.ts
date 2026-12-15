/**
 * IceLux loyalty program rules.
 *
 * This is the ONLY file that needs to change when the reward rules are final.
 * Everything else (customer card, staff page, reward tracking) reads from here.
 *
 * How it works:
 *  - Each completed detail earns one stamp.
 *  - A card holds `cardSize` stamps. When it fills, the next stamp starts a new card.
 *  - Each reward unlocks when the current card reaches `stamps` stamps.
 *    Rewards repeat on every new card.
 *  - Staff mark a reward as used when the customer redeems it.
 */
export const LOYALTY = {
  programName: "IceLux Rewards",

  /** Stamps on one full card. */
  cardSize: 10,

  /**
   * Rewards on each card. `key` must stay the same once customers start
   * redeeming (it's how redemptions are tracked); `title` and `detail` can change.
   * PLACEHOLDERS: replace with the real rules.
   */
  rewards: [
    { key: "r5",  stamps: 5,  title: "Reward coming soon", detail: "Reward details will be announced." },
    { key: "r10", stamps: 10, title: "Reward coming soon", detail: "Reward details will be announced." },
  ],

  /** Optional ongoing member perk shown on every card (e.g. a member rate). null hides it. */
  memberPerk: null as string | null,

  /** Services staff can pick from when adding a stamp. */
  services: [
    "IceLux Signature",
    "Blue Diamond Signature",
    "The Lux Refresh",
    "The Diamond Lounge",
    "Diamond Lux Finish",
    "Commercial / Fleet",
    "Other",
  ],
};

export type Reward = (typeof LOYALTY.rewards)[number];
