import React from 'react';

interface HashtagSidebarProps {
  tags: string[];
  activeTag: string | null;
  onTagClick: (tag: string) => void;
}

const HashtagSidebar: React.FC<HashtagSidebarProps> = ({ tags, activeTag, onTagClick }) => {
  return (
    <aside className="bg-white shadow-md rounded-lg p-6 w-full lg:w-64">
      <h3 className="text-xl font-bold text-gray-800 mb-4">Hashtags</h3>
      <div className="flex flex-wrap gap-2">
        {tags.map((tag) => (
          <button
            key={tag}
            onClick={() => onTagClick(tag)}
            className={`px-3 py-1 text-sm font-medium rounded-full transition-colors ${
              activeTag === tag
                ? 'bg-teal-500 text-white shadow'
                : 'bg-gray-200 text-gray-700 hover:bg-teal-200'
            }`}
          >
            #{tag}
          </button>
        ))}
      </div>
    </aside>
  );
};

export default HashtagSidebar;
