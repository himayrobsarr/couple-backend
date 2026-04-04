export interface JwtPayload {
    sub: string;
    email: string;
    coupleId: string | null;
    type: 'access' | 'refresh';
}
