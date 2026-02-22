import { useState, useEffect } from 'react';
import Weather from './components/Weather';
import Quote from './components/Quote';
import QuickLinks from './components/QuickLinks';
import Diary from './components/Diary';
import Calendar from './components/Calendar';
import Notes from './components/Notes';

function App() {
  const [time, setTime] = useState(new Date());
  const [greeting, setGreeting] = useState('');

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);

    const hour = time.getHours();
    if (hour < 12) {
      setGreeting('좋은 아침이에요!');
    } else if (hour < 18) {
      setGreeting('좋은 오후에요!');
    } else {
      setGreeting('좋은 저녁이에요!');
    }

    return () => clearInterval(timer);
  }, [time]);

  const formatTime = (date) => {
    return date.toLocaleTimeString('ko-KR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    });
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'long'
    });
  };

  return (
    <div className="min-h-screen bg-[#f0f0f0] text-[#333333] safe-area-padding">
      <div className="container mx-auto px-3 sm:px-4 py-4 sm:py-6 md:py-8 max-w-7xl">
        <header className="mb-6 sm:mb-8 md:mb-10">
          <p className="text-[#666666] text-xs sm:text-sm font-medium mb-1">{greeting}</p>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-semibold tracking-tight text-[#333333] mb-2">
            개인 관리 시스템
          </h1>
          <div className="flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-3">
            <span className="text-4xl sm:text-5xl md:text-6xl font-semibold tabular-nums tracking-tight text-[#333333]">
              {formatTime(time)}
            </span>
            <span className="text-[#666666] text-sm sm:text-base md:text-lg">
              {formatDate(time)}
            </span>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 mb-4 sm:mb-6">
          <Diary />
          <Calendar />
        </div>

        <div className="mb-4 sm:mb-6">
          <Notes />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-5 mb-4 sm:mb-6">
          <div className="md:col-span-1">
            <Weather />
          </div>
          <div className="md:col-span-1">
            <Quote />
          </div>
          <div className="md:col-span-2 lg:col-span-1">
            <QuickLinks />
          </div>
        </div>

        <footer className="mt-6 sm:mt-10 text-center text-[#666666] text-xs sm:text-sm">
          오늘도 좋은 하루 되세요
        </footer>
      </div>
    </div>
  );
}

export default App;
