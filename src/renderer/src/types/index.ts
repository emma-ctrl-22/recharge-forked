export interface Participant {
  id: number;
  msisdn: string;
  first_name: string;
  surname: string;
  county: string;
  location: string;
  total_points: number;
  is_winner: boolean;
  is_blocked: boolean;
  last_transaction_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface ImportStats {
  processed: number;
  skipped: number;
  errors: number;
}

export interface User {
  id: number;
  email: string;
  username: string;
  role: string;
  isActive: boolean;
}

export interface NewUser {
  email: string;
  username: string;
  password: string;
  role: string;
  isActive: boolean;
}

export interface Prize {
  id: number
  grade: 'Category 1' | 'Category 2' | 'Category 3' | 'Category 4' | 'Category 5'|'All'
  prize_name: string // Updated field for Prize Name
  quantity: number
  number_of_draws: number // Updated field name
  total_reach: number // New field for Total Reach
  eligible_points: number // Updated field name
  type: 'Grand' | 'Weekly' // Enum for Type
}

export type DrawType = 'Single' | 'Multiple';
export type DrawSetting = 'National' | 'County';
export type DrawCoverage = 'Weekly' | 'Grand';
export type CategoryType = 1 | 2 | 3| 'All';
export type SpinTimeType = 15 | 30 | 45 | 60;

export interface DrawData {
  DrawName: string;
  DrawSetting: DrawSetting;
  DrawCoverage: DrawCoverage;
  DrawType: DrawType;
  SpinTime: number;
  numberOfWinners: number;
  RCName: string;
  priceSelection: string;
  author: number|null;
}

export interface RegionsData {
  [key: string]: string[];
}

// Extend the `Window` interface to include the custom APIs
declare global {
  interface Window {
    api:{
      minimizeWindow: () => void;
      maximizeWindow: () => void;
      closeWindow: () => void;
      checkInternetConnection: () => void;
      subscribeToConnectivity: (
        callback: (data: { status: string; message: string }) => void
      ) => () => void;
      getInitialConnectivityStatus: () => Promise<'online' | 'offline'>;

      getDrawParticipants: (options: {
        minPoints?: number;
        county?: string | null;
      }) => Promise<{
        success: boolean;
        participants?: Participant[];
        error?: string;
      }>;
      clearParticipants: () => Promise<{
        success: boolean;
        error?: string;
      }>;
      markWinner: (msisdn: string) => Promise<{
        success: boolean;
        error?: string;
      }>;
      toggleBlockParticipant: (params: {
        msisdn: string;
        blocked: boolean;
      }) => Promise<{
        success: boolean;
        error?: string;
      }>;
      getCounties: () => Promise<{
        success: boolean;
        counties?: string[];
        error?: string;
      }>;
      getParticipantsCount: () => Promise<{
        success: boolean;
        count?: number;
        error?: string;
      }>;
      importCSV: () => Promise<{
        success: boolean;
        stats?: {
          processed: number;
          skipped: number;
          errors: number;
        };
        error?: string;
      }>;
      getParticipants:() => Promise<{
        success:boolean;
        participants?:Participant[];
        total?: number;
        error?: string;
      }>;
      toggleParticipantBlock: (params: {
        id: number;
        blocked: boolean
      }) => Promise<{
        success: boolean;
        error?: string;
      }>;
    }
  }
}

export { global }
