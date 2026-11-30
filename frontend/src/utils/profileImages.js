const BASE = import.meta.env.BASE_URL;

export function getAvatarUrl(id) {
  if (!id) return null;

  if (!/^avatar(?:[1-9]|1[0-4])$/.test(id)) {
    return null;
  }

  return `${BASE}presets/avatares/${id}.png`;
}

export function getBannerUrl(id) {
  if (!id) return null;

  if (!/^banner(?:[1-9]|1[0-6])$/.test(id)) {
    return null;
  }

  return `${BASE}presets/banners/${id}.png`;
}
