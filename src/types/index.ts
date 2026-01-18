// User Types
export type UserRole = "owner" | "customer" | "admin";

export interface User {
  id: string;
  email: string;
  password: string;
  name: string;
  role: UserRole;
  phone: string;
  avatar?: string;
  isActive: boolean;
  createdAt: string;
}

export interface AuthUser extends Omit<User, "password"> {}

// Property Types
export type PropertyType =
  | "house"
  | "apartment"
  | "cabin"
  | "villa"
  | "cottage"
  | "condo";

export type PropertyStatus = "pending" | "approved" | "rejected";

export type Amenity =
  | "wifi"
  | "parking"
  | "pool"
  | "kitchen"
  | "ac"
  | "heating"
  | "washer"
  | "dryer"
  | "tv"
  | "gym"
  | "doorman"
  | "fireplace"
  | "hot_tub"
  | "bbq"
  | "garden"
  | "boat_dock";

export interface Location {
  address: string;
  city: string;
  state: string;
  country: string;
  zipCode: string;
}

export interface Property {
  id: string;
  ownerId: string;
  title: string;
  description: string;
  location: Location;
  type: PropertyType;
  capacity: number;
  bedrooms: number;
  bathrooms: number;
  amenities: Amenity[];
  pricePerNight: number;
  images: string[];
  status: PropertyStatus;
  isActive: boolean;
  blockedDates?: string[];
  createdAt: string;
}

// Booking Types
export type BookingStatus =
  | "pending"
  | "confirmed"
  | "rejected"
  | "cancelled"
  | "completed";

export interface Booking {
  id: string;
  propertyId: string;
  customerId: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  totalPrice: number;
  status: BookingStatus;
  createdAt: string;
}

// Extended types with relations
export interface BookingWithDetails extends Booking {
  property?: Property;
  customer?: AuthUser;
}

export interface PropertyWithOwner extends Property {
  owner?: AuthUser;
}

// Form Types
export interface LoginForm {
  email: string;
  password: string;
}

export interface RegisterForm {
  email: string;
  password: string;
  name: string;
  phone: string;
  role: "owner" | "customer";
}

export interface PropertyForm {
  title: string;
  description: string;
  location: Location;
  type: PropertyType;
  capacity: number;
  bedrooms: number;
  bathrooms: number;
  amenities: Amenity[];
  pricePerNight: number;
  images: string[];
}

export interface BookingForm {
  propertyId: string;
  checkIn: string;
  checkOut: string;
  guests: number;
}

// Filter Types
export interface PropertyFilters {
  city?: string;
  checkIn?: string;
  checkOut?: string;
  minPrice?: number;
  maxPrice?: number;
  capacity?: number;
  type?: PropertyType;
  amenities?: Amenity[];
}

// API Response Types
export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}
