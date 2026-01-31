
export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  text: string; 
  encryptedText: string; 
  timestamp: string; 
  isSystem?: boolean;
  mediaType?: 'image' | 'video' | 'link';
  mediaUrl?: string;
  groupName?: string; // For attribution in the vault
  readBy: string[]; // List of user IDs who have seen this message
  reactions?: Record<string, string[]>; // Emoji -> UserIDs[]
}

export interface User {
  id: string;
  name: string;
  email: string;
  phoneNumber: string; 
  password?: string; 
  avatar: string;
  bio?: string;
  publicKey: string;
  privateKey?: string; 
  isOnline?: boolean;
  lastSeen?: string;
  theme?: 'classic' | 'midnight' | 'gold' | 'cyber' | 'autumn' | 'amber';
  privacySettings?: {
    showPhotos: boolean;
    showVideos: boolean;
    showLinks: boolean;
  };
}

export interface ChatGroup {
  id: string;
  name: string;
  members: string[]; 
  lastMessage?: string;
  unreadCount: number;
}

export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
}

export interface AISummary {
  summary: string;
  keyDates: { date: string; event: string }[];
  actionItems: string[];
}
