
import React, { useState } from 'react';
import { Article, User } from '../types';

interface ArticleCardProps {
  article: Article;
  author: User;
  isExpanded: boolean;
  onToggleExpand: (id: string | null) => void;
}

export const ArticleCard: React.FC<ArticleCardProps> = ({ article, author, isExpanded, onToggleExpand }) => {
  const truncateWords = (text: string, count: number) => {
    return text.split(' ').slice(0, count).join(' ') + '...';
  };

  const handleCardClick = () => {
    onToggleExpand(isExpanded ? null : article.id);
  };

  return (
    <div className={`group [perspective:1000px] w-full h-96 transition-all duration-700 ${isExpanded ? 'z-40' : 'z-10'}`}>
      <div
        className={`relative w-full h-full transition-transform duration-700 ease-in-out [transform-style:preserve-3d] ${isExpanded ? '[transform:rotateY(180deg)]' : ''}`}
      >
        {/* Front Face */}
        <div className="absolute w-full h-full [backface-visibility:hidden] bg-[#404040] rounded-xl shadow-lg shadow-black/50 flex flex-col overflow-hidden">
          <img src={author.photoUrl} alt={author.name} className="w-full h-40 object-cover" />
          <div className="p-4 flex flex-col flex-grow">
            <h3 className="text-xl font-bold text-white">{author.name}</h3>
            <p className="text-gray-300 mt-2 text-sm flex-grow">
              {truncateWords(article.content, 15)}
            </p>
            <button
              onClick={handleCardClick}
              className="mt-4 w-full bg-red-600 text-white font-bold py-2 px-4 rounded-md hover:bg-red-700 transition-all duration-300"
            >
              Read More
            </button>
          </div>
        </div>
        
        {/* Back Face */}
        <div className="absolute w-full h-full [backface-visibility:hidden] [transform:rotateY(180deg)] bg-[#4a4a4a] rounded-xl shadow-lg shadow-black/50 flex flex-col overflow-hidden">
          <img src={article.imageUrl} alt={article.title} className="w-full h-40 object-cover" />
          <div className="p-4 flex flex-col flex-grow overflow-y-auto">
            <h3 className="text-xl font-bold text-white">{author.name}</h3>
            <h4 className="text-lg font-semibold text-red-400 mt-1">{article.title}</h4>
            <p className="text-gray-200 mt-2 text-sm flex-grow">
              {article.content}
            </p>
            <button
              onClick={handleCardClick}
              className="mt-4 w-full bg-gray-600 text-white font-bold py-2 px-4 rounded-md hover:bg-gray-700 transition-all duration-300"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
