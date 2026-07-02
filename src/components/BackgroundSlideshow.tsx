import { useEffect, useState } from 'react'

// כל תמונות הרקע מתיקיית התמונות של הפרויקט (מגרשי מצפה גוברין).
// BASE_URL נלקח מ-vite (base יחסי) כדי שהנתיבים יעבדו גם תחת subpath של GitHub Pages.
const BASE = import.meta.env.BASE_URL
const IMAGES = [
  `${BASE}images/bg-1.jpeg`,
  `${BASE}images/bg-2.jpeg`,
  `${BASE}images/bg-3.jpeg`,
  `${BASE}images/bg-4.jpeg`,
]

const INTERVAL_MS = 6000

export default function BackgroundSlideshow() {
  const [active, setActive] = useState(0)

  useEffect(() => {
    if (IMAGES.length <= 1) return

    // טעינה מוקדמת של כל התמונות כדי למנוע הבהובים במעבר.
    IMAGES.forEach((src) => {
      const img = new Image()
      img.src = src
    })

    const id = setInterval(() => {
      setActive((prev) => (prev + 1) % IMAGES.length)
    }, INTERVAL_MS)
    return () => clearInterval(id)
  }, [])

  return (
    <div className="absolute inset-0" aria-hidden="true">
      {IMAGES.map((src, i) => (
        <img
          key={src}
          src={src}
          alt=""
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${
            i === active ? 'opacity-100' : 'opacity-0'
          }`}
        />
      ))}
      {/* שכבת כהות עדינה כדי שהכותרת הלבנה תישאר קריאה על כל תמונה */}
      <div className="absolute inset-0 bg-black/25" />
    </div>
  )
}
