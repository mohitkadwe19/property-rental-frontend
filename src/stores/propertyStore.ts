import { create } from "zustand";
import type { Property, PropertyForm, PropertyFilters } from "../types";
import { propertyService } from "../services";

interface PropertyState {
  properties: Property[];
  currentProperty: Property | null;
  ownerProperties: Property[];
  filters: PropertyFilters;
  isLoading: boolean;
  error: string | null;

  fetchProperties: (filters?: PropertyFilters) => Promise<void>;
  fetchApprovedProperties: (filters?: PropertyFilters) => Promise<void>;
  fetchPropertyById: (id: string) => Promise<void>;
  fetchOwnerProperties: (ownerId: string) => Promise<void>;
  createProperty: (ownerId: string, data: PropertyForm) => Promise<boolean>;
  updateProperty: (id: string, data: Partial<Property>) => Promise<boolean>;
  deleteProperty: (id: string) => Promise<boolean>;
  updatePropertyStatus: (
    id: string,
    status: "approved" | "rejected",
  ) => Promise<boolean>;
  togglePropertyActive: (id: string, isActive: boolean) => Promise<boolean>;
  setFilters: (filters: PropertyFilters) => void;
  clearFilters: () => void;
  clearError: () => void;
  clearCurrentProperty: () => void;
}

export const usePropertyStore = create<PropertyState>((set, get) => ({
  properties: [],
  currentProperty: null,
  ownerProperties: [],
  filters: {},
  isLoading: false,
  error: null,

  fetchProperties: async (filters) => {
    set({ isLoading: true, error: null });
    try {
      const properties = await propertyService.getAll(filters);
      set({ properties, isLoading: false });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to fetch properties";
      set({ error: message, isLoading: false });
    }
  },

  fetchApprovedProperties: async (filters) => {
    set({ isLoading: true, error: null });
    try {
      const properties = await propertyService.getApproved(filters);
      set({ properties, isLoading: false });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to fetch properties";
      set({ error: message, isLoading: false });
    }
  },

  fetchPropertyById: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const property = await propertyService.getById(id);
      set({ currentProperty: property, isLoading: false });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to fetch property";
      set({ error: message, isLoading: false });
    }
  },

  fetchOwnerProperties: async (ownerId) => {
    set({ isLoading: true, error: null });
    try {
      const properties = await propertyService.getByOwnerId(ownerId);
      set({ ownerProperties: properties, isLoading: false });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to fetch properties";
      set({ error: message, isLoading: false });
    }
  },

  createProperty: async (ownerId, data) => {
    set({ isLoading: true, error: null });
    try {
      const property = await propertyService.create(ownerId, data);
      const { ownerProperties } = get();
      set({
        ownerProperties: [...ownerProperties, property],
        isLoading: false,
      });
      return true;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to create property";
      set({ error: message, isLoading: false });
      return false;
    }
  },

  updateProperty: async (id, data) => {
    set({ isLoading: true, error: null });
    try {
      const updated = await propertyService.update(id, data);
      const { ownerProperties, properties } = get();
      set({
        ownerProperties: ownerProperties.map((p) =>
          p.id === id ? updated : p,
        ),
        properties: properties.map((p) => (p.id === id ? updated : p)),
        currentProperty: updated,
        isLoading: false,
      });
      return true;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to update property";
      set({ error: message, isLoading: false });
      return false;
    }
  },

  deleteProperty: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await propertyService.delete(id);
      const { ownerProperties, properties } = get();
      set({
        ownerProperties: ownerProperties.filter((p) => p.id !== id),
        properties: properties.filter((p) => p.id !== id),
        isLoading: false,
      });
      return true;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to delete property";
      set({ error: message, isLoading: false });
      return false;
    }
  },

  updatePropertyStatus: async (id, status) => {
    set({ isLoading: true, error: null });
    try {
      const updated = await propertyService.updateStatus(id, status);
      const { properties } = get();
      set({
        properties: properties.map((p) => (p.id === id ? updated : p)),
        isLoading: false,
      });
      return true;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to update status";
      set({ error: message, isLoading: false });
      return false;
    }
  },

  togglePropertyActive: async (id, isActive) => {
    set({ isLoading: true, error: null });
    try {
      const updated = await propertyService.toggleActive(id, isActive);
      const { properties, ownerProperties } = get();
      set({
        properties: properties.map((p) => (p.id === id ? updated : p)),
        ownerProperties: ownerProperties.map((p) =>
          p.id === id ? updated : p,
        ),
        isLoading: false,
      });
      return true;
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Failed to toggle property status";
      set({ error: message, isLoading: false });
      return false;
    }
  },

  setFilters: (filters) => set({ filters }),
  clearFilters: () => set({ filters: {} }),
  clearError: () => set({ error: null }),
  clearCurrentProperty: () => set({ currentProperty: null }),
}));
