import { getAvatarUrl, getBannerUrl } from "../utils/profileImages";

export const avatarOptions = Array.from({ length: 14 }, (_, index) => {
  const numero = index + 1;
  const id = `avatar${numero}`;

  return {
    id,
    url: getAvatarUrl(id),
    name: `Avatar ${numero}`,
  };
});

export const bannerOptions = Array.from({ length: 16 }, (_, index) => {
  const numero = index + 1;
  const id = `banner${numero}`;

  return {
    id,
    url: getBannerUrl(id),
    name: `Banner ${numero}`,
  };
});
