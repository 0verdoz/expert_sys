export enum Sender {
  User = 'user',
  AI = 'ai'
}

export interface MapLink {
  title: string;
  uri: string;
}

export interface PssScore {
  score: number;
  interpretation: 'Low' | 'Moderate' | 'High';
}

export interface ChatMessage {
  id: string;
  sender: Sender;
  text: string;
  timestamp: Date;
  isError?: boolean;
  mapLinks?: MapLink[];
}

export interface PsychologySchool {
  id: string;
  name: string;
  iconName: string; // Mapping to Lucide icon names
  description: string;
}

export interface ChartDataPoint {
  id?: string;
  name: string;
  stressLevel: number;
  timestamp?: string; // ISO string
  note?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email?: string;
  picture?: string;
  isAnonymous: boolean;
  isAdmin?: boolean;
  preferences?: {
    emailNotifications: boolean;
  };
}