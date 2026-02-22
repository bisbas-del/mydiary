import { useState, useEffect } from 'react';

function Calendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [showEventForm, setShowEventForm] = useState(false);
  const [eventForm, setEventForm] = useState({ id: null, title: '', time: '', description: '' });

  useEffect(() => {
    const savedEvents = localStorage.getItem('calendarEvents');
    if (savedEvents) {
      setEvents(JSON.parse(savedEvents));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('calendarEvents', JSON.stringify(events));
  }, [events]);

  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }
    return days;
  };

  const getEventsForDate = (date) => {
    if (!date) return [];
    const dateStr = date.toISOString().split('T')[0];
    return events.filter(e => e.date === dateStr);
  };

  const handleDateClick = (date) => {
    if (!date) return;
    setSelectedDate(date);
    setEventForm({ id: null, title: '', time: '', description: '' });
    setShowEventForm(true);
  };

  const handleSaveEvent = () => {
    if (!eventForm.title.trim() || !selectedDate) return;

    const dateStr = selectedDate.toISOString().split('T')[0];
    const newEvent = {
      id: eventForm.id || Date.now(),
      date: dateStr,
      title: eventForm.title,
      time: eventForm.time,
      description: eventForm.description,
      createdAt: eventForm.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    if (eventForm.id) {
      setEvents(events.map(e => e.id === eventForm.id ? newEvent : e));
    } else {
      setEvents([...events, newEvent]);
    }

    setShowEventForm(false);
    setSelectedDate(null);
    setEventForm({ id: null, title: '', time: '', description: '' });
  };

  const handleDeleteEvent = (eventId) => {
    if (window.confirm('이 일정을 삭제하시겠습니까?')) {
      setEvents(events.filter(e => e.id !== eventId));
      setShowEventForm(false);
    }
  };

  const handleEditEvent = (event) => {
    setEventForm(event);
    setSelectedDate(new Date(event.date));
    setShowEventForm(true);
  };

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const days = getDaysInMonth(currentDate);
  const monthNames = ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'];
  const weekDays = ['일', '월', '화', '수', '목', '금', '토'];
  const today = new Date();
  const todayStr = today.toISOString().split('T')[0];

  return (
    <div className="neumorphism-extruded rounded-2xl sm:rounded-3xl p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4 sm:mb-6">
        <h2 className="text-lg sm:text-xl font-semibold text-[#333333]">일정 관리</h2>
        <div className="flex items-center gap-2">
          <button
            onClick={prevMonth}
            className="neumorphism-extruded-sm rounded-full w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center text-[#333333] transition-all min-h-[36px] sm:min-h-[40px]"
          >
            ‹
          </button>
          <span className="text-sm sm:text-base font-medium text-[#333333] min-w-[100px] sm:min-w-[120px] text-center">
            {currentDate.getFullYear()}년 {monthNames[currentDate.getMonth()]}
          </span>
          <button
            onClick={nextMonth}
            className="neumorphism-extruded-sm rounded-full w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center text-[#333333] transition-all min-h-[36px] sm:min-h-[40px]"
          >
            ›
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-0.5 sm:gap-1 mb-3 sm:mb-4">
        {weekDays.map(day => (
          <div key={day} className="text-center text-xs sm:text-sm font-medium text-[#666666] py-1 sm:py-2">
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-0.5 sm:gap-1">
        {days.map((date, index) => {
          const dateEvents = getEventsForDate(date);
          const isToday = date && date.toISOString().split('T')[0] === todayStr;
          const isSelected = selectedDate && date && date.toISOString().split('T')[0] === selectedDate.toISOString().split('T')[0];

          return (
            <button
              key={index}
              onClick={() => handleDateClick(date)}
              disabled={!date}
              className={`
                aspect-square rounded-xl sm:rounded-2xl p-0.5 sm:p-1 text-xs sm:text-sm transition-all min-h-[36px] sm:min-h-[40px]
                ${!date ? 'cursor-default' : 'cursor-pointer'}
                ${isToday ? 'neumorphism-extruded-sm text-[#333333] font-semibold' : 'text-[#333333]'}
                ${isSelected ? 'neumorphism-extruded-sm' : ''}
                ${!date ? '' : 'hover:neumorphism-extruded-sm active:neumorphism-debossed-sm'}
              `}
            >
              <div className="text-[10px] sm:text-xs mb-0.5 sm:mb-1">{date ? date.getDate() : ''}</div>
              {dateEvents.length > 0 && (
                <div className="flex flex-wrap gap-0.5 justify-center">
                  {dateEvents.slice(0, 2).map(event => (
                    <div
                      key={event.id}
                      className="w-1.5 h-1.5 rounded-full bg-[#666666]"
                      title={event.title}
                    />
                  ))}
                  {dateEvents.length > 2 && (
                    <div className="w-1.5 h-1.5 rounded-full bg-[#999999]" />
                  )}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {showEventForm && selectedDate && (
        <div className="mt-4 sm:mt-6 p-3 sm:p-4 neumorphism-debossed rounded-xl sm:rounded-2xl space-y-2 sm:space-y-3">
          <div className="text-xs sm:text-sm text-[#666666] mb-2">
            {selectedDate.toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })}
          </div>
          <input
            type="text"
            placeholder="일정 제목"
            value={eventForm.title}
            onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
            className="w-full neumorphism-debossed-sm rounded-xl sm:rounded-2xl px-3 sm:px-4 py-2 text-xs sm:text-sm text-[#333333] placeholder:text-[#666666] focus:outline-none"
          />
          <input
            type="time"
            value={eventForm.time}
            onChange={(e) => setEventForm({ ...eventForm, time: e.target.value })}
            className="w-full neumorphism-debossed-sm rounded-xl sm:rounded-2xl px-3 sm:px-4 py-2 text-xs sm:text-sm text-[#333333] focus:outline-none"
          />
          <textarea
            placeholder="설명 (선택사항)"
            value={eventForm.description}
            onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })}
            rows="2"
            className="w-full neumorphism-debossed-sm rounded-xl sm:rounded-2xl px-3 sm:px-4 py-2 text-xs sm:text-sm text-[#333333] placeholder:text-[#666666] focus:outline-none resize-none"
          />
          <div className="flex flex-col sm:flex-row gap-2">
            <button
              onClick={handleSaveEvent}
              className="flex-1 neumorphism-extruded-sm rounded-full px-3 sm:px-4 py-2 text-xs sm:text-sm text-[#333333] font-medium transition-all min-h-[44px]"
            >
              저장
            </button>
            {eventForm.id && (
              <button
                onClick={() => handleDeleteEvent(eventForm.id)}
                className="neumorphism-extruded-sm rounded-full px-3 sm:px-4 py-2 text-xs sm:text-sm text-[#333333] font-medium transition-all min-h-[44px]"
              >
                삭제
              </button>
            )}
            <button
              onClick={() => {
                setShowEventForm(false);
                setSelectedDate(null);
                setEventForm({ id: null, title: '', time: '', description: '' });
              }}
              className="neumorphism-extruded-sm rounded-full px-3 sm:px-4 py-2 text-xs sm:text-sm text-[#333333] font-medium transition-all min-h-[44px]"
            >
              취소
            </button>
          </div>
        </div>
      )}

      {!showEventForm && (
        <div className="mt-4 sm:mt-6 space-y-2">
          <div className="text-xs sm:text-sm font-medium text-[#333333] mb-2 sm:mb-3">오늘의 일정</div>
          {getEventsForDate(today).length === 0 ? (
            <div className="text-xs sm:text-sm text-[#666666] py-3 sm:py-4 text-center">오늘 일정이 없습니다</div>
          ) : (
            getEventsForDate(today).map(event => (
              <div
                key={event.id}
                className="p-2 sm:p-3 neumorphism-debossed-sm rounded-xl sm:rounded-2xl flex items-start justify-between group"
              >
                <div className="flex-1 min-w-0">
                  <div className="text-xs sm:text-sm font-medium text-[#333333] truncate">{event.title}</div>
                  {event.time && (
                    <div className="text-[10px] sm:text-xs text-[#666666] mt-1">{event.time}</div>
                  )}
                  {event.description && (
                    <div className="text-[10px] sm:text-xs text-[#666666] mt-1 line-clamp-2">{event.description}</div>
                  )}
                </div>
                <button
                  onClick={() => handleEditEvent(event)}
                  className="opacity-0 group-hover:opacity-100 sm:opacity-100 neumorphism-extruded-sm rounded-full px-2 sm:px-3 py-1 text-[10px] sm:text-xs text-[#333333] transition-all ml-2 flex-shrink-0 min-h-[28px] sm:min-h-[32px]"
                >
                  수정
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default Calendar;
