/**
 * DIRECT FARM — Users API
 * Wraps /api/v1/users/* for customer profile management
 */
import api from "../api";
import type { User } from "../types";

export async function fetchProfile(): Promise<User> {
  const response = await api.get<User>("/users/me");
  return response;
}

export async function updateProfile(data: Partial<User>): Promise<User> {
  const response = await api.patch<User>("/users/me", data);
  return response;
}

export async function updatePreferences(preferences: {
  notifications?: boolean;
  newsletter?: boolean;
}): Promise<User> {
  const response = await api.patch<User>("/users/me/preferences", preferences);
  return response;
}

// Address management
export async function getAddresses(): Promise<any[]> {
  const response = await api.get<any[]>("/users/addresses");
  return response;
}

export async function getAddress(addressId: string): Promise<any> {
  const response = await api.get<any>(`/users/addresses/${addressId}`);
  return response;
}

export async function addAddress(address: {
  label?: string;
  street: string;
  city: string;
  state?: string;
  postalCode?: string;
  country: string;
}): Promise<User> {
  const response = await api.post<User>("/users/addresses", address);
  return response;
}

export async function updateAddress(
  addressId: string,
  address: {
    label?: string;
    street?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    country?: string;
  }
): Promise<User> {
  const response = await api.patch<User>(`/users/addresses/${addressId}`, address);
  return response;
}

export async function removeAddress(addressId: string): Promise<User> {
  const response = await api.delete<User>(`/users/addresses/${addressId}`);
  return response;
}
