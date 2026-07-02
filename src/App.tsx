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
          {/* לוגו מוגדל, בצד ימין (RTL) — ללא פס עליון */}
          <div className="flex justify-start shrink-0">
            <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-md px-4 py-3">
              <img
                src={`${import.meta.env.BASE_URL}images/logo.jpeg`}
                alt="שכונת מצפה גוברין"
                className="h-16 sm:h-20 md:h-24 w-auto object-contain"
              />
            </div>
          </div>

          {/* מרווח עליון (מתכווץ כשהכרטיס גבוה) */}
          <div className="flex-1" />

          {/* הסימולטור עצמו — ממורכז אופקית */}
          <div className="w-full max-w-[540px] mx-auto shrink-0">
            <Simulator />
          </div>

          {/* מרווח תחתון לאיזון אנכי */}
          <div className="flex-1" />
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
