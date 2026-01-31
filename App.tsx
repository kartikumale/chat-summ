
import React, { useState, useEffect } from 'react';
import { AuthState, User, ChatGroup, Message } from './types';
import { generateKeyPair, encryptMessage } from './cryptoService';
import { DB } from './db';
import Sidebar from './components/Sidebar';
import ChatWindow from './components/ChatWindow';
import LoginPage from './components/LoginPage';
import SettingsPage from './components/SettingsPage';
import Logo from './components/Logo';

const App: React.FC = () => {
  const [auth, setAuth] = useState<AuthState>({
    isAuthenticated: false,
    user: null
  });
  
  const [activeGroup, setActiveGroup] = useState<ChatGroup | null>(null);
  const [contacts, setContacts] = useState<User[]>([]);
  const [groups, setGroups] = useState<ChatGroup[]>([]);
  const [messages, setMessages] = useState<Record<string, Message[]>>({});
  const [view, setView] = useState<'chat' | 'settings'>('chat');

  // Apply theme to document body
  useEffect(() => {
    if (auth.user?.theme) {
      const themes = ['theme-midnight', 'theme-gold', 'theme-cyber', 'theme-autumn', 'theme-amber'];
      document.body.classList.remove(...themes);
      if (auth.user.theme !== 'classic') {
        document.body.classList.add(`theme-${auth.user.theme}`);
      }
    }
  }, [auth.user?.theme]);

  useEffect(() => {
    const sessionUser = DB.getSession();
    if (sessionUser) {
      const refreshedUser = { ...sessionUser, isOnline: true, lastSeen: new Date().toISOString() };
      setAuth({ isAuthenticated: true, user: refreshedUser });
      DB.updateUser(refreshedUser);
      loadUserData(refreshedUser.id);
    }
  }, []);

  useEffect(() => {
    if (!auth.user) return;
    const interval = setInterval(() => {
      const updatedUser = { ...auth.user!, isOnline: true, lastSeen: new Date().toISOString() };
      DB.updateUser(updatedUser);
      setContacts(DB.getAllUsers());
      
      if (activeGroup) {
        const freshMessages = DB.getMessages(activeGroup.id);
        setMessages(prev => ({ ...prev, [activeGroup.id]: freshMessages }));
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [auth.user, activeGroup]);

  useEffect(() => {
    if (auth.user && activeGroup) {
      DB.markMessagesAsRead(activeGroup.id, auth.user.id);
      const freshMessages = DB.getMessages(activeGroup.id);
      setMessages(prev => ({ ...prev, [activeGroup.id]: freshMessages }));
    }
  }, [activeGroup, auth.user]);

  const loadUserData = (userId: string) => {
    const userGroups = DB.getGroupsForUser(userId);
    const allUsers = DB.getAllUsers();
    setGroups(userGroups);
    setContacts(allUsers);
    const msgs: Record<string, Message[]> = {};
    userGroups.forEach(g => {
      msgs[g.id] = DB.getMessages(g.id);
    });
    setMessages(msgs);
  };

  const handleLogin = (email: string, password?: string) => {
    const user = DB.loginUser(email, password);
    if (user) {
      const loggedInUser = { ...user, isOnline: true, lastSeen: new Date().toISOString() };
      DB.updateUser(loggedInUser);
      setAuth({ isAuthenticated: true, user: loggedInUser });
      DB.saveSession(loggedInUser);
      loadUserData(loggedInUser.id);
      return true;
    }
    return false;
  };

  const handleRegister = (name: string, email: string, phoneNumber: string, password?: string) => {
    const { publicKey, privateKey } = generateKeyPair();
    const newUser: User = {
      id: 'u_' + Math.random().toString(36).substr(2, 9),
      name,
      email,
      phoneNumber,
      password,
      avatar: `https://picsum.photos/seed/${email}/100/100`,
      bio: "Secure Business Communications Professional",
      publicKey,
      privateKey,
      isOnline: true,
      lastSeen: new Date().toISOString(),
      theme: 'classic',
      privacySettings: {
        showPhotos: true,
        showVideos: true,
        showLinks: true
      }
    };
    const registered = DB.registerUser(newUser);
    if (registered) {
      setAuth({ isAuthenticated: true, user: registered });
      DB.saveSession(registered);
      loadUserData(registered.id);
      return true;
    }
    return false;
  };

  const handleAddUserByPhone = (phoneNumber: string): string | null => {
    const userFound = DB.findUserByPhone(phoneNumber);
    if (!userFound) return "User not found.";
    if (userFound.id === auth.user?.id) return "You cannot add yourself.";
    if (contacts.find(c => c.id === userFound.id)) return "User already in contacts.";
    loadUserData(auth.user!.id);
    return null;
  };

  const handleUpdateProfile = (name: string, bio: string, privacySettings?: User['privacySettings'], avatar?: string, theme?: User['theme']) => {
    if (!auth.user) return;
    const updatedUser = { 
      ...auth.user, 
      name, 
      bio, 
      avatar: avatar || auth.user.avatar,
      theme: theme || auth.user.theme,
      privacySettings: privacySettings || auth.user.privacySettings 
    };
    DB.updateUser(updatedUser);
    DB.saveSession(updatedUser);
    setAuth({ ...auth, user: updatedUser });
    const allUsers = DB.getAllUsers();
    setContacts(allUsers);
  };

  const handleLogout = () => {
    if (auth.user) {
      const offlineUser = { ...auth.user, isOnline: false, lastSeen: new Date().toISOString() };
      DB.updateUser(offlineUser);
    }
    DB.clearSession();
    setAuth({ isAuthenticated: false, user: null });
    setActiveGroup(null);
    setView('chat');
    document.body.className = "bg-gray-50 text-gray-900 overflow-hidden"; // Reset theme on logout
  };

  const handleCreateGroup = (name: string, members: User[]) => {
    if (!auth.user) return;
    const memberIds = [...members.map(m => m.id), auth.user.id];
    const newGroup: ChatGroup = {
      id: 'g_' + Math.random().toString(36).substr(2, 9),
      name,
      members: memberIds,
      unreadCount: 0,
      lastMessage: 'Group created'
    };
    DB.createGroup(newGroup);
    setGroups(prev => [...prev, newGroup]);
    setMessages(prev => ({ ...prev, [newGroup.id]: [] }));
    setActiveGroup(newGroup);
    setView('chat');
  };

  const handleSendMessage = async (text: string, media?: { type: 'image' | 'video' | 'link', url: string }) => {
    if (!auth.user || !activeGroup) return;
    const encrypted = await encryptMessage(text, activeGroup.id);
    const newMessage: Message = {
      id: Date.now().toString(),
      senderId: auth.user.id,
      senderName: auth.user.name,
      text,
      encryptedText: encrypted,
      timestamp: new Date().toISOString(),
      mediaType: media?.type,
      mediaUrl: media?.url,
      groupName: activeGroup.name,
      readBy: []
    };
    DB.saveMessage(activeGroup.id, newMessage);
    DB.updateGroupLastMessage(activeGroup.id, media ? `[Shared ${media.type}]` : text);
    
    setMessages(prev => ({ ...prev, [activeGroup.id]: [...(prev[activeGroup.id] || []), newMessage] }));
    setGroups(prev => prev.map(g => g.id === activeGroup.id ? { ...g, lastMessage: media ? `[Shared ${media.type}]` : text } : g));

    setTimeout(() => {
      DB.simulateOthersRead(activeGroup.id, auth.user!.id);
      const updatedMessages = DB.getMessages(activeGroup.id);
      setMessages(prev => ({ ...prev, [activeGroup.id]: updatedMessages }));
    }, 2500);
  };

  const handleReactToMessage = (messageId: string, emoji: string) => {
    if (!auth.user || !activeGroup) return;
    DB.addReaction(activeGroup.id, messageId, auth.user.id, emoji);
    const updatedMessages = DB.getMessages(activeGroup.id);
    setMessages(prev => ({ ...prev, [activeGroup.id]: updatedMessages }));
  };

  if (!auth.isAuthenticated || !auth.user) {
    return <LoginPage onLogin={handleLogin} onRegister={handleRegister} />;
  }

  const showSidebarOnMobile = !activeGroup && view !== 'settings';

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-gray-100">
      <div className={`
        ${showSidebarOnMobile ? 'flex' : 'hidden md:flex'} 
        w-full md:w-80 h-full border-r border-gray-200 bg-white
      `}>
        <Sidebar 
          groups={groups} 
          contacts={contacts.filter(u => u.id !== auth.user?.id)}
          activeGroup={activeGroup} 
          setActiveGroup={(g) => { setActiveGroup(g); setView('chat'); }} 
          currentUser={auth.user}
          onLogout={handleLogout}
          onOpenSettings={() => { setView('settings'); setActiveGroup(null); }}
          onCreateGroup={handleCreateGroup}
          onAddUserByPhone={handleAddUserByPhone}
        />
      </div>

      <div className={`
        ${!showSidebarOnMobile ? 'flex' : 'hidden md:flex'} 
        flex-1 flex flex-col h-full overflow-hidden bg-white
      `}>
        {view === 'settings' ? (
          <SettingsPage 
            user={auth.user} 
            allMessages={Object.values(messages).flat()}
            onUpdate={handleUpdateProfile} 
            onClose={() => setView('chat')} 
          />
        ) : activeGroup ? (
          <ChatWindow 
            group={activeGroup} 
            messages={messages[activeGroup.id] || []} 
            onSendMessage={handleSendMessage}
            onReactToMessage={handleReactToMessage}
            currentUser={auth.user}
            contacts={contacts}
            onBack={() => setActiveGroup(null)}
          />
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-400 bg-slate-50 p-6 text-center animate-in fade-in duration-700">
            <div className="relative mb-12 group">
              <div className="absolute inset-0 bg-indigo-500/20 blur-3xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-1000"></div>
              <Logo size="xl" className="z-10 relative" />
            </div>
            
            <div className="max-w-sm space-y-4">
              <h2 className="text-2xl font-black text-slate-800 tracking-tighter uppercase">ChartSumm Hub</h2>
              <div className="flex items-center justify-center space-x-2">
                <span className="h-px w-8 bg-slate-200"></span>
                <p className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-400">Secure AI Enterprise</p>
                <span className="h-px w-8 bg-slate-200"></span>
              </div>
              <p className="text-xs font-bold text-slate-400 leading-relaxed pt-2">
                Welcome back, <span className="text-indigo-600">{auth.user.name}</span>. Your encrypted communication channels are ready for transmission.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;
