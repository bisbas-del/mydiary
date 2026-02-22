import { useState, useEffect, useRef } from 'react';

function Diary() {
  const [entries, setEntries] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [isEditing, setIsEditing] = useState(false);
  const [currentEntry, setCurrentEntry] = useState({ id: null, date: '', title: '', content: '' });
  const [saveStatus, setSaveStatus] = useState('');
  const autoSaveTimeoutRef = useRef(null);

  useEffect(() => {
    const savedEntries = localStorage.getItem('diaryEntries');
    if (savedEntries) {
      setEntries(JSON.parse(savedEntries));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('diaryEntries', JSON.stringify(entries));
  }, [entries]);

  // 자동 저장 기능
  useEffect(() => {
    if (autoSaveTimeoutRef.current) {
      clearTimeout(autoSaveTimeoutRef.current);
    }

    if (currentEntry.title.trim() || currentEntry.content.trim()) {
      autoSaveTimeoutRef.current = setTimeout(() => {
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
        setSaveStatus('자동 저장됨');
        setTimeout(() => setSaveStatus(''), 2000);
      }, 2000); // 2초 후 자동 저장
    }

    return () => {
      if (autoSaveTimeoutRef.current) {
        clearTimeout(autoSaveTimeoutRef.current);
      }
    };
  }, [currentEntry.title, currentEntry.content, selectedDate]);

  const handleDateChange = (e) => {
    const date = e.target.value;
    setSelectedDate(date);
    const entry = entries.find(e => e.date === date);
    if (entry) {
      setCurrentEntry(entry);
      setIsEditing(true);
    } else {
      setCurrentEntry({ id: null, date, title: '', content: '' });
      setIsEditing(false);
    }
  };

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
    setIsEditing(false);
    setCurrentEntry({ id: null, date: '', title: '', content: '' });
  };

  const handleDelete = () => {
    if (window.confirm('이 일기를 삭제하시겠습니까?')) {
      const updatedEntries = entries.filter(e => e.date !== selectedDate);
      setEntries(updatedEntries);
      setCurrentEntry({ id: null, date: '', title: '', content: '' });
      setIsEditing(false);
    }
  };

  const selectedEntry = entries.find(e => e.date === selectedDate);

  return (
    <div className="neumorphism-extruded rounded-2xl sm:rounded-3xl p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4 sm:mb-6">
        <h2 className="text-lg sm:text-xl font-semibold text-[#333333]">다이어리</h2>
        <div className="flex items-center gap-2">
          {saveStatus && (
            <span className="text-xs text-[#666666]">{saveStatus}</span>
          )}
          <input
            type="date"
            value={selectedDate}
            onChange={handleDateChange}
            className="neumorphism-debossed-sm rounded-xl sm:rounded-2xl px-3 sm:px-4 py-2 text-xs sm:text-sm text-[#333333] focus:outline-none w-full sm:w-auto"
          />
        </div>
      </div>

      <div className="space-y-3 sm:space-y-4">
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
          rows="6"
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
        </div>
      </div>
    </div>
  );
}

export default Diary;
