// ============================================================
//  Everything in this file is publicly visible.
//  NAME, PLACE and EMAIL are only needed if you put StartRay online
//  as your own website (imprint). Otherwise leave them empty.
// ============================================================
const ME = {
  NAME: "",      // first and last name
  PLACE: "",     // postcode and town
  EMAIL: "",     // preferably an address just for this project
  BMC: "macrayitsolutions",   // Buy Me a Coffee name, the part after buymeacoffee.com/. Empty = no button.
  KOFI: "",      // Ko-fi name, the part after ko-fi.com/. Empty = no button.
  PAYPAL: ""     // PayPal.me name, the part after paypal.me/. Empty = no button.
};

// ===== Further settings, they work as they are =====
const onlyName = (s) => String(s || "").trim().replace(/[?#].*$/, "").replace(/\/+$/, "").replace(/^.*\//, "").replace(/^@/, "");   // a full link is fine too
window.SHOP_CONFIG = {
  // Quick amounts (visitors can also enter their own). Only shown if a link below contains {amount}.
  DONATE_AMOUNTS: [3, 5, 10, 20],
  // Sentence below the selected amount. Only write what you really do with the money.
  DONATE_TIERS: {
    3: { de: "Ein Kaffee fürs Weiterbauen.", en: "A coffee to keep building." },
    5: { de: "Eine SD-Karte zum Testen.", en: "An SD card for testing." },
    10: { de: "Ein Abend für eine neue Animation.", en: "An evening for a new animation." },
    20: { de: "Ein großer Schritt zum nächsten Automodell.", en: "A big step towards the next car model." }
  },
  // {amount} is replaced by the selected amount. Without an entry above (YOURNAME) no button appears.
  DONATE_METHODS: [
    { id: "bmc", label: "Buy Me a Coffee", url: "https://buymeacoffee.com/" + (onlyName(ME.BMC) || "YOURNAME") },
    { id: "kofi", label: "Ko-fi", url: "https://ko-fi.com/" + (onlyName(ME.KOFI) || "YOURNAME") },
    { id: "paypal", label: "PayPal", url: "https://www.paypal.me/" + (onlyName(ME.PAYPAL) || "YOURNAME") + "/{amount}EUR" }
    // More are possible, for example a Stripe payment link:
    // , { id: "stripe", label: "Karte / Apple Pay / Google Pay", labelEn: "Card / Apple Pay / Google Pay", url: "https://donate.stripe.com/YOUR_LINK" }
  ],
  // Available badges. Each one needs an image assets/badge_NAME.png. "None" and "Custom" are always there.
  BADGES: ["quattro"],
  REPORT_URL: "",
  // GitHub project where test reports open
  GITHUB: "MacRayItSolutions/startray",
  SUPPORT_ON: !!(ME.BMC || ME.KOFI || ME.PAYPAL),
  REPORT_EMAIL: ME.EMAIL,
  // Where the site is hosted, for the privacy notice: "github" or "own"
  HOST: "github",
  OWNER_NAME: ME.NAME,
  OWNER_ADDRESS: ME.PLACE,
  OWNER_EMAIL: ME.EMAIL,
  OWNER_UID: ""   // only if you have one
};
