import hero from "@/assets/hero.asset.json";
import cooking from "@/assets/cooking.asset.json";
import laundry from "@/assets/laundry.asset.json";
import plumbing from "@/assets/plumbing.asset.json";
import carpentry from "@/assets/carpentry.asset.json";
// Replaceable display catalog; prices are illustrative and never submitted as an authoritative quote.
export const services = [
  {
    id: "cleaning",
    name: "Home Cleaning",
    short: "A fresh start for every room.",
    description:
      "Come home to a beautifully clean space. From everyday upkeep to a thorough deep clean, our cleaning professionals take care of the details.",
    price: 499,
    image: hero.url,
    duration: "2–3 hours",
    includes: [
      "Floor vacuuming and mopping",
      "Kitchen surfaces and appliance exteriors",
      "Bathroom cleaning and sanitisation",
      "Dusting furniture and accessible surfaces",
    ],
    tag: "MOST POPULAR",
  },
  {
    id: "cooking",
    name: "Cooking Assistance",
    short: "Fresh meals. More family time.",
    description:
      "Enjoy fresh, home-cooked meals without the daily rush. Get help with meal preparation, cooking, and leaving your kitchen tidy.",
    price: 399,
    image: cooking.url,
    duration: "1–2 hours",
    includes: [
      "Meal preparation for your household",
      "Vegetable chopping and ingredient prep",
      "Cooking with your ingredients",
      "Kitchen cleanup after cooking",
    ],
    tag: "",
  },
  {
    id: "laundry",
    name: "Laundry Services",
    short: "Fresh, folded, and taken care of.",
    description:
      "Make laundry day a little lighter with careful washing, drying, and folding for your everyday clothes and household linen.",
    price: 299,
    image: laundry.url,
    duration: "1–2 hours",
    includes: [
      "Sorting clothes by care requirements",
      "Machine washing and drying",
      "Neat folding and organisation",
      "Basic ironing assistance",
    ],
    tag: "",
  },
  {
    id: "plumbing",
    name: "Plumbing",
    short: "Small leaks. Expert solutions.",
    description:
      "From dripping taps to blocked drains, get professional help to keep your home’s plumbing running smoothly.",
    price: 249,
    image: plumbing.url,
    duration: "45–90 minutes",
    includes: [
      "Inspection and issue diagnosis",
      "Minor tap and fixture repairs",
      "Leak checks",
      "Work area cleanup",
    ],
    tag: "",
  },
  {
    id: "carpentry",
    name: "Carpentry",
    short: "Skilled hands. A better home.",
    description:
      "Give your furniture and fittings the care they deserve, with skilled help for repairs, assembly, and everyday woodwork.",
    price: 349,
    image: carpentry.url,
    duration: "1–2 hours",
    includes: [
      "Furniture repair assessment",
      "Hinge and handle adjustments",
      "Basic furniture assembly",
      "Work area cleanup",
    ],
    tag: "",
  },
];
export const heroImage = hero.url;
export const formatPrice = (price: number) => `₹${price.toLocaleString("en-IN")}`;
