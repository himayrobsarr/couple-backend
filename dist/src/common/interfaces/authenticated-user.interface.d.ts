export interface AuthenticatedUser {
    userId: string;
    email: string;
    coupleId: string | null;
    type: 'access' | 'refresh';
}
