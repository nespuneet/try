import { User, Article, Role, ArticleStatus } from '../types';

// Helper for image file to base64
const toBase64 = (file: File): Promise<string> => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
});

// Mock password hashing (in a real app, use bcrypt)
const pseudoHash = (password: string) => `hashed_${password}`;

class DatabaseService {
    constructor() {
        this.init();
    }

    private init() {
        if (!localStorage.getItem('users')) {
            const adminUser: User = {
                id: 'admin_01',
                name: 'Admin User',
                email: 'admin@schooladda.in',
                passwordHash: pseudoHash('admin123'),
                role: Role.ADMIN,
                photoUrl: 'https://i.pravatar.cc/150?u=admin_01',
                approved: true,
            };
            localStorage.setItem('users', JSON.stringify([adminUser]));
        }
        if (!localStorage.getItem('articles')) {
            localStorage.setItem('articles', JSON.stringify([]));
        }
        if (!localStorage.getItem('session')) {
            localStorage.setItem('session', JSON.stringify(null));
        }
    }

    private getUsersFromStorage(): User[] {
        return JSON.parse(localStorage.getItem('users') || '[]');
    }

    private saveUsers(users: User[]) {
        localStorage.setItem('users', JSON.stringify(users));
    }

    private getArticlesFromStorage(): Article[] {
        return JSON.parse(localStorage.getItem('articles') || '[]');
    }

    private saveArticles(articles: Article[]) {
        localStorage.setItem('articles', JSON.stringify(articles));
    }
    
    // Auth methods
    async login(email: string, passwordAttempt: string): Promise<User | null> {
        const users = this.getUsersFromStorage();
        const user = users.find(u => u.email === email && u.passwordHash === pseudoHash(passwordAttempt));
        if (user) {
            localStorage.setItem('session', JSON.stringify(user));
            return user;
        }
        return null;
    }

    async logout(): Promise<void> {
        localStorage.setItem('session', JSON.stringify(null));
    }

    async checkSession(): Promise<User | null> {
        return JSON.parse(localStorage.getItem('session') || 'null');
    }

    async registerExpert(data: { name: string; email: string; password: string }): Promise<boolean> {
        const users = this.getUsersFromStorage();
        if (users.some(u => u.email === data.email)) {
            return false; // User already exists
        }
        const newUser: User = {
            id: `user_${Date.now()}`,
            name: data.name,
            email: data.email,
            passwordHash: pseudoHash(data.password),
            role: Role.EXPERT,
            photoUrl: `https://i.pravatar.cc/150?u=${Date.now()}`,
            approved: false,
        };
        users.push(newUser);
        this.saveUsers(users);
        return true;
    }

    // User management methods
    async getUsers(): Promise<User[]> {
        return this.getUsersFromStorage();
    }

    async approveUser(userId: string): Promise<void> {
        const users = this.getUsersFromStorage();
        const userIndex = users.findIndex(u => u.id === userId);
        if (userIndex > -1) {
            users[userIndex].approved = true;
            this.saveUsers(users);
        }
    }

    async deleteUser(userId: string): Promise<void> {
        let users = this.getUsersFromStorage();
        users = users.filter(u => u.id !== userId);
        this.saveUsers(users);

        let articles = this.getArticlesFromStorage();
        articles = articles.filter(a => a.authorId !== userId);
        this.saveArticles(articles);
    }
    
    // Article management methods
    async getAllArticles(): Promise<Article[]> {
        return this.getArticlesFromStorage();
    }

    async getPublishedArticles(): Promise<Article[]> {
        return this.getArticlesFromStorage().filter(a => a.status === ArticleStatus.PUBLISHED);
    }

    async getArticleByAuthor(authorId: string): Promise<Article | null> {
        return this.getArticlesFromStorage().find(a => a.authorId === authorId) || null;
    }

    async submitArticle(data: { authorId: string, title: string, content: string, imageFile: File }): Promise<Article | null> {
        const imageUrl = await toBase64(data.imageFile);
        
        const newArticle: Article = {
            id: `article_${Date.now()}`,
            authorId: data.authorId,
            title: data.title,
            content: data.content,
            imageUrl: imageUrl,
            status: ArticleStatus.PENDING,
            submittedAt: new Date().toISOString(),
        };

        let articles = this.getArticlesFromStorage();
        // Remove old article from the same author, if any, to allow resubmission.
        articles = articles.filter(a => a.authorId !== data.authorId);
        articles.push(newArticle);
        
        this.saveArticles(articles);
        return newArticle;
    }

    async updateArticleStatus(articleId: string, status: ArticleStatus): Promise<void> {
        const articles = this.getArticlesFromStorage();
        const articleIndex = articles.findIndex(a => a.id === articleId);
        if (articleIndex > -1) {
            articles[articleIndex].status = status;
            this.saveArticles(articles);
        }
    }

    async deleteArticle(articleId: string): Promise<void> {
        let articles = this.getArticlesFromStorage();
        articles = articles.filter(a => a.id !== articleId);
        this.saveArticles(articles);
    }
}

export const db = new DatabaseService();
