import api from "./api";
import type { Property, PropertyForm, PropertyFilters } from "../types";

export const propertyService = {
  async getAll(filters?: PropertyFilters): Promise<Property[]> {
    const params: Record<string, string | number> = {};

    if (filters?.city) params["location.city_like"] = filters.city;
    if (filters?.type) params.type = filters.type;
    if (filters?.capacity) params.capacity_gte = filters.capacity;
    if (filters?.minPrice) params.pricePerNight_gte = filters.minPrice;
    if (filters?.maxPrice) params.pricePerNight_lte = filters.maxPrice;

    const { data } = await api.get<Property[]>("/properties", { params });
    return data;
  },

  async getApproved(filters?: PropertyFilters): Promise<Property[]> {
    const properties = await this.getAll(filters);
    return properties.filter((p) => p.status === "approved" && p.isActive);
  },

  async getById(id: string): Promise<Property> {
    const { data } = await api.get<Property>(`/properties/${id}`);
    return data;
  },

  async getByOwnerId(ownerId: string): Promise<Property[]> {
    const { data } = await api.get<Property[]>("/properties", {
      params: { ownerId },
    });
    return data;
  },

  async create(ownerId: string, propertyData: PropertyForm): Promise<Property> {
    const newProperty = {
      ...propertyData,
      ownerId,
      status: "pending",
      isActive: true,
      createdAt: new Date().toISOString(),
    };

    const { data } = await api.post<Property>("/properties", newProperty);
    return data;
  },

  async update(id: string, propertyData: Partial<Property>): Promise<Property> {
    const { data } = await api.patch<Property>(
      `/properties/${id}`,
      propertyData,
    );
    return data;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/properties/${id}`);
  },

  async updateStatus(
    id: string,
    status: "approved" | "rejected",
  ): Promise<Property> {
    const { data } = await api.patch<Property>(`/properties/${id}`, { status });
    return data;
  },

  async toggleActive(id: string, isActive: boolean): Promise<Property> {
    const { data } = await api.patch<Property>(`/properties/${id}`, {
      isActive,
    });
    return data;
  },
};
