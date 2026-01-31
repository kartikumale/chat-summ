
import { User, ChatGroup, Message } from './types';

const DB_KEYS = {
  USERS: 'secure_chat_users',
  GROUPS: 'secure_chat_groups',
  MESSAGES: 'secure_chat_messages',
  CURRENT_SESSION: 'secure_chat_session'
};

const getFromDB = <T>(key: string, defaultValue: T): T => {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : defaultValue;
};

const saveToDB = (key: string, data: any) => {
  localStorage.setItem(key, JSON.stringify(data));
};

export const DB = {
  // User Management
  registerUser: (user: User): User | null => {
    const users = getFromDB<User[]>(DB_KEYS.USERS, []);
    if (users.find(u => u.email === user.email || u.phoneNumber === user.phoneNumber)) return null;
    
    users.push(user);
    saveToDB(DB_KEYS.USERS, users);
    return user;
  },

  findUserByPhone: (phoneNumber: string): User | null => {
    const users = getFromDB<User[]>(DB_KEYS.USERS, []);
    return users.find(u => u.phoneNumber === phoneNumber) || null;
  },

  loginUser: (email: string, password?: string): User | null => {
    const users = getFromDB<User[]>(DB_KEYS.USERS, []);
    const user = users.find(u => u.email === email && u.password === password);
    return user || null;
  },

  getAllUsers: (): User[] => {
    return getFromDB<User[]>(DB_KEYS.USERS, []);
  },

  updateUser: (user: User) => {
    const users = getFromDB<User[]>(DB_KEYS.USERS, []);
    const updated = users.map(u => u.id === user.id ? user : u);
    saveToDB(DB_KEYS.USERS, updated);
  },

  // Group Management
  getGroupsForUser: (userId: string): ChatGroup[] => {
    const groups = getFromDB<ChatGroup[]>(DB_KEYS.GROUPS, []);
    return groups.filter(g => g.members.includes(userId));
  },

  createGroup: (group: ChatGroup) => {
    const groups = getFromDB<ChatGroup[]>(DB_KEYS.GROUPS, []);
    groups.push(group);
    saveToDB(DB_KEYS.GROUPS, groups);
  },

  updateGroupLastMessage: (groupId: string, text: string) => {
    const groups = getFromDB<ChatGroup[]>(DB_KEYS.GROUPS, []);
    const updated = groups.map(g => g.id === groupId ? { ...g, lastMessage: text } : g);
    saveToDB(DB_KEYS.GROUPS, updated);
  },

  // Message Management
  getMessages: (groupId: string): Message[] => {
    const allMessages = getFromDB<Record<string, Message[]>>(DB_KEYS.MESSAGES, {});
    const msgs = allMessages[groupId] || [];
    return msgs.map(m => ({ ...m, timestamp: new Date(m.timestamp) as any }));
  },

  saveMessage: (groupId: string, message: Message) => {
    const allMessages = getFromDB<Record<string, Message[]>>(DB_KEYS.MESSAGES, {});
    if (!allMessages[groupId]) allMessages[groupId] = [];
    // Ensure readBy is initialized
    if (!message.readBy) message.readBy = [];
    allMessages[groupId].push(message);
    saveToDB(DB_KEYS.MESSAGES, allMessages);
  },

  markMessagesAsRead: (groupId: string, userId: string) => {
    const allMessages = getFromDB<Record<string, Message[]>>(DB_KEYS.MESSAGES, {});
    if (allMessages[groupId]) {
      allMessages[groupId] = allMessages[groupId].map(m => {
        if (m.senderId !== userId && !m.readBy.includes(userId)) {
          return { ...m, readBy: [...m.readBy, userId] };
        }
        return m;
      });
      saveToDB(DB_KEYS.MESSAGES, allMessages);
    }
  },

  addReaction: (groupId: string, messageId: string, userId: string, emoji: string) => {
    const allMessages = getFromDB<Record<string, Message[]>>(DB_KEYS.MESSAGES, {});
    if (allMessages[groupId]) {
      allMessages[groupId] = allMessages[groupId].map(m => {
        if (m.id === messageId) {
          const reactions = m.reactions || {};
          const users = reactions[emoji] || [];
          if (users.includes(userId)) {
            reactions[emoji] = users.filter(id => id !== userId);
            if (reactions[emoji].length === 0) delete reactions[emoji];
          } else {
            reactions[emoji] = [...users, userId];
          }
          return { ...m, reactions: { ...reactions } };
        }
        return m;
      });
      saveToDB(DB_KEYS.MESSAGES, allMessages);
    }
  },

  simulateOthersRead: (groupId: string, senderId: string) => {
    const allMessages = getFromDB<Record<string, Message[]>>(DB_KEYS.MESSAGES, {});
    const groups = getFromDB<ChatGroup[]>(DB_KEYS.GROUPS, []);
    const group = groups.find(g => g.id === groupId);
    
    if (allMessages[groupId] && group) {
      const others = group.members.filter(id => id !== senderId);
      if (others.length === 0) return;
      
      allMessages[groupId] = allMessages[groupId].map(m => {
        if (m.senderId === senderId && m.readBy.length === 0) {
          // Add a random subset of others to readBy
          return { ...m, readBy: others.slice(0, Math.floor(Math.random() * others.length) + 1) };
        }
        return m;
      });
      saveToDB(DB_KEYS.MESSAGES, allMessages);
    }
  },

  // Session
  saveSession: (user: User) => {
    saveToDB(DB_KEYS.CURRENT_SESSION, user);
  },

  getSession: (): User | null => {
    return getFromDB<User | null>(DB_KEYS.CURRENT_SESSION, null);
  },

  clearSession: () => {
    localStorage.removeItem(DB_KEYS.CURRENT_SESSION);
  }
};
