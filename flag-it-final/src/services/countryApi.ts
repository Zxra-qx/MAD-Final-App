import type { Country } from "../types/country";

const API_URL =
  "https://pw-d20261017a29.plainwork-apps.workers.dev/v3.1/all?fields=cca2,name,flags,continents";

type ApiCountry = {
  cca2: string;
  name: { common: string; official: string };
  flags: { png: string };
  continents: string[];
};

let pendingCountries: Promise<Country[]> | undefined;

async function fetchCountries(): Promise<Country[]> {
  const response = await fetch(API_URL);

  if (!response.ok) {
    throw new Error(`Country API returned HTTP ${response.status}.`);
  }

  const data: ApiCountry[] = await response.json();

  if (!Array.isArray(data)) {
    throw new Error("The country API returned an unexpected response.");
  }

  const countries = data
    .filter((country) => country.name?.common && country.flags?.png)
    .map((country) => ({
      code: country.cca2,
      name: country.name.common,
      officialName: country.name.official,
      flagUrl: country.flags.png,
      continents: country.continents ?? [],
    }));

  if (countries.length === 0) {
    throw new Error("No playable countries were returned.");
  }

  return countries;
}

export function filterCountriesByContinent(
  countries: Country[],
  continent?: string,
): Country[] {
  const selected = continent?.trim().toLowerCase();

  if (!selected || ["all", "world", "worldwide", "all continents"].includes(selected)) {
    return countries;
  }

  return countries.filter((country) =>
    country.continents.some((name) => name.toLowerCase() === selected),
  );
}

export async function getCountries(continent?: string): Promise<Country[]> {
  pendingCountries ??= fetchCountries().catch((error: unknown) => {
    pendingCountries = undefined;
    throw error;
  });

  return filterCountriesByContinent(await pendingCountries, continent);
}
