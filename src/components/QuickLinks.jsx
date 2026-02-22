import { useState, useEffect } from 'react';

const QuickLinks = () => {
  const [links, setLinks] = useState([]);
  const [newLink, setNewLink] = useState({ name: '', url: '' });
  const [showAddForm, setShowAddForm] = useState(false);

  // 기본 링크들
  const defaultLinks = [
    { name: 'GitHub', url: 'https://github.com', icon: '💻' },
    { name: 'YouTube', url: 'https://youtube.com', icon: '📺' },
    { name: 'Gmail', url: 'https://gmail.com', icon: '📧' },
    { name: 'Google', url: 'https://google.com', icon: '🔍' },
    { name: 'Notion', url: 'https://notion.so', icon: '📝' },
    { name: 'Twitter', url: 'https://twitter.com', icon: '🐦' }
  ];

  useEffect(() => {
    // localStorage에서 링크 불러오기
    const savedLinks = localStorage.getItem('quickLinks');
    if (savedLinks) {
      setLinks(JSON.parse(savedLinks));
    } else {
      setLinks(defaultLinks);
      localStorage.setItem('quickLinks', JSON.stringify(defaultLinks));
    }
  }, []);

  const handleAddLink = (e) => {
    e.preventDefault();
    if (newLink.name && newLink.url) {
      const url = newLink.url.startsWith('http') ? newLink.url : `https://${newLink.url}`;
      const updatedLinks = [
        ...links,
        { name: newLink.name, url, icon: '🔗' }
      ];
      setLinks(updatedLinks);
      localStorage.setItem('quickLinks', JSON.stringify(updatedLinks));
      setNewLink({ name: '', url: '' });
      setShowAddForm(false);
    }
  };

  const handleDeleteLink = (index) => {
    const updatedLinks = links.filter((_, i) => i !== index);
    setLinks(updatedLinks);
    localStorage.setItem('quickLinks', JSON.stringify(updatedLinks));
  };

  const getFavicon = (url) => {
    try {
      const domain = new URL(url).hostname;
      return `https://www.google.com/s2/favicons?domain=${domain}&sz=32`;
    } catch {
      return null;
    }
  };

  return (
    <div className="neumorphism-extruded rounded-3xl p-5 sm:p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-[17px] font-semibold text-[#333333]">빠른 링크</h2>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="neumorphism-extruded-sm rounded-full px-4 py-2 text-[#333333] text-sm font-medium transition-all"
        >
          {showAddForm ? '취소' : '추가'}
        </button>
      </div>

      {showAddForm && (
        <form onSubmit={handleAddLink} className="mb-4 p-4 neumorphism-debossed rounded-2xl space-y-3">
          <input
            type="text"
            placeholder="사이트 이름"
            value={newLink.name}
            onChange={(e) => setNewLink({ ...newLink, name: e.target.value })}
            className="neumorphism-debossed-sm w-full rounded-2xl px-4 py-2.5 text-[15px] text-[#333333] placeholder:text-[#666666] focus:outline-none"
          />
          <input
            type="text"
            placeholder="URL (예: google.com)"
            value={newLink.url}
            onChange={(e) => setNewLink({ ...newLink, url: e.target.value })}
            className="neumorphism-debossed-sm w-full rounded-2xl px-4 py-2.5 text-[15px] text-[#333333] placeholder:text-[#666666] focus:outline-none"
          />
          <button type="submit" className="w-full py-2.5 neumorphism-extruded-sm rounded-2xl text-[#333333] text-[15px] font-medium transition-all">
            추가하기
          </button>
        </form>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {links.map((link, index) => (
          <a
            key={index}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative flex flex-col items-center justify-center neumorphism-debossed-sm rounded-2xl hover:neumorphism-extruded-sm p-4 min-h-[88px] transition-all"
          >
            <button
              onClick={(e) => {
                e.preventDefault();
                handleDeleteLink(index);
              }}
              className="absolute top-2 right-2 w-6 h-6 flex items-center justify-center neumorphism-extruded-sm rounded-full opacity-0 group-hover:opacity-100 text-[#666666] text-xs transition-opacity"
            >
              ✕
            </button>
            <span className="text-2xl mb-1.5">{link.icon}</span>
            <span className="text-[13px] font-medium text-[#333333] truncate w-full text-center">
              {link.name}
            </span>
          </a>
        ))}
      </div>
    </div>
  );
};

export default QuickLinks;
