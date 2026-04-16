import { Profile } from '../entity/profile';
import { enrichName } from './enrichment.service';
import { uuidv7 } from '../uuid';
import { AppDataSource } from '../config/data.source';

const profileRepo = () => AppDataSource.getRepository(Profile);

export interface ProfileFilters {
  gender?: string;
  country_id?: string;
  age_group?: string;
}

function formatProfile(p: Profile) {
  return {
    id: p.id,
    name: p.name,
    gender: p.gender,
    gender_probability: p.gender_probability,
    sample_size: p.sample_size,
    age: p.age,
    age_group: p.age_group,
    country_id: p.country_id,
    country_probability: p.country_probability,
    created_at: p.created_at,
  };
}

function formatProfileSummary(p: Profile) {
  return {
    id: p.id,
    name: p.name,
    gender: p.gender,
    age: p.age,
    age_group: p.age_group,
    country_id: p.country_id,
  };
}

export async function createProfile(name: string) {
  const repo = profileRepo();
  const existing = await repo.findOne({
    where: { name: name.toLowerCase() },
  });

  if (existing) {
    return { alreadyExists: true, profile: formatProfile(existing) };
  }
  const enriched = await enrichName(name);

  const profile = repo.create({
    id: uuidv7(),
    name: name.toLowerCase(),
    ...enriched,
  });

  await repo.save(profile);

  return { alreadyExists: false, profile: formatProfile(profile) };
}

export async function getProfileById(id: string) {
  const repo = profileRepo();
  const profile = await repo.findOne({ where: { id } });
  if (!profile) return null;
  return formatProfile(profile);
}

export async function getAllProfiles(filters: ProfileFilters) {
  const repo = profileRepo();
  const qb = repo.createQueryBuilder('profile');

  if (filters.gender) {
    qb.andWhere('LOWER(profile.gender) = :gender', {
      gender: filters.gender.toLowerCase(),
    });
  }

  if (filters.country_id) {
    qb.andWhere('LOWER(profile.country_id) = :country_id', {
      country_id: filters.country_id.toLowerCase(),
    });
  }

  if (filters.age_group) {
    qb.andWhere('LOWER(profile.age_group) = :age_group', {
      age_group: filters.age_group.toLowerCase(),
    });
  }

  const profiles = await qb.getMany();
  return profiles.map(formatProfileSummary);
}

export async function deleteProfile(id: string): Promise<boolean> {
  const repo = profileRepo();
  const profile = await repo.findOne({ where: { id } });
  if (!profile) return false;
  await repo.remove(profile);
  return true;
}