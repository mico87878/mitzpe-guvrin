import { MessageCircle } from 'lucide-react'
import BackgroundSlideshow from './components/BackgroundSlideshow'
import Simulator from './components/Simulator'
import { whatsappUrl } from './config'

export default function App() {
  return (
    <div className="min-h-screen bg-white p-3 sm:p-4 md:p-6">
      <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden min-h-[calc(100vh-24px)] sm:min-h-[calc(100vh-32px)] md:min-h-[calc(100vh-48px)]">
        {/* רקע — סלייד-שואו מתחלף של מגרשי מצפה גוברין */}
        <BackgroundSlideshow />

        {/* שכבת תוכן */}
        <div className="relative z-10 flex flex-col min-h-[calc(100vh-24px)] sm:min-h-[calc(100vh-32px)] md:min-h-[calc(100vh-48px)] p-4 sm:p-6 md:p-8 gap-6">
          {/* Navbar */}
          <nav className="bg-white/60 backdrop-blur-md rounded-2xl shadow-sm ps-3 sm:ps-4 pe-2 py-2 w-full sm:w-auto flex items-center gap-3 sm:gap-6">
            <img
              src={`${import.meta.env.BASE_URL}images/logo.jpeg`}
              alt="שכונת מצפה גוברין"
              className="h-8 sm:h-9 w-auto object-contain"
            />
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="ms-auto bg-black text-white text-sm font-medium px-4 sm:px-5 py-2 rounded-xl hover:bg-gray-800 transition-colors"
            >
              דברו איתי בוואטסאפ
            </a>
          </nav>

          {/* Spacer */}
          <div className="flex-1 min-h-[2rem]" />

          {/* שורה תחתונה — כותרת + כרטיס הסימולטור */}
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
            <p className="text-white text-3xl sm:text-4xl xl:text-5xl font-medium leading-tight drop-shadow-lg lg:max-w-lg xl:max-w-2xl shrink-0">
              פתרון מימון
              <br />
              מצפה{' '}
              <span style={{ fontFamily: "'Frank Ruhl Libre', serif", fontWeight: 400 }}>גוברין</span>
            </p>

            <div className="w-full lg:w-[min(520px,48%)] shrink-0">
              <Simulator />
            </div>
          </div>
        </div>
      </div>

      {/* כפתור וואטסאפ צף — זמין בכל שלב */}
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="דברו איתי בוואטסאפ"
        className="fixed bottom-5 left-5 z-50 w-14 h-14 rounded-full bg-green-600 text-white shadow-lg flex items-center justify-center hover:bg-green-700 transition-colors"
      >
        <MessageCircle size={26} />
      </a>
    </div>
  )
}
