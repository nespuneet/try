
import React, { useState, useEffect } from 'react';
import { ArticleCard } from '../components/ArticleCard';
import { UserCard } from '../components/UserCard';
import { Pagination } from '../components/Pagination';
import { Spinner } from '../components/Spinner';
import { db } from '../services/db';
import { Article, User, Role } from '../types';

const ARTICLES_PER_PAGE = 20;

export const HomePage: React.FC = () => {
  const [articles, setArticles] = useState<Article[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [authors, setAuthors] = useState<Record<string, User>>({});
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [expandedCardId, setExpandedCardId] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const [publishedArticles, allUsers] = await Promise.all([
        db.getPublishedArticles(),
        db.getUsers(),
      ]);
      
      const approvedUsers = allUsers.filter(u => u.approved);
      const userMap = allUsers.reduce((acc, user) => {
        acc[user.id] = user;
        return acc;
      }, {} as Record<string, User>);

      setArticles(publishedArticles);
      setUsers(approvedUsers);
      setAuthors(userMap);
      setLoading(false);
    };

    fetchData();
  }, []);

  const totalPages = Math.ceil(articles.length / ARTICLES_PER_PAGE);
  const paginatedArticles = articles.slice(
    (currentPage - 1) * ARTICLES_PER_PAGE,
    currentPage * ARTICLES_PER_PAGE
  );

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <section id="articles">
        <h2 className="text-3xl sm:text-4xl font-bold text-center text-white mb-2">Published Articles</h2>
        <p className="text-center text-gray-400 mb-12">Discover insights from our expert writers.</p>
        
        {paginatedArticles.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {paginatedArticles.map(article => (
              <ArticleCard
                key={article.id}
                article={article}
                author={authors[article.authorId]}
                isExpanded={expandedCardId === article.id}
                onToggleExpand={setExpandedCardId}
              />
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-400 text-xl">No articles have been published yet. Check back soon!</p>
        )}

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      </section>

      <section id="experts" className="mt-20">
        <div className="w-full h-px bg-gray-700 my-12"></div>
        <h2 className="text-3xl sm:text-4xl font-bold text-center text-white mb-2">Admin & Expert Writers</h2>
         <p className="text-center text-gray-400 mb-12">The minds behind the content.</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
          {users.map(user => (
            <UserCard key={user.id} user={user} />
          ))}
        </div>
      </section>
    </div>
  );
};
