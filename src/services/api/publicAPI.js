/**
 * Public API Service
 * Unauthenticated access to public resources (shared teacher content)
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

async function publicFetch(path) {
  const res = await fetch(`${API_BASE_URL}${path}`);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  return res.json();
}

export const publicAPI = {
  getResourceBySlug(slug) {
    return publicFetch(`/api/public/resources/${encodeURIComponent(slug)}`);
  },

  getResourceMeta(slug) {
    return publicFetch(`/api/public/resources/${encodeURIComponent(slug)}/meta`);
  },

  getRelatedResources(slug) {
    return publicFetch(`/api/public/resources/${encodeURIComponent(slug)}/related`);
  },
};
