import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../services/db';
import { Article, ArticleStatus } from '../types';
import { Spinner } from '../components/Spinner';

export const ExpertDashboard: React.FC = () => {
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [wordCount, setWordCount] = useState(0);
  const [submittedArticle, setSubmittedArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);
  const [wasRejected, setWasRejected] = useState(false);

  useEffect(() => {
    const checkExistingArticle = async () => {
      setLoading(true);
      if (user) {
        const article = await db.getArticleByAuthor(user.id);
        setSubmittedArticle(article);
        if (article && article.status === ArticleStatus.REJECTED) {
          setWasRejected(true);
        } else {
          setWasRejected(false);
        }
      }
      setLoading(false);
    };
    checkExistingArticle();
  }, [user]);

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const text = e.target.value;
    setContent(text);
    setWordCount(text.trim().split(/\s+/).filter(Boolean).length);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.type === 'image/jpeg' || file.type === 'image/png') {
        setImage(file);
        setError('');
      } else {
        setError('Please upload a JPEG or PNG image.');
        e.target.value = '';
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (wordCount > 300) {
      setError('Article content cannot exceed 300 words.');
      return;
    }
    if (!image) {
      setError('Please upload an image for your article.');
      return;
    }
    if (!user) {
      setError('You must be logged in to submit an article.');
      return;
    }
    
    setLoading(true);
    const newArticle = await db.submitArticle({
      authorId: user.id,
      title,
      content,
      imageFile: image,
    });
    setLoading(false);

    if (newArticle) {
      setSuccess('Article submitted successfully for approval!');
      setSubmittedArticle(newArticle);
      setWasRejected(false);
      setTitle('');
      setContent('');
      setImage(null);
      setWordCount(0);
      const fileInput = document.getElementById('image') as HTMLInputElement;
      if(fileInput) fileInput.value = '';
    } else {
      setError('Failed to submit article. Please try again.');
    }
  };
  
  if (loading) return <div className="p-8 flex justify-center items-center"><Spinner /></div>;

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-bold text-white mb-6">Expert Dashboard</h1>
      
      {submittedArticle && submittedArticle.status !== ArticleStatus.REJECTED ? (
        <div className="bg-[#404040] p-6 rounded-lg shadow-lg">
          <h2 className="text-2xl font-semibold text-white">Your Submitted Article</h2>
          <p className="mt-2 text-lg">Title: <span className="font-normal text-gray-300">{submittedArticle.title}</span></p>
          <p className="mt-2">Status: 
            <span className={`font-bold ml-2 px-3 py-1 rounded-full text-sm ${
                submittedArticle.status === ArticleStatus.PENDING ? 'bg-yellow-600 text-yellow-100' :
                submittedArticle.status === ArticleStatus.PUBLISHED ? 'bg-green-600 text-green-100' :
                'bg-red-600 text-red-100'
            }`}>
              {submittedArticle.status}
            </span>
          </p>
           <p className="text-gray-400 mt-4">You can only submit one article. Once your article is reviewed, you may be able to submit another.</p>
        </div>
      ) : (
        <div className="bg-[#404040] p-6 rounded-lg shadow-lg">
          <h2 className="text-2xl font-semibold text-white mb-4">Submit Your Article</h2>
          {wasRejected && !success && (
             <p className="bg-yellow-800 text-yellow-200 p-3 rounded-md text-center mb-4">
              Your previous article was rejected. You may submit a new one.
            </p>
          )}
          {error && <p className="bg-red-900 text-red-300 p-3 rounded-md text-center mb-4">{error}</p>}
          {success && <p className="bg-green-900 text-green-300 p-3 rounded-md text-center mb-4">{success}</p>}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="title" className="text-sm font-bold text-gray-300 block mb-2">Article Title</label>
              <input type="text" id="title" value={title} onChange={e => setTitle(e.target.value)} required className="w-full p-3 bg-gray-700 text-white rounded-md border border-gray-600 focus:outline-none focus:ring-2 focus:ring-red-500" />
            </div>
            <div>
              <label htmlFor="content" className="text-sm font-bold text-gray-300 block mb-2">Content (Max 300 words)</label>
              <textarea id="content" value={content} onChange={handleContentChange} required rows={8} className="w-full p-3 bg-gray-700 text-white rounded-md border border-gray-600 focus:outline-none focus:ring-2 focus:ring-red-500"></textarea>
              <p className={`text-right text-sm mt-1 ${wordCount > 300 ? 'text-red-500' : 'text-gray-400'}`}>{wordCount} / 300 words</p>
            </div>
            <div>
              <label htmlFor="image" className="text-sm font-bold text-gray-300 block mb-2">Upload Image (JPEG/PNG)</label>
              <input type="file" id="image" onChange={handleImageChange} required accept="image/jpeg, image/png" className="w-full text-gray-300 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-red-600 file:text-white hover:file:bg-red-700"/>
            </div>
            <button type="submit" disabled={loading} className="w-full bg-red-600 text-white font-bold py-3 px-4 rounded-md hover:bg-red-700 transition-colors disabled:bg-red-800 disabled:cursor-not-allowed flex justify-center items-center">
              {loading ? <Spinner/> : 'Submit for Approval'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};