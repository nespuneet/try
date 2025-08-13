
import React from 'react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export const Pagination: React.FC<PaginationProps> = ({ currentPage, totalPages, onPageChange }) => {
  const pageNumbers = [];
  for (let i = 1; i <= totalPages; i++) {
    pageNumbers.push(i);
  }

  if (totalPages <= 1) {
    return null;
  }

  return (
    <nav className="flex justify-center items-center space-x-2 mt-12">
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="px-4 py-2 bg-[#404040] text-white rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-red-600 transition-colors"
      >
        &laquo; Prev
      </button>
      {pageNumbers.map(number => (
        <button
          key={number}
          onClick={() => onPageChange(number)}
          className={`px-4 py-2 rounded-md transition-colors ${
            currentPage === number
              ? 'bg-red-600 text-white font-bold'
              : 'bg-[#404040] text-white hover:bg-red-500'
          }`}
        >
          {number}
        </button>
      ))}
      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="px-4 py-2 bg-[#404040] text-white rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-red-600 transition-colors"
      >
        Next &raquo;
      </button>
    </nav>
  );
};
