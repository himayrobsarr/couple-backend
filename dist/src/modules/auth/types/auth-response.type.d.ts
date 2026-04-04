export type AuthResponse = {
    accessToken: string;
    refreshToken: string;
    user: {
        id: string;
        name: string;
        email: string;
        prefersDarkMode: boolean;
        hideSensitiveByDefault: boolean;
    };
    couple: {
        id: string;
        name: string;
        slug: string;
    } | null;
};
