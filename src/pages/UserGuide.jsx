import React, { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { BookOpen } from 'lucide-react';
import './UserGuide.css';

const UserGuide = () => {
  const [content, setContent] = useState('');

  useEffect(() => {
    fetch('/user_guide.md')
      .then(res => res.text())
      .then(text => setContent(text))
      .catch(err => console.error("Error loading user guide:", err));
  }, []);

  return (
    <div className="animate-fade-in max-w-4xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <BookOpen className="text-primary" size={32} />
        <h1>User Guide</h1>
      </div>
      
      <div className="card user-guide-content">
        {content ? (
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {content}
          </ReactMarkdown>
        ) : (
          <p className="text-gray text-center p-8">Loading user guide...</p>
        )}
      </div>
    </div>
  );
};

export default UserGuide;
