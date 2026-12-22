/**
 * Dated Chennai rent benchmarks from vaadagai.homes.
 * Renter-reported medians, not independently verified asking rents.
 * Citation: Chennai Rent Report, vaadagai.homes — 529 renter-reported rents,
 * as of 16 December 2026. https://vaadagai.homes/chennai-rent-report
 */
export const RENT_BENCHMARK_SOURCE = {
  name: "vaadagai.homes",
  reportTitle: "Chennai Rent Report",
  url: "https://vaadagai.homes/chennai-rent-report",
  asOfLabel: "16 December 2026",
  sampleSize: 529,
  citation:
    "Source: Chennai Rent Report, vaadagai.homes — 529 renter-reported rents, as of 16 December 2026.",
} as const;

export type RentBenchmark = {
  id: string;
  label: string;
  monthlyRentInr: number;
  sampleNote: string;
};

export const CITYWIDE_RENT_BENCHMARKS: RentBenchmark[] = [
  {
    id: "city-2bhk",
    label: "Citywide 2BHK median",
    monthlyRentInr: 25_000,
    sampleNote: "309 renter reports",
  },
  {
    id: "city-3bhk",
    label: "Citywide 3BHK median",
    monthlyRentInr: 40_000,
    sampleNote: "144 renter reports",
  },
];

export const CORRIDOR_2BHK_BENCHMARKS: RentBenchmark[] = [
  {
    id: "adyar-2bhk",
    label: "Adyar 2BHK median",
    monthlyRentInr: 25_000,
    sampleNote: "9 renter reports",
  },
  {
    id: "anna-nagar-2bhk",
    label: "Anna Nagar 2BHK median",
    monthlyRentInr: 27_000,
    sampleNote: "10 renter reports",
  },
  {
    id: "velachery-2bhk",
    label: "Velachery 2BHK median",
    monthlyRentInr: 20_000,
    sampleNote: "11 renter reports",
  },
  {
    id: "perungudi-2bhk",
    label: "Perungudi 2BHK median",
    monthlyRentInr: 25_000,
    sampleNote: "13 renter reports",
  },
  {
    id: "sholinganallur-2bhk",
    label: "Sholinganallur 2BHK median",
    monthlyRentInr: 23_000,
    sampleNote: "6 renter reports",
  },
  {
    id: "thoraipakkam-2bhk",
    label: "Thoraipakkam 2BHK median",
    monthlyRentInr: 28_000,
    sampleNote: "6 renter reports",
  },
  {
    id: "porur-2bhk",
    label: "Porur 2BHK median",
    monthlyRentInr: 15_000,
    sampleNote: "7 renter reports",
  },
];

export const ALL_RENT_BENCHMARKS: RentBenchmark[] = [
  ...CITYWIDE_RENT_BENCHMARKS,
  ...CORRIDOR_2BHK_BENCHMARKS,
];
