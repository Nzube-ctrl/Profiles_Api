interface GenderizeResponse {
  name: string;
  gender: string | null;
  probability: number;
  count: number;
}

interface AgifyResponse {
  name: string;
  age: number | null;
  count: number;
}

interface NationalizeCountry {
  country_id: string;
  probability: number;
}

interface NationalizeResponse {
  name: string;
  country: NationalizeCountry[];
}

export interface EnrichedProfile {
  gender: string | null;
  gender_probability: number;
  sample_size: number;
  age: number;
  age_group: string;
  country_id: string;
  country_probability: number;
}

function classifyAgeGroup(age: number): string {
  if (age <= 12) return 'child';
  if (age <= 19) return 'teenager';
  if (age <= 59) return 'adult';
  return 'senior';
}

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} from ${url}`);
  }
  return res.json() as Promise<T>;
}

export async function enrichName(name: string): Promise<EnrichedProfile> {
  const encodedName = encodeURIComponent(name.toLowerCase());

  const [genderData, agifyData, nationalizeData] = await Promise.all([
    fetchJson<GenderizeResponse>(
      `https://api.genderize.io?name=${encodedName}`
    ).catch(() => {
      throw { api: 'Genderize', statusCode: 502 };
    }),
    fetchJson<AgifyResponse>(
      `https://api.agify.io?name=${encodedName}`
    ).catch(() => {
      throw { api: 'Agify', statusCode: 502 };
    }),
    fetchJson<NationalizeResponse>(
      `https://api.nationalize.io?name=${encodedName}`
    ).catch(() => {
      throw { api: 'Nationalize', statusCode: 502 };
    }),
  ]);

  if (!genderData.gender || genderData.count === 0) {
    throw { api: 'Genderize', statusCode: 502 };
  }


  if (agifyData.age === null || agifyData.age === undefined) {
    throw { api: 'Agify', statusCode: 502 };
  }

  if (!nationalizeData.country || nationalizeData.country.length === 0) {
    throw { api: 'Nationalize', statusCode: 502 };
  }
  
  const topCountry = nationalizeData.country.reduce((best, current) =>
    current.probability > best.probability ? current : best
  );

  return {
    gender: genderData.gender,
    gender_probability: genderData.probability,
    sample_size: genderData.count,
    age: agifyData.age,
    age_group: classifyAgeGroup(agifyData.age),
    country_id: topCountry.country_id,
    country_probability: topCountry.probability,
  };
}