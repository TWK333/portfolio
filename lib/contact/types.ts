export type ContactMessage = {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  read: boolean;
  createdAt: string;
};

export type ContactSubmissionInput = {
  name: string;
  email: string;
  subject: string;
  message: string;
  website?: string;
};

export type MessagesInboxData = {
  configured: boolean;
  unreadCount: number;
  messages: ContactMessage[];
};
