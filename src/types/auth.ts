export type UserRole = 'customer' | 'admin'

export interface AuthUser {
  id: string
  email: string
  role: UserRole
}
