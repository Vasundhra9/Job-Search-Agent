export interface Job {
  title: string;
  company: string;
  location: string;
  description: string;
  applyLink: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}
