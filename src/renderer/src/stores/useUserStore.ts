import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { toast } from 'react-hot-toast';
import { BASE_URL } from "@renderer/utils/config";

interface UserProfile {
  id: number;
//,//,//,,
}

interface UserState {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  login: (credentials: { email: string; password: string }) => Promise<void>;
  logout: () => void;
  updateProfile: (data: Partial<UserProfile>) => Promise<void>;
  clearError: () => void;
}

const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      login: async (credentials): Promise<void> => {
        set({ isLoading: true, error: null });

        // Use toast.promise for loading state
        await toast.promise(
          (async ():Promise<void> => {
            const response = await fetch(`${BASE_URL}/users/login`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(credentials),
            });

            if (!response.ok) {
              throw new Error('Login failed');
            }

            const userData = await response.json();
            console.log(userData, 'the user data');

            // Check if user is active
            if (!userData.user.isActive) {
              throw new Error('User is not active');
            }

            set({
              user: userData.user,
              isAuthenticated: true,
              isLoading: false,
            });
          })(),
          {
            loading: 'Logging in...',
            success: 'Login successful!',
            error: (err) => (err instanceof Error ? err.message : 'Login failed. Please try again.'),
          }
        ).finally(() => {
          set({ isLoading: false }); // Ensure loading state is reset
        });
      },

      logout: (): void => {
        set({
          user: null,
          isAuthenticated: false,
          error: null,
        });
        localStorage.removeItem('user-storage');
        toast.success('Logged out successfully!');
      },

      updateProfile: async (data): Promise<void> => {
        const currentUser = get().user;
        if (!currentUser) return;

        set({ isLoading: true, error: null });
        try {
          const response = await fetch(`${BASE_URL}/users/${currentUser.id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
          });

          if (!response.ok) {
            throw new Error('Failed to update profile');
          }

          const updatedUser = await response.json();
          set({
            user: { ...currentUser, ...updatedUser },
            isLoading: false,
          });
          toast.success('Profile updated successfully!');
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : 'An error occurred',
            isLoading: false,
          });
          toast.error(error instanceof Error ? error.message : 'Profile update failed.');
        }
      },

      clearError: (): void => set({ error: null }),
    }),
    {
      name: 'user-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

export default useUserStore;
