
import React, { useState, useEffect, useCallback } from 'react';
import { db } from '../services/db';
import { Article, User, ArticleStatus, Role } from '../types';
import { Spinner } from '../components/Spinner';

export const AdminDashboard: React.FC = () => {
  const [articles, setArticles] = useState<Article[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [authors, setAuthors] = useState<Record<string, User>>({});
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'articles' | 'users'>('articles');

  const fetchData = useCallback(async () => {
    setLoading(true);
    const [allArticles, allUsers] = await Promise.all([
      db.getAllArticles(),
      db.getUsers()
    ]);
    
    const userMap = allUsers.reduce((acc, user) => {
      acc[user.id] = user;
      return acc;
    }, {} as Record<string, User>);
    
    setArticles(allArticles.sort((a,b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()));
    setUsers(allUsers);
    setAuthors(userMap);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleArticleStatusChange = async (articleId: string, status: ArticleStatus) => {
    await db.updateArticleStatus(articleId, status);
    fetchData();
  };

  const handleArticleDelete = async (articleId: string) => {
    if (window.confirm('Are you sure you want to delete this article permanently?')) {
        await db.deleteArticle(articleId);
        fetchData();
    }
  };

  const handleUserApproval = async (userId: string) => {
      await db.approveUser(userId);
      fetchData();
  };
  
  const handleUserDelete = async (userId: string) => {
    if (window.confirm('Are you sure you want to delete this user permanently? This will also delete their article.')) {
        await db.deleteUser(userId);
        fetchData();
    }
  };

  const renderArticleList = (title: string, articleList: Article[]) => (
    <div className="bg-[#404040] p-4 rounded-lg">
      <h3 className="text-xl font-bold mb-4">{title} ({articleList.length})</h3>
      <div className="space-y-4">
        {articleList.length > 0 ? articleList.map(article => (
          <div key={article.id} className="bg-gray-700 p-4 rounded-md flex justify-between items-center">
            <div>
              <p className="font-semibold text-white">{article.title}</p>
              <p className="text-sm text-gray-400">by {authors[article.authorId]?.name || 'Unknown'}</p>
            </div>
            <div className="flex space-x-2">
              {article.status === ArticleStatus.PENDING && (
                <>
                  <button onClick={() => handleArticleStatusChange(article.id, ArticleStatus.PUBLISHED)} className="bg-green-600 text-white px-3 py-1 rounded-md text-sm hover:bg-green-700">Approve</button>
                  <button onClick={() => handleArticleStatusChange(article.id, ArticleStatus.REJECTED)} className="bg-yellow-600 text-white px-3 py-1 rounded-md text-sm hover:bg-yellow-700">Reject</button>
                </>
              )}
               <button onClick={() => handleArticleDelete(article.id)} className="bg-red-600 text-white px-3 py-1 rounded-md text-sm hover:bg-red-700">Delete</button>
            </div>
          </div>
        )) : <p className="text-gray-400">No articles in this category.</p>}
      </div>
    </div>
  );

  const renderUserList = (title: string, userList: User[]) => (
     <div className="bg-[#404040] p-4 rounded-lg">
      <h3 className="text-xl font-bold mb-4">{title} ({userList.length})</h3>
      <div className="space-y-4">
        {userList.length > 0 ? userList.map(user => (
          <div key={user.id} className="bg-gray-700 p-4 rounded-md flex justify-between items-center">
            <div>
              <p className="font-semibold text-white">{user.name}</p>
              <p className="text-sm text-gray-400">{user.email}</p>
            </div>
            <div className="flex space-x-2">
              {!user.approved && user.role === Role.EXPERT && (
                <button onClick={() => handleUserApproval(user.id)} className="bg-green-600 text-white px-3 py-1 rounded-md text-sm hover:bg-green-700">Approve Expert</button>
              )}
              {user.role === Role.EXPERT && (
                <button onClick={() => handleUserDelete(user.id)} className="bg-red-600 text-white px-3 py-1 rounded-md text-sm hover:bg-red-700">Delete</button>
              )}
            </div>
          </div>
        )) : <p className="text-gray-400">No users in this category.</p>}
      </div>
    </div>
  );

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-bold text-white mb-6">Admin Dashboard</h1>
       <div className="flex space-x-4 border-b border-gray-700 mb-6">
          <button onClick={() => setView('articles')} className={`py-2 px-4 text-lg font-semibold ${view === 'articles' ? 'text-red-500 border-b-2 border-red-500' : 'text-gray-400'}`}>Manage Articles</button>
          <button onClick={() => setView('users')} className={`py-2 px-4 text-lg font-semibold ${view === 'users' ? 'text-red-500 border-b-2 border-red-500' : 'text-gray-400'}`}>Manage Users</button>
      </div>

      {loading ? <Spinner /> : (
        <>
        {view === 'articles' && (
            <div className="space-y-8">
              {renderArticleList("Pending Approval", articles.filter(a => a.status === ArticleStatus.PENDING))}
              {renderArticleList("Published Articles", articles.filter(a => a.status === ArticleStatus.PUBLISHED))}
              {renderArticleList("Rejected Articles", articles.filter(a => a.status === ArticleStatus.REJECTED))}
            </div>
        )}
        {view === 'users' && (
             <div className="space-y-8">
                {renderUserList("Pending Approval", users.filter(u => !u.approved && u.role === Role.EXPERT))}
                {renderUserList("Approved Experts", users.filter(u => u.approved && u.role === Role.EXPERT))}
                {renderUserList("Admins", users.filter(u => u.role === Role.ADMIN))}
            </div>
        )}
        </>
      )}
    </div>
  );
};
