/**
 * DIRECT FARM — Farmers API
 * Wraps /api/v1/farmers/* and adapts backend FarmerProfile → frontend FarmerProfile type.
 */
import api, { apiConfigured } from "../api";
import type { FarmerProfile } from "../types";

// ── Backend shapes ────────────────────────────────────────────────────────────
interface BackendFarmerProfile {
  _id: string;
  user:
    | string
    | { _id: string; firstName?: string; lastName?: string; email?: string };
  farmName: string;
  description?: string;
  location?: {
    address?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    country?: string;
    coordinates?: { type: string; coordinates: number[] };
  };
  organicCertification?: boolean;
  verificationStatus?: "pending" | "verified" | "rejected";
  trustedBadge?: boolean;
  experienceYears?: number;
  gallery?: { mediaUrl: string; type?: string }[];
  farmStory?: string;
  lastHarvestAt?: string;
  createdAt?: string;
}

// ── Adapter ───────────────────────────────────────────────────────────────────
export function adaptFarmerProfile(p: BackendFarmerProfile): FarmerProfile {
  const user =
    typeof p.user === "string" ? { _id: p.user } : p.user;
  const name =
    typeof user === "object" && user !== null
      ? `${(user as { firstName?: string }).firstName ?? ""} ${(user as { lastName?: string }).lastName ?? ""}`.trim()
      : "";

  const cover =
    p.gallery && p.gallery.length > 0
      ? p.gallery[0].mediaUrl
      : "/images/farm-default-cover.jpg";

  return {
    id: p._id,
    userId:
      typeof p.user === "string" ? p.user : (p.user as { _id: string })._id,
    farmName: p.farmName,
    name: name || p.farmName,
    description: p.description,
    village: p.location?.address ?? "",
    district: p.location?.city ?? "",
    state: p.location?.state ?? "",
    acres: 0,
    since: p.experienceYears
      ? new Date().getFullYear() - p.experienceYears
      : 2020,
    specialty: p.description?.split(",")[0]?.trim() ?? "Mixed produce",
    experienceYears: p.experienceYears,
    rating: 4.5,
    reviews: 0,
    avatar: "/images/farmer-portrait.jpg",
    cover,
    bio: p.farmStory ?? p.description ?? "",
    certifications: p.organicCertification ? ["Organic"] : [],
    languages: ["en"],
    gallery: (p.gallery ?? []).map(g => ({
      type: (g.type ?? 'image') as 'image' | 'video',
      mediaUrl: g.mediaUrl,
      url: g.mediaUrl,
    })),
    location: {
      address: p.location?.address,
      state: p.location?.state,
      district: p.location?.city,
      city: p.location?.city,
      postalCode: p.location?.postalCode,
      country: p.location?.country,
    },
    organicCertification: p.organicCertification,
    verificationStatus: p.verificationStatus,
    trustedBadge: p.trustedBadge,
  };
}

// ── API calls ─────────────────────────────────────────────────────────────────

export { apiConfigured } from "../api";

export async function fetchFarmers(): Promise<FarmerProfile[]> {
  const raw = await api.get<BackendFarmerProfile[]>("/farmers");
  return (raw ?? []).map(adaptFarmerProfile);
}

export async function fetchFarmer(id: string): Promise<FarmerProfile> {
  const raw = await api.get<BackendFarmerProfile>(`/farmers/${id}`);
  return adaptFarmerProfile(raw);
}

export async function fetchFarmerProfile(): Promise<FarmerProfile> {
  const raw = await api.get<BackendFarmerProfile>("/farmers/profile");
  return adaptFarmerProfile(raw);
}

export async function createFarmerProfile(data: any): Promise<FarmerProfile> {
  const raw = await api.post<BackendFarmerProfile>("/farmers/profile", data);
  return adaptFarmerProfile(raw);
}

export async function updateFarmerProfile(data: any): Promise<FarmerProfile> {
  const raw = await api.patch<BackendFarmerProfile>("/farmers/profile", data);
  return adaptFarmerProfile(raw);
}

export async function deleteFarmerProfile(): Promise<{ message: string }> {
  return api.delete("/farmers/profile");
}

export async function addGalleryItem(media: { mediaUrl: string; type: 'image' | 'video' }): Promise<FarmerProfile> {
  const raw = await api.post<BackendFarmerProfile>("/farmers/profile/gallery", media);
  return adaptFarmerProfile(raw);
}

export async function removeGalleryItem(index: number): Promise<FarmerProfile> {
  const raw = await api.delete<BackendFarmerProfile>(`/farmers/profile/gallery/${index}`);
  return adaptFarmerProfile(raw);
}
