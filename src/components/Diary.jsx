import { useState, useEffect, useRef } from 'react';

function Diary() {
  const [entries, setEntries] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [isEditing, setIsEditing] = useState(false);
  const [currentEntry, setCurrentEntry] = useState({ id: null, date: '', title: '', content: '' });
  const [saveStatus, setSaveStatus] = useState('');
  const [showSidebar, setShowSidebar] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const autoSaveTimeoutRef = useRef(null);

  useEffect(() => {
    const savedEntries = localStorage.getItem('diaryEntries');
    if (savedEntries) {
      const parsedEntries = JSON.parse(savedEntries);
      setEntries(parsedEntries);
      // 저장된 다이어리가 있으면 가장 최근 것을 선택
      if (parsedEntries.length > 0) {
        const sortedEntries = [...parsedEntries].sort((a, b) => new Date(b.date) - new Date(a.date));
        const latestEntry = sortedEntries[0];
        setSelectedDate(latestEntry.date);
        setCurrentEntry(latestEntry);
        setIsEditing(true);
      }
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
    localStorage.setItem('diaryEntries', JSON.stringify(entries));
  }, [entries]);

  // 자동 저장 기능
  useEffect(() => {
    if (autoSaveTimeoutRef.current) {
      clearTimeout(autoSaveTimeoutRef.current);
    }

    if (isEditing && (currentEntry.title.trim() || currentEntry.content.trim())) {
      autoSaveTimeoutRef.current = setTimeout(() => {
        setEntries(prevEntries => {
          const newEntry = {
            id: currentEntry.id || Date.now(),
            date: selectedDate,
            title: currentEntry.title,
            content: currentEntry.content,
            createdAt: currentEntry.createdAt || new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };

          const updatedEntries = prevEntries.filter(e => e.date !== selectedDate);
          updatedEntries.push(newEntry);
          return updatedEntries;
        });
        setSaveStatus('자동 저장됨');
        setTimeout(() => setSaveStatus(''), 2000);
      }, 2000); // 2초 후 자동 저장
    }

    return () => {
      if (autoSaveTimeoutRef.current) {
        clearTimeout(autoSaveTimeoutRef.current);
      }
    };
  }, [currentEntry.title, currentEntry.content, selectedDate, isEditing]);

  const handleDateChange = (e) => {
    const date = e.target.value;
    setSelectedDate(date);
    const entry = entries.find(e => e.date === date);
    if (entry) {
      setCurrentEntry(entry);
      setIsEditing(true);
    } else {
      setCurrentEntry({ id: null, date, title: '', content: '' });
      setIsEditing(true);
    }
    if (isMobile) {
      setShowSidebar(false);
    }
  };

  const handleEntryClick = (entry) => {
    setSelectedDate(entry.date);
    setCurrentEntry(entry);
    setIsEditing(true);
    if (isMobile) {
      setShowSidebar(false);
    }
  };

  const handleNewEntry = () => {
    const today = new Date().toISOString().split('T')[0];
    setSelectedDate(today);
    setCurrentEntry({ id: null, date: today, title: '', content: '' });
    setIsEditing(true);
    if (isMobile) {
      setShowSidebar(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    const dateStr = date.toISOString().split('T')[0];
    const todayStr = today.toISOString().split('T')[0];
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    if (dateStr === todayStr) {
      return '오늘';
    } else if (dateStr === yesterdayStr) {
      return '어제';
    } else {
      return date.toLocaleDateString('ko-KR', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        weekday: 'short'
      });
    }
  };

  // 날짜순으로 정렬된 엔트리 목록
  const sortedEntries = [...entries].sort((a, b) => new Date(b.date) - new Date(a.date));

  const handleSave = () => {
    if (!currentEntry.title.trim() && !currentEntry.content.trim()) return;

    const newEntry = {
      id: currentEntry.id || Date.now(),
      date: selectedDate,
      title: currentEntry.title,
      content: currentEntry.content,
      createdAt: currentEntry.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const updatedEntries = entries.filter(e => e.date !== selectedDate);
    updatedEntries.push(newEntry);
    setEntries(updatedEntries);
    setSaveStatus('저장 완료!');
    setTimeout(() => setSaveStatus(''), 2000);
    setIsEditing(true);
    setCurrentEntry(newEntry);
  };

  const handleDelete = () => {
    if (window.confirm('이 일기를 삭제하시겠습니까?')) {
      const updatedEntries = entries.filter(e => e.date !== selectedDate);
      setEntries(updatedEntries);
      setCurrentEntry({ id: null, date: '', title: '', content: '' });
      setIsEditing(false);
      if (isMobile) {
        setShowSidebar(true);
      }
    }
  };

  const selectedEntry = entries.find(e => e.date === selectedDate);

  return (
    <div className="neumorphism-extruded rounded-2xl sm:rounded-3xl overflow-hidden flex flex-col" style={{ minHeight: '500px', maxHeight: '800px' }}>
      <div className="p-4 sm:p-6">
        <div className="flex items-center justify-between mb-3 sm:mb-4">
          <h2 className="text-lg sm:text-xl font-semibold text-[#333333]">다이어리</h2>
          <div className="flex items-center gap-2">
            {saveStatus && (
              <span className="text-xs text-[#666666] hidden sm:inline">{saveStatus}</span>
            )}
            <button
              onClick={handleNewEntry}
              className="neumorphism-extruded-sm rounded-full px-3 sm:px-4 py-2 text-xs sm:text-sm text-[#333333] font-medium transition-all min-h-[36px] sm:min-h-[40px]"
            >
              + 새 일기
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden relative">
        {/* 모바일에서 사이드바 토글 버튼 */}
        {isMobile && selectedEntry && isEditing && (
          <button
            onClick={() => setShowSidebar(true)}
            className="absolute top-2 left-2 z-10 neumorphism-extruded-sm rounded-full px-3 py-1.5 text-xs text-[#333333] font-medium min-h-[36px]"
          >
            ← 목록
          </button>
        )}

        {/* 사이드바 - 다이어리 목록 */}
        <div className={`${showSidebar ? 'flex' : 'hidden'} md:flex flex-col md:w-1/3 overflow-hidden ${isMobile ? 'absolute inset-0 z-20 bg-[#f0f0f0]' : ''}`}>
          <div className="overflow-y-auto px-2 pb-2 flex-1">
            {sortedEntries.length === 0 ? (
              <div className="p-6 text-center text-sm text-[#666666]">
                작성된 다이어리가 없습니다
              </div>
            ) : (
              <div className="space-y-2 px-2">
                {sortedEntries.map(entry => (
                  <button
                    key={entry.id}
                    onClick={() => handleEntryClick(entry)}
                    className={`w-full text-left p-3 sm:p-4 transition-all rounded-xl sm:rounded-2xl min-h-[60px] ${
                      selectedEntry?.id === entry.id 
                        ? 'neumorphism-extruded-sm' 
                        : 'hover:neumorphism-extruded-sm'
                    }`}
                  >
                    <div className="font-medium text-[#333333] text-xs sm:text-sm mb-1">
                      {formatDate(entry.date)}
                    </div>
                    <div className="font-semibold text-[#333333] text-sm sm:text-base mb-1 line-clamp-1">
                      {entry.title || '제목 없음'}
                    </div>
                    <div className="text-xs text-[#666666] line-clamp-2">
                      {entry.content || '내용 없음'}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* 메인 영역 - 다이어리 작성/수정 */}
        <div className={`flex-1 overflow-y-auto p-4 sm:p-6 ${showSidebar && isMobile ? 'hidden' : ''}`}>
          {isEditing ? (
            <div className="space-y-3 sm:space-y-4">
              {saveStatus && (
                <div className="text-xs text-[#666666] sm:hidden">{saveStatus}</div>
              )}
              <div className="flex items-center gap-2 mb-2">
                <input
                  type="date"
                  value={selectedDate}
                  onChange={handleDateChange}
                  className="neumorphism-debossed-sm rounded-xl sm:rounded-2xl px-3 sm:px-4 py-2 text-xs sm:text-sm text-[#333333] focus:outline-none"
                />
                <span className="text-xs sm:text-sm text-[#666666]">
                  {formatDate(selectedDate)}
                </span>
              </div>
              <input
                type="text"
                placeholder="제목을 입력하세요"
                value={currentEntry.title}
                onChange={(e) => setCurrentEntry({ ...currentEntry, title: e.target.value })}
                className="w-full neumorphism-debossed rounded-xl sm:rounded-2xl px-3 sm:px-4 py-2 sm:py-3 text-sm sm:text-base text-[#333333] placeholder:text-[#666666] focus:outline-none"
              />
              <textarea
                placeholder="오늘 하루를 기록해보세요..."
                value={currentEntry.content}
                onChange={(e) => setCurrentEntry({ ...currentEntry, content: e.target.value })}
                rows="12"
                className="w-full neumorphism-debossed rounded-xl sm:rounded-2xl px-3 sm:px-4 py-2 sm:py-3 text-sm sm:text-base text-[#333333] placeholder:text-[#666666] focus:outline-none resize-none"
              />
              <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                <button
                  onClick={handleSave}
                  className="flex-1 neumorphism-extruded-sm rounded-full px-4 sm:px-6 py-2.5 sm:py-3 text-sm sm:text-base text-[#333333] font-medium transition-all min-h-[44px]"
                >
                  저장
                </button>
                {selectedEntry && (
                  <button
                    onClick={handleDelete}
                    className="neumorphism-extruded-sm rounded-full px-4 sm:px-6 py-2.5 sm:py-3 text-sm sm:text-base text-[#333333] font-medium transition-all min-h-[44px]"
                  >
                    삭제
                  </button>
                )}
                <button
                  onClick={() => {
                    setIsEditing(false);
                    if (isMobile) {
                      setShowSidebar(true);
                    }
                  }}
                  className="neumorphism-extruded-sm rounded-full px-4 sm:px-6 py-2.5 sm:py-3 text-sm sm:text-base text-[#333333] font-medium transition-all min-h-[44px]"
                >
                  취소
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-full text-sm sm:text-base text-[#666666] px-4 text-center">
              다이어리를 선택하거나 새 일기를 작성해보세요
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Diary;
