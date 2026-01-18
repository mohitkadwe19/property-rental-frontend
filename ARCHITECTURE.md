# Property Rental Platform - Frontend Architecture

## Technical Design Documentation

### Technology Stack

| Technology   | Purpose          | Version |
| ------------ | ---------------- | ------- |
| React        | UI Framework     | 19.x    |
| TypeScript   | Type Safety      | 5.x     |
| Vite         | Build Tool       | 6.x     |
| Tailwind CSS | Styling          | 4.x     |
| Zustand      | State Management | 5.x     |
| React Router | Routing          | 7.x     |
| Vitest       | Testing          | 3.x     |
| JSON Server  | Mock API         | 1.x     |

### Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── layout/         # Header, Footer, Layout wrappers
│   ├── auth/           # ProtectedRoute, RoleGuard
│   └── ui/             # PropertyCard, SearchFilters, etc.
├── pages/              # Route-level components
│   ├── admin/          # Admin dashboard, users, properties, bookings
│   ├── owner/          # Owner dashboard, property management
│   └── customer/       # Browse, search, booking pages
├── stores/             # Zustand state stores
├── services/           # API service layer
├── utils/              # Utility functions
├── types/              # TypeScript type definitions
└── data/               # Mock data and constants
```

## Architecture Decisions

### 1. State Management: Zustand

**Decision:** Use Zustand over Redux or Context API

**Rationale:**

- Minimal boilerplate compared to Redux
- No provider wrapper required
- Built-in TypeScript support
- Simple API with hooks
- Selective subscription prevents unnecessary re-renders

**Implementation:**

```typescript
// Store pattern used throughout
const useStore = create<StoreState>((set, get) => ({
  data: [],
  isLoading: false,
  fetchData: async () => {
    set({ isLoading: true });
    const data = await api.getData();
    set({ data, isLoading: false });
  },
}));
```

### 2. Authentication & Authorization

**Decision:** Role-based access control with route protection

**Rationale:**

- Three distinct user roles: customer, owner, admin
- Each role has specific permissions and dashboards
- Route-level protection prevents unauthorized access

**Implementation:**

- `ProtectedRoute` component wraps authenticated routes
- `RoleGuard` component checks user role against allowed roles
- Authorization utilities in `utils/authUtils.ts` for testable logic

**Role Permissions:**
| Role | Customer Features | Owner Features | Admin Features |
|------|------------------|----------------|----------------|
| Customer | Browse, Book, Reviews | - | - |
| Owner | - | Properties, Bookings | - |
| Admin | - | - | All Management |

### 3. API Layer Architecture

**Decision:** Centralized service layer with mock API

**Rationale:**

- Separation of concerns between UI and data fetching
- Easy to swap mock API for real backend
- Consistent error handling
- Type-safe API responses

**Structure:**

```
services/
├── api.ts              # Base API configuration
├── authService.ts      # Authentication endpoints
├── propertyService.ts  # Property CRUD operations
├── bookingService.ts   # Booking management
└── userService.ts      # User management (admin)
```

### 4. Component Architecture

**Decision:** Feature-based organization with shared components

**Rationale:**

- Clear separation between page components and reusable UI
- Colocation of related components
- Easier navigation and maintenance

**Component Types:**

1. **Page Components** - Route-level, handle data fetching
2. **Feature Components** - Complex UI with business logic
3. **UI Components** - Pure presentational, reusable

### 5. Routing Strategy

**Decision:** Nested routes with role-based layouts

**Rationale:**

- URL structure reflects user role context
- Shared layouts reduce code duplication
- Clear navigation hierarchy

**Route Structure:**

```
/                       # Home (customer)
/properties             # Property listing
/properties/:id         # Property details
/auth/login             # Authentication
/auth/register
/owner/dashboard        # Owner routes
/owner/properties
/owner/bookings
/admin/dashboard        # Admin routes
/admin/properties
/admin/users
/admin/bookings
```

### 6. Form Handling

**Decision:** Controlled components with local state

**Rationale:**

- Simple implementation for forms
- Direct validation feedback
- No additional library overhead

**Validation Approach:**

- Client-side validation before submission
- Field-level error messages
- Utility functions for reusable validation (`isValidEmail`, `isValidPassword`)

### 7. Styling Strategy

**Decision:** Tailwind CSS utility-first approach

**Rationale:**

- Rapid development with utility classes
- Consistent spacing and colors via configuration
- No CSS file management
- Small bundle size with purging

**Conventions:**

- Responsive design: mobile-first (`sm:`, `md:`, `lg:`)
- Color scheme: Blue primary, Gray neutral, semantic colors for status
- Component-level styling inline with JSX

### 8. Testing Strategy

**Decision:** Unit tests for utilities, integration tests for key flows

**Rationale:**

- Focus testing effort on business logic
- Pure functions are easy to test
- Date and authorization logic are critical paths

**Test Coverage:**

- `utils/dateUtils.test.ts` - Date formatting and calculations
- `utils/authUtils.test.ts` - Authorization and validation logic

## Data Flow

```
User Action
    ↓
Component (UI)
    ↓
Store Action (Zustand)
    ↓
Service Layer (API call)
    ↓
Mock API (JSON Server)
    ↓
Response → Store Update → UI Re-render
```

## Security Considerations

1. **Route Protection** - All sensitive routes wrapped with auth guards
2. **Role Verification** - Server-side role check on API calls
3. **Input Validation** - Client-side validation before submission
4. **No Sensitive Data in Client** - Passwords not stored in state

## Performance Optimizations

1. **Selective Store Subscriptions** - Components only subscribe to needed state
2. **Lazy Loading** - Route-based code splitting (future enhancement)
3. **Pagination** - Lists limited to 6-10 items per page
4. **Image Placeholders** - URL-based images with fallbacks

## Future Considerations

1. **Real Backend Integration** - Replace JSON Server with actual API
2. **Image Upload** - Implement file upload for property images
3. **Real-time Updates** - WebSocket for booking notifications
4. **Caching** - React Query or SWR for data caching
