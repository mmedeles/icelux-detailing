// Shared package pricing used by the Packages and Commercial / Fleet pages.

export const ICE = "#0BBFFF";
export const ICE_LIGHT = "#8EDFFF";
export const MUTED = "#8CA9BD";

export type DetailPackage = {
  id: string;
  badge: string;
  featured: boolean;
  badgeStyle: React.CSSProperties;
  name: string;
  label: string;
  description: string;
  services: string[];
  prices: [number, number, number]; // Sedan, SUV / Truck, Large SUV
  commercialVan: number;            // Small commercial van
  warning: string | null;
};

export const vehicleSizes = ["Sedan", "SUV / Truck", "Large SUV"] as const;

export const allPackages: DetailPackage[] = [
  {
    id: "signature", badge: "Most Popular", featured: true,
    badgeStyle: { background: "rgba(11,191,255,0.18)", color: ICE, border: "1px solid rgba(11,191,255,0.40)" },
    name: "IceLux Signature", label: "Full Interior & Exterior Detail",
    description: "A complete inside-and-out detail for a full restoration of your vehicle.",
    services: ["Full interior vacuum", "Surface & door jamb cleaning", "Interior glass cleaning", "Exterior hand wash & rinse", "Wheel & tire cleaning", "Tire dressing", "Bug removal", "Exterior glass cleaning"],
    prices: [175, 215, 255], commercialVan: 285, warning: null,
  },
  {
    id: "blue-diamond", badge: "Best of the Best", featured: false,
    badgeStyle: { background: "rgba(11,191,255,0.08)", color: ICE_LIGHT, border: "1px solid rgba(43,203,255,0.25)" },
    name: "Blue Diamond Signature", label: "Ultimate Detail Package",
    description: "Our most comprehensive package. The IceLux Signature plus premium restoration and protection.",
    services: ["Everything in IceLux Signature", "Clay bar treatment", "IceLux Shield protection", "Exterior trim restoration", "Interior dressing", "Engine bay detail"],
    prices: [275, 325, 375], commercialVan: 410, warning: null,
  },
  {
    id: "luxe-refresh", badge: "Maintenance", featured: false,
    badgeStyle: { background: "rgba(11,191,255,0.05)", color: MUTED, border: "1px solid rgba(43,203,255,0.15)" },
    name: "The Lux Refresh", label: "Maintenance Detail",
    description: "Keep your vehicle fresh between full details.",
    services: ["Interior vacuum", "Surface wipe-downs", "Interior & exterior glass", "Contact wash", "Wheel & tire cleaning", "Tire dressing"],
    prices: [109, 129, 149], commercialVan: 175,
    warning: "Available 3 to 5 weeks after an IceLux Signature or Blue Diamond detail.",
  },
  {
    id: "diamond-lounge", badge: "Interior Detail", featured: false,
    badgeStyle: { background: "rgba(11,191,255,0.05)", color: MUTED, border: "1px solid rgba(43,203,255,0.15)" },
    name: "The Diamond Lounge", label: "Interior Detail",
    description: "A thorough cabin refresh with every interior surface cleaned and wiped down.",
    services: ["Full interior vacuum", "Floor mat cleaning", "Dashboard & console cleaning", "Door panel cleaning", "Interior glass cleaning", "Door jamb cleaning", "Complete interior wipe-down"],
    prices: [125, 155, 185], commercialVan: 210, warning: null,
  },
  {
    id: "diamond-luxe", badge: "Exterior Detail", featured: false,
    badgeStyle: { background: "rgba(11,191,255,0.05)", color: MUTED, border: "1px solid rgba(43,203,255,0.15)" },
    name: "Diamond Lux Finish", label: "Exterior Detail",
    description: "A professional exterior detail that cleans, enhances, and protects every exterior surface.",
    services: ["Exterior hand wash", "Wheel & tire cleaning", "Tire dressing", "Bug removal", "Exterior glass cleaning", "Trim wipe-down"],
    prices: [110, 135, 160], commercialVan: 185, warning: null,
  },
];
