import { useState, useEffect } from 'react';

const Quote = () => {
  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(true);

  const quotes = [
    {
      text: "성공은 준비된 자에게 찾아온다.",
      author: "루이 파스퇴르"
    },
    {
      text: "미래는 현재 우리가 무엇을 하는가에 달려있다.",
      author: "마하트마 간디"
    },
    {
      text: "행동하지 않으면 아무 일도 일어나지 않는다.",
      author: "마야 앤젤루"
    },
    {
      text: "실패는 성공의 어머니다.",
      author: "토마스 에디슨"
    },
    {
      text: "오늘 할 수 있는 일을 내일로 미루지 마라.",
      author: "벤자민 프랭클린"
    },
    {
      text: "꿈을 계속 간직하고 있으면 반드시 실현할 때가 온다.",
      author: "괴테"
    },
    {
      text: "자신감은 성공의 첫 번째 비밀이다.",
      author: "랄프 왈도 에머슨"
    },
    {
      text: "노력하지 않으면 얻는 것도 없다.",
      author: "소크라테스"
    },
    {
      text: "변화는 불가피하다. 성장은 선택적이다.",
      author: "존 맥스웰"
    },
    {
      text: "작은 시작이 위대한 성취의 기반이 된다.",
      author: "로버트 콜리어"
    }
  ];

  useEffect(() => {
    // 랜덤 명언 선택
    const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
    setQuote(randomQuote);
    setLoading(false);
  }, []);

  const handleNewQuote = () => {
    const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
    setQuote(randomQuote);
  };

  if (loading) {
    return (
      <div className="neumorphism-extruded rounded-3xl p-5 sm:p-6">
        <div className="animate-pulse">
          <div className="h-4 bg-[#e0e0e0] rounded w-24 mb-4" />
          <div className="h-5 bg-[#e0e0e0] rounded w-full mb-2" />
          <div className="h-5 bg-[#e0e0e0] rounded w-4/5" />
        </div>
      </div>
    );
  }

  return (
    <div className="neumorphism-extruded rounded-3xl p-5 sm:p-6 relative overflow-hidden">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-[17px] font-semibold text-[#333333]">오늘의 명언</h2>
        <button onClick={handleNewQuote} className="neumorphism-extruded-sm rounded-full px-4 py-2 text-[#333333] text-sm font-medium transition-all">
          새 명언
        </button>
      </div>
      <p className="text-[17px] font-medium leading-relaxed text-[#333333] mb-2">
        "{quote.text}"
      </p>
      <p className="text-[15px] text-[#666666] text-right">— {quote.author}</p>
      <div className="absolute -top-4 -right-4 text-7xl opacity-[0.05] text-[#999999]">💭</div>
    </div>
  );
};

export default Quote;
