
export enum Role {
  ADMIN = 'ADMIN',
  EXPERT = 'EXPERT',
}

export enum ArticleStatus {
  PENDING = 'PENDING',
  PUBLISHED = 'PUBLISHED',
  REJECTED = 'REJECTED',
}

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string; // In a real app, this would be a hash.
  role: Role;
  photoUrl: string;
  approved: boolean;
}

export interface Article {
  id: string;
  authorId: string;
  title: string;
  content: string;
  imageUrl: string;
  status: ArticleStatus;
  submittedAt: string;
}
