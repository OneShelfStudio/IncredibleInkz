import { createClient } from 'next-sanity';
import { apiVersion, dataset, projectId } from '../env';

export const isSanityConfigured = Boolean(
  projectId && projectId !== 'pending-setup'
);

export const client = createClient({
  projectId: isSanityConfigured ? projectId : 'placeholder',
  dataset,
  apiVersion,
  useCdn: true,
});

export const adminClient = createClient({
  projectId: isSanityConfigured ? projectId : 'placeholder',
  dataset,
  apiVersion,
  useCdn: false,
  token: process.env.SANITY_API_TOKEN,
});
