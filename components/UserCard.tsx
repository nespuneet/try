
import React from 'react';
import { User } from '../types';

interface UserCardProps {
  user: User;
}

export const UserCard: React.FC<UserCardProps> = ({ user }) => {
  return (
    <div className="bg-[#404040] rounded-lg shadow-md p-4 flex flex-col items-center text-center transform hover:scale-105 hover:shadow-red-500/30 transition-all duration-300">
      <img src={user.photoUrl} alt={user.name} className="w-24 h-24 rounded-full object-cover border-4 border-red-600" />
      <h3 className="mt-4 text-lg font-bold text-white">{user.name}</h3>
      <p className="text-sm text-red-400">{user.role}</p>
    </div>
  );
};
