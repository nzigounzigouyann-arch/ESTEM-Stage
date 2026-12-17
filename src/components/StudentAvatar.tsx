import React, { useState } from 'react';

interface StudentAvatarProps {
  name: string;
  initials: string;
  photoUrl?: string;
  size?: 'sm' | 'md' | 'lg';
  onClick?: (e: React.MouseEvent) => void;
  title?: string;
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'w-9 h-9 text-xs',
  md: 'w-10 h-10 text-xs',
  lg: 'w-14 h-14 text-base',
};

export const StudentAvatar: React.FC<StudentAvatarProps> = ({
  name,
  initials,
  photoUrl,
  size = 'md',
  onClick,
  title,
}) => {
  const [imgError, setImgError] = useState(false);

  const showImg = Boolean(photoUrl && !imgError);
  const sizeClass = SIZE_CLASSES[size];

  const content = showImg ? (
    <img
      src={photoUrl}
      alt={name}
      referrerPolicy="no-referrer"
      onError={() => setImgError(true)}
      className="w-full h-full object-cover"
    />
  ) : (
    <span>{initials}</span>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        title={title ?? name}
        className={`${sizeClass} rounded-full overflow-hidden bg-[#0F172A] text-white font-bold flex items-center justify-center shrink-0 ring-2 ring-[#2563EB]/25 hover:ring-[#2563EB] transition-all cursor-pointer`}
      >
        {content}
      </button>
    );
  }

  return (
    <div
      className={`${sizeClass} rounded-full overflow-hidden bg-[#0F172A] text-white font-bold flex items-center justify-center shrink-0 ring-2 ring-[#2563EB]/20`}
    >
      {content}
    </div>
  );
};
