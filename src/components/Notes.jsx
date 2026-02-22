import { useState, useEffect, useRef } from 'react';

function Notes() {
  const [notes, setNotes] = useState([]);
  const [selectedNote, setSelectedNote] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [noteForm, setNoteForm] = useState({ id: null, title: '', content: '' });
  const [searchQuery, setSearchQuery] = useState('');
  const [saveStatus, setSaveStatus] = useState('');
  const [showSidebar, setShowSidebar] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const autoSaveTimeoutRef = useRef(null);

  useEffect(() => {
    const savedNotes = localStorage.getItem('notes');
    if (savedNotes) {
      setNotes(JSON.parse(savedNotes));
    }
    
    // 모바일 감지
    const checkMobile = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (mobile) {
        setShowSidebar(false);
      }
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    localStorage.setItem('notes', JSON.stringify(notes));
  }, [notes]);

  // 자동 저장 기능
  useEffect(() => {
    if (!isEditing || (!noteForm.title.trim() && !noteForm.content.trim())) return;

    if (autoSaveTimeoutRef.current) {
      clearTimeout(autoSaveTimeoutRef.current);
    }

    autoSaveTimeoutRef.current = setTimeout(() => {
      const newNote = {
        id: noteForm.id || Date.now(),
        title: noteForm.title || '제목 없음',
        content: noteForm.content,
        createdAt: noteForm.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      if (noteForm.id) {
        setNotes(notes.map(n => n.id === noteForm.id ? newNote : n));
      } else {
        // 새 메모는 저장 버튼을 눌러야 저장
        return;
      }
      setSaveStatus('자동 저장됨');
      setTimeout(() => setSaveStatus(''), 2000);
    }, 2000);

    return () => {
      if (autoSaveTimeoutRef.current) {
        clearTimeout(autoSaveTimeoutRef.current);
      }
    };
  }, [noteForm.title, noteForm.content, isEditing]);

  const handleCreateNote = () => {
    setNoteForm({ id: null, title: '', content: '' });
    setSelectedNote(null);
    setIsEditing(true);
  };

  const handleSaveNote = () => {
    if (!noteForm.title.trim() && !noteForm.content.trim()) return;

    const newNote = {
      id: noteForm.id || Date.now(),
      title: noteForm.title || '제목 없음',
      content: noteForm.content,
      createdAt: noteForm.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    if (noteForm.id) {
      setNotes(notes.map(n => n.id === noteForm.id ? newNote : n));
    } else {
      setNotes([newNote, ...notes]);
    }

    setSaveStatus('저장 완료!');
    setTimeout(() => setSaveStatus(''), 2000);
    setIsEditing(false);
    setSelectedNote(newNote);
    setNoteForm({ id: null, title: '', content: '' });
    // 모바일에서 저장 후 사이드바로 돌아가기
    if (isMobile) {
      setShowSidebar(true);
    }
  };

  const handleDeleteNote = (noteId) => {
    if (window.confirm('이 메모를 삭제하시겠습니까?')) {
      setNotes(notes.filter(n => n.id !== noteId));
      if (selectedNote?.id === noteId) {
        setSelectedNote(null);
        setIsEditing(false);
        setNoteForm({ id: null, title: '', content: '' });
      }
    }
  };

  const handleSelectNote = (note) => {
    setSelectedNote(note);
    setNoteForm(note);
    setIsEditing(false);
  };

  const handleEditNote = () => {
    setIsEditing(true);
  };

  const filteredNotes = notes.filter(note =>
    note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    note.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return '오늘';
    } else if (diffDays === 1) {
      return '어제';
    } else if (diffDays < 7) {
      return `${diffDays}일 전`;
    } else {
      return date.toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' });
    }
  };

  return (
    <div className="neumorphism-extruded rounded-2xl sm:rounded-3xl overflow-hidden flex flex-col" style={{ minHeight: '500px', maxHeight: '800px' }}>
      <div className="p-4 sm:p-6">
        <div className="flex items-center justify-between mb-3 sm:mb-4">
          <h2 className="text-lg sm:text-xl font-semibold text-[#333333]">메모</h2>
          <div className="flex items-center gap-2">
            {saveStatus && (
              <span className="text-xs text-[#666666] hidden sm:inline">{saveStatus}</span>
            )}
            <button
              onClick={handleCreateNote}
              className="neumorphism-extruded-sm rounded-full px-3 sm:px-4 py-2 text-xs sm:text-sm text-[#333333] font-medium transition-all min-h-[36px] sm:min-h-[40px]"
            >
              + 새 메모
            </button>
          </div>
        </div>
        <input
          type="text"
          placeholder="메모 검색..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full neumorphism-debossed-sm rounded-xl sm:rounded-2xl px-3 sm:px-4 py-2 text-xs sm:text-sm text-[#333333] placeholder:text-[#666666] focus:outline-none"
        />
      </div>

      <div className="flex flex-1 overflow-hidden relative">
        {/* 모바일에서 사이드바 토글 버튼 */}
        {isMobile && selectedNote && !isEditing && (
          <button
            onClick={() => setShowSidebar(true)}
            className="absolute top-2 left-2 z-10 neumorphism-extruded-sm rounded-full px-3 py-1.5 text-xs text-[#333333] font-medium min-h-[36px]"
          >
            ← 목록
          </button>
        )}

        <div className={`${showSidebar ? 'flex' : 'hidden'} md:flex flex-col md:w-1/3 overflow-hidden ${isMobile ? 'absolute inset-0 z-20 bg-[#f0f0f0]' : ''}`}>
          <div className="overflow-y-auto px-2 pb-2 flex-1">
            {filteredNotes.length === 0 ? (
              <div className="p-6 text-center text-sm text-[#666666]">
                {searchQuery ? '검색 결과가 없습니다' : '메모가 없습니다'}
              </div>
            ) : (
              <div className="space-y-2 px-2">
                {filteredNotes.map(note => (
                  <button
                    key={note.id}
                    onClick={() => {
                      handleSelectNote(note);
                      if (isMobile) {
                        setShowSidebar(false);
                      }
                    }}
                    className={`w-full text-left p-3 sm:p-4 transition-all rounded-xl sm:rounded-2xl min-h-[60px] ${
                      selectedNote?.id === note.id 
                        ? 'neumorphism-extruded-sm' 
                        : 'hover:neumorphism-extruded-sm'
                    }`}
                  >
                    <div className="font-medium text-[#333333] text-xs sm:text-sm mb-1 line-clamp-1">
                      {note.title}
                    </div>
                    <div className="text-xs text-[#666666] line-clamp-2 mb-1">
                      {note.content || '내용 없음'}
                    </div>
                    <div className="text-xs text-[#666666]">
                      {formatDate(note.updatedAt)}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className={`flex-1 overflow-y-auto p-4 sm:p-6 ${showSidebar && isMobile ? 'hidden' : ''}`}>
          {isEditing ? (
            <div className="space-y-3 sm:space-y-4">
              {saveStatus && (
                <div className="text-xs text-[#666666] sm:hidden">{saveStatus}</div>
              )}
              <input
                type="text"
                placeholder="제목을 입력하세요"
                value={noteForm.title}
                onChange={(e) => setNoteForm({ ...noteForm, title: e.target.value })}
                className="w-full neumorphism-debossed rounded-xl sm:rounded-2xl px-3 sm:px-4 py-2 sm:py-3 text-base sm:text-lg font-medium text-[#333333] placeholder:text-[#666666] focus:outline-none"
              />
              <textarea
                placeholder="메모 내용을 입력하세요..."
                value={noteForm.content}
                onChange={(e) => setNoteForm({ ...noteForm, content: e.target.value })}
                rows="12"
                className="w-full neumorphism-debossed rounded-xl sm:rounded-2xl px-3 sm:px-4 py-2 sm:py-3 text-sm sm:text-base text-[#333333] placeholder:text-[#666666] focus:outline-none resize-none"
              />
              <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                <button
                  onClick={handleSaveNote}
                  className="neumorphism-extruded-sm rounded-full px-4 sm:px-6 py-2.5 sm:py-3 text-sm sm:text-base text-[#333333] font-medium transition-all min-h-[44px]"
                >
                  저장
                </button>
                <button
                  onClick={() => {
                    setIsEditing(false);
                    if (selectedNote) {
                      setNoteForm(selectedNote);
                    } else {
                      setNoteForm({ id: null, title: '', content: '' });
                      if (isMobile) {
                        setShowSidebar(true);
                      }
                    }
                  }}
                  className="neumorphism-extruded-sm rounded-full px-4 sm:px-6 py-2.5 sm:py-3 text-sm sm:text-base text-[#333333] font-medium transition-all min-h-[44px]"
                >
                  취소
                </button>
                {noteForm.id && (
                  <button
                    onClick={() => handleDeleteNote(noteForm.id)}
                    className="neumorphism-extruded-sm rounded-full px-4 sm:px-6 py-2.5 sm:py-3 text-sm sm:text-base text-[#666666] font-medium transition-all min-h-[44px]"
                  >
                    삭제
                  </button>
                )}
              </div>
            </div>
          ) : selectedNote ? (
            <div className="space-y-3 sm:space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                <div className="flex-1">
                  <h3 className="text-xl sm:text-2xl font-semibold text-[#333333] mb-2">
                    {selectedNote.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#666666]">
                    {formatDate(selectedNote.updatedAt)}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={handleEditNote}
                    className="neumorphism-extruded-sm rounded-full px-3 sm:px-4 py-2 text-xs sm:text-sm text-[#333333] font-medium transition-all min-h-[36px] sm:min-h-[40px]"
                  >
                    수정
                  </button>
                  <button
                    onClick={() => handleDeleteNote(selectedNote.id)}
                    className="neumorphism-extruded-sm rounded-full px-3 sm:px-4 py-2 text-xs sm:text-sm text-[#666666] font-medium transition-all min-h-[36px] sm:min-h-[40px]"
                  >
                    삭제
                  </button>
                </div>
              </div>
              <div className="text-sm sm:text-base text-[#333333] whitespace-pre-wrap leading-relaxed">
                {selectedNote.content || '내용이 없습니다'}
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-full text-sm sm:text-base text-[#666666] px-4 text-center">
              메모를 선택하거나 새 메모를 만들어보세요
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Notes;
