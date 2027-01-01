import { getData, mutateContent } from "./api.ts";
import { uploadFile, type UploadProgress } from "./uploads.ts";

export const networks = {
  linkedin: "LinkedIn",
  instagram: "Instagram",
  facebook: "Facebook",
  github: "GitHub",
};
type Profile = Record<keyof typeof networks, string | null> & {
  username: string | null;
  lastName: string | null;
  maidenName: string | null;
  birthday: string | null;
  jobTitle: string | null;
  bio: string | null;
};
export type Details = { name: string; profile: Profile | null };
const path = "users/me/profile";

export type Summary = { displayName: string | null; plan: string | null };

export function getProfileSummary(signal: AbortSignal) {
  return getData<Summary>("users/me/summary", signal);
}

export function getProfile(signal: AbortSignal) {
  return getData<Details>(path, signal);
}

export function saveProfile(values: Record<string, string | null>) {
  return mutateContent<Details>(path, "PUT", values);
}

export function uploadAvatar(
  file: File,
  mime: string,
  onProgress: (progress: UploadProgress) => void,
) {
  return uploadFile<{ image: string }>(
    "users/me/avatar",
    "PUT",
    file,
    mime,
    onProgress,
  );
}
