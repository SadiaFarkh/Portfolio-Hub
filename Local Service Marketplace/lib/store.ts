import { create } from "zustand";

interface User {
  id: string;
  name: string;
  email: string;
  role: "CUSTOMER" | "PROVIDER" | "ADMIN";
  phoneNumber?: string;
  profileImage?: string;
  provider?: {
    id: string;
    businessName: string;
    category: string;
    bio: string;
    pricePerHour: number;
    experienceYears: number;
    skills: string[];
    portfolioImages: string[];
    isVerified: boolean;
    rating: number;
  };
}

interface Booking {
  id: string;
  customerId: string;
  providerId: string;
  serviceDate: string;
  hours: number;
  totalAmount: number;
  status: "PENDING" | "ACCEPTED" | "COMPLETED" | "CANCELLED";
  notes?: string;
  customer?: {
    name: string;
    email: string;
    phoneNumber?: string;
    profileImage?: string;
  };
  provider?: {
    businessName: string;
    category: string;
    user: {
      name: string;
      email: string;
      phoneNumber?: string;
      profileImage?: string;
    };
  };
  payment?: {
    id: string;
    amount: number;
    status: "PENDING" | "COMPLETED" | "FAILED" | "REFUNDED";
    method: "STRIPE" | "EASYPAISA" | "JAZZCASH";
    transactionId: string;
  };
}

interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  isRead: boolean;
  createdAt: string;
}

interface Contact {
  id: string;
  name: string;
  email: string;
  profileImage: string;
  role: string;
}

interface Notification {
  id: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

interface AppState {
  user: User | null;
  bookings: Booking[];
  notifications: Notification[];
  contacts: Contact[];
  currentChatId: string | null;
  messages: Message[];
  loading: boolean;
  error: string | null;

  // Actions
  setUser: (user: User | null) => void;
  fetchUser: () => Promise<void>;
  logout: () => Promise<void>;
  fetchBookings: () => Promise<void>;
  fetchNotifications: () => Promise<void>;
  markNotificationsRead: (id?: string) => Promise<void>;
  fetchContacts: () => Promise<void>;
  setCurrentChatId: (chatId: string | null) => void;
  fetchMessages: (contactId: string) => Promise<void>;
  sendMessage: (receiverId: string, content: string) => Promise<void>;
}

export const useStore = create<AppState>((set, get) => ({
  user: null,
  bookings: [],
  notifications: [],
  contacts: [],
  currentChatId: null,
  messages: [],
  loading: false,
  error: null,

  setUser: (user) => set({ user }),

  fetchUser: async () => {
    try {
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        const data = await res.json();
        set({ user: data.user });
      } else {
        set({ user: null });
      }
    } catch {
      set({ user: null });
    }
  },

  logout: async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      set({ user: null, bookings: [], notifications: [], contacts: [], messages: [], currentChatId: null });
    } catch (e) {
      console.error("Logout failed", e);
    }
  },

  fetchBookings: async () => {
    try {
      const res = await fetch("/api/bookings");
      if (res.ok) {
        const data = await res.json();
        set({ bookings: data.bookings });
      }
    } catch (e) {
      console.error("Failed to fetch bookings", e);
    }
  },

  fetchNotifications: async () => {
    try {
      const res = await fetch("/api/notifications");
      if (res.ok) {
        const data = await res.json();
        set({ notifications: data.notifications });
      }
    } catch (e) {
      console.error("Failed to fetch notifications", e);
    }
  },

  markNotificationsRead: async (id) => {
    try {
      const res = await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (res.ok) {
        get().fetchNotifications();
      }
    } catch (e) {
      console.error("Failed to mark notifications as read", e);
    }
  },

  fetchContacts: async () => {
    try {
      const res = await fetch("/api/chat");
      if (res.ok) {
        const data = await res.json();
        set({ contacts: data.contacts });
      }
    } catch (e) {
      console.error("Failed to fetch contacts", e);
    }
  },

  setCurrentChatId: (chatId) => {
    set({ currentChatId: chatId });
    if (chatId) {
      get().fetchMessages(chatId);
    } else {
      set({ messages: [] });
    }
  },

  fetchMessages: async (contactId) => {
    try {
      const res = await fetch(`/api/chat?contactId=${contactId}`);
      if (res.ok) {
        const data = await res.json();
        set({ messages: data.messages });
      }
    } catch (e) {
      console.error("Failed to fetch messages", e);
    }
  },

  sendMessage: async (receiverId, content) => {
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ receiverId, content }),
      });
      if (res.ok) {
        const data = await res.json();
        set((state) => ({
          messages: [...state.messages, data.message],
        }));
        // Update contact list ordering
        get().fetchContacts();
      }
    } catch (e) {
      console.error("Failed to send message", e);
    }
  },
}));
