import { Router, Request, Response } from 'express';
import { createProfile, getProfileById, getAllProfiles, deleteProfile } from '../services/profile.service';


const router = Router();


router.post('/', async (req: Request, res: Response) => {
  const { name } = req.body;

  if (name === undefined || name === null) {
    return res
      .status(400)
      .json({ status: 'error', message: 'name is required' });
  }


  if (typeof name !== 'string') {
    return res
      .status(422)
      .json({ status: 'error', message: 'name must be a string' });
  }


  if (name.trim() === '') {
    return res
      .status(400)
      .json({ status: 'error', message: 'name must not be empty' });
  }

  try {
    const result = await createProfile(name.trim());

    if (result.alreadyExists) {
      return res.status(200).json({
        status: 'success',
        message: 'Profile already exists',
        data: result.profile,
      });
    }

    return res.status(201).json({
      status: 'success',
      data: result.profile,
    });
  } catch (err: unknown) {
    if (
      err &&
      typeof err === 'object' &&
      'api' in err &&
      'statusCode' in err
    ) {
      const apiErr = err as { api: string; statusCode: number };
      return res.status(502).json({
        status: 'error',
        message: `${apiErr.api} returned an invalid response`,
      });
    }

    console.error('Unexpected error in POST /profiles:', err);
    return res
      .status(500)
      .json({ status: 'error', message: 'Internal server error' });
  }
});


router.get('/', async (req: Request, res: Response) => {
  const { gender, country_id, age_group } = req.query;

  try {
    const profiles = await getAllProfiles({
      gender: gender as string | undefined,
      country_id: country_id as string | undefined,
      age_group: age_group as string | undefined,
    });

    return res.status(200).json({
      status: 'success',
      count: profiles.length,
      data: profiles,
    });
  } catch (err) {
    console.error('Unexpected error in GET /profiles:', err);
    return res
      .status(500)
      .json({ status: 'error', message: 'Internal server error' });
  }
});


router.get('/:id', async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    const profile = await getProfileById(id);

    if (!profile) {
      return res
        .status(404)
        .json({ status: 'error', message: 'Profile not found' });
    }

    return res.status(200).json({ status: 'success', data: profile });
  } catch (err) {
    console.error('Unexpected error in GET /profiles/:id:', err);
    return res
      .status(500)
      .json({ status: 'error', message: 'Internal server error' });
  }
});


router.delete('/:id', async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    const deleted = await deleteProfile(id);

    if (!deleted) {
      return res
        .status(404)
        .json({ status: 'error', message: 'Profile not found' });
    }

    return res.status(204).send();
  } catch (err) {
    console.error('Unexpected error in DELETE /profiles/:id:', err);
    return res
      .status(500)
      .json({ status: 'error', message: 'Internal server error' });
  }
});

export default router;