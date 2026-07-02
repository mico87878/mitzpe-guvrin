import { useMemo, useState } from 'react'
import { MessageCircle } from 'lucide-react'
import { CONFIG, whatsappUrl } from '../config'
import {
  maxLoanForTerm,
  monthlyRate,
  pmt,
  rateCaption,
  roundLoanDown,
  roundPayment,
  type SimInputs,
} from '../lib/calc'

// מפריד אלפים, ללא ספרות אחרי הנקודה בשום מקום.
const fmt = (n: number) => Math.round(n).toLocaleString('en-US')

type NumOrEmpty = number | ''

// כפתור וואטסאפ בולט (מופיע בהודעות הפנייה האישית).
function WhatsAppCta() {
  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="w-full bg-green-600 text-white text-sm font-semibold py-3 rounded-2xl hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
    >
      <MessageCircle size={18} />
      שלחו לי הודעה בוואטסאפ
    </a>
  )
}

// הודעת "פנייה אישית" — לשאלת הסינון, לאי-זכאות, ולסכום נמוך.
function RedirectMessage({ text }: { text: string }) {
  return (
    <div className="flex flex-col items-center text-center py-6 gap-3">
      <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-xl">
        <MessageCircle size={22} className="text-gray-600" />
      </div>
      <h3 className="text-base font-semibold text-gray-900 leading-relaxed max-w-xs">{text}</h3>
      <div className="w-full pt-1">
        <WhatsAppCta />
      </div>
    </div>
  )
}

// שדה קלט מספרי עם מפרידי אלפים בתצוגה.
function NumberField({
  label,
  value,
  onChange,
  hint,
  placeholder = '0',
}: {
  label: string
  value: NumOrEmpty
  onChange: (v: NumOrEmpty) => void
  hint?: string
  placeholder?: string
}) {
  const display = value === '' ? '' : value.toLocaleString('en-US')
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-sm font-medium text-black">{label}</span>
      <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-gray-200 bg-transparent focus-within:ring-2 focus-within:ring-gray-900 focus-within:border-transparent transition">
        <span className="text-gray-400 text-sm select-none">₪</span>
        <input
          type="text"
          inputMode="numeric"
          dir="ltr"
          className="flex-1 min-w-0 text-sm bg-transparent text-right placeholder-gray-400 focus:outline-none"
          value={display}
          placeholder={placeholder}
          onChange={(e) => {
            const digits = e.target.value.replace(/[^\d]/g, '')
            onChange(digits === '' ? '' : Math.min(Number(digits), 99_999_999))
          }}
        />
      </div>
      {hint && <span className="text-xs text-gray-400 leading-snug">{hint}</span>}
    </label>
  )
}

// זוג צ'יפים כן/לא (בחירה יחידה).
function YesNo({
  label,
  value,
  onChange,
  hint,
}: {
  label: string
  value: boolean | null
  onChange: (v: boolean) => void
  hint?: string
}) {
  const chip = (active: boolean) =>
    `text-xs font-medium px-4 py-2 rounded-lg border transition-all ${
      active
        ? 'bg-gray-100 text-black border-black'
        : 'bg-white text-gray-700 border-gray-200 hover:border-gray-400'
    }`
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm font-medium text-black">{label}</span>
      <div className="flex gap-2">
        <button type="button" className={chip(value === true)} onClick={() => onChange(true)}>
          כן
        </button>
        <button type="button" className={chip(value === false)} onClick={() => onChange(false)}>
          לא
        </button>
      </div>
      {hint && <span className="text-xs text-gray-400 leading-snug">{hint}</span>}
    </div>
  )
}

function Divider({ children }: { children: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 h-px bg-gray-200" />
      <span className="text-gray-400 font-medium text-sm">{children}</span>
      <div className="flex-1 h-px bg-gray-200" />
    </div>
  )
}

const DISCLAIMER =
  'החישוב בסימולטור משוער וכל בקשה תיבחן לגופה, ויילקחו בחשבון דירוג האשראי, גובה ההכנסות, ותק במקום העבודה ושיקולי אשראי נוספים. הריבית צמודה לריבית הפריים ועשויה להשתנות מעת לעת, וההחזר החודשי ישתנה בהתאם. אין באמור משום התחייבות למתן אשראי.'

const INELIGIBLE_MSG =
  'ע״פ הנתונים שהזנת נראה כי כדאי שתפנה אליי כדי שנחשוב יחד על פיתרון פרטני'

const CREDIT_SCREEN_MSG =
  'ע״פ הנתונים שהזנת, כדאי שתפנה אליי כדי שנבחן יחד את המקרה באופן פרטני.'

export default function Simulator() {
  // שאלת סינון האשראי — מוצגת ראשונה.
  const [creditIssues, setCreditIssues] = useState<boolean | null>(null)

  // שדות הקלט.
  const [salary, setSalary] = useState<NumOrEmpty>('')
  const [rentIncome, setRentIncome] = useState<NumOrEmpty>('')
  const [allowance, setAllowance] = useState<NumOrEmpty>('')
  const [existing, setExisting] = useState<NumOrEmpty>('')
  const [publicSector, setPublicSector] = useState<boolean | null>(null)

  // מצב התוצאות.
  const [computed, setComputed] = useState(false)
  const [termYears, setTermYears] = useState<number>(CONFIG.defaultTermYears)
  // הסכום שהמשתמש "רוצה" (ברירת מחדל: המקסימום בתקופת ההתחלה). מתעדכן ידנית.
  const [desiredLoan, setDesiredLoan] = useState<number | null>(null)

  const inputs: SimInputs = {
    salary: salary === '' ? 0 : salary,
    rentIncome: rentIncome === '' ? 0 : rentIncome,
    permanentAllowance: allowance === '' ? 0 : allowance,
    existingRepayments: existing === '' ? 0 : existing,
    publicSector: publicSector === true,
  }

  // איפוס התוצאות בכל שינוי קלט (דורש "חשבו לי" מחדש).
  const resetResults = () => {
    setComputed(false)
    setDesiredLoan(null)
  }

  const canCompute =
    creditIssues === false &&
    publicSector !== null &&
    salary !== '' &&
    (Number(salary) > 0 || Number(rentIncome) > 0 || Number(allowance) > 0)

  const handleCompute = () => {
    if (!canCompute) return
    setTermYears(CONFIG.defaultTermYears)
    setDesiredLoan(maxLoanForTerm(inputs, CONFIG.defaultTermYears))
    setComputed(true)
  }

  // חישובים נגזרים לתקופה הנבחרת.
  const result = useMemo(() => {
    const maxLoan = maxLoanForTerm(inputs, termYears)
    const r = monthlyRate(inputs.publicSector)
    const months = termYears * 12

    // הסכום בפועל = מינימום בין מה שהמשתמש רצה לבין תקרת התקופה.
    const wanted = desiredLoan ?? maxLoan
    const effective = roundLoanDown(Math.min(wanted, maxLoan))
    const clamped = wanted > maxLoan // התקופה הקצרה הורידה את הסכום
    const monthly = roundPayment(pmt(effective, r, months))

    return { maxLoan, effective, clamped, monthly }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [computed, termYears, desiredLoan, salary, rentIncome, allowance, existing, publicSector])

  const belowThresholdForTerm = computed && result.maxLoan < CONFIG.minLoanThreshold
  const sliderMin = Math.min(10_000, result.maxLoan)

  return (
    <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden p-4 sm:p-6 flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-xl sm:text-2xl font-semibold text-black tracking-tight">מימון מצפה גוברין</h2>
        <p className="text-sm text-gray-500 leading-snug">
          קבלו תשובה תוך דקה כמה הלוואה תוכלו לקבל
        </p>
      </div>

      <div className="bg-gray-50 rounded-2xl px-4 py-2.5 flex items-center justify-between gap-3">
        <span className="text-xs text-gray-500 font-medium">
          הסימולטור אנונימי ואין צורך להשאיר פרטים אישיים
        </span>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="דברו איתי בוואטסאפ"
          className="w-8 h-8 rounded-xl flex items-center justify-center bg-green-100 text-green-600 hover:opacity-80 transition-opacity shrink-0"
        >
          <MessageCircle size={16} />
        </a>
      </div>

      {/* שאלת סינון האשראי — מוצגת ראשונה */}
      <YesNo
        label="האם בשנה האחרונה חזרו לכם צ'קים, הוראות קבע או חיובים בכרטיס אשראי?"
        value={creditIssues}
        onChange={(v) => {
          setCreditIssues(v)
          resetResults()
        }}
      />

      {creditIssues === true && <RedirectMessage text={CREDIT_SCREEN_MSG} />}

      {creditIssues === false && (
        <>
          <Divider>הפרטים שלכם</Divider>

          <div className="flex flex-col sm:flex-row gap-2">
            <div className="flex-1">
              <NumberField
                label="הכנסה חודשית נטו ממשכורות"
                value={salary}
                onChange={(v) => {
                  setSalary(v)
                  resetResults()
                }}
              />
            </div>
            <div className="flex-1">
              <NumberField
                label="הכנסה חודשית משכר דירה"
                value={rentIncome}
                onChange={(v) => {
                  setRentIncome(v)
                  resetResults()
                }}
              />
            </div>
          </div>

          <NumberField
            label="הכנסה חודשית מקצבאות לצמיתות"
            value={allowance}
            onChange={(v) => {
              setAllowance(v)
              resetResults()
            }}
            hint="קצבאות קבועות בלבד (למשל נכות לצמיתות). לא כולל קצבאות זמניות."
          />

          <NumberField
            label="סך החזרים חודשיים על הלוואות ומשכנתא קיימות"
            value={existing}
            onChange={(v) => {
              setExisting(v)
              resetResults()
            }}
          />

          <YesNo
            label="האם אחד מבני הזוג עובד הוראה או עובד מדינה?"
            value={publicSector}
            onChange={(v) => {
              setPublicSector(v)
              resetResults()
            }}
          />

          <button
            type="button"
            onClick={handleCompute}
            disabled={!canCompute}
            className="w-full bg-black text-white text-sm font-semibold py-3 rounded-2xl hover:bg-gray-800 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            חשבו לי
          </button>

          {/* אזור התוצאות */}
          {computed && (
            <>
              <Divider>התוצאה</Divider>

              {belowThresholdForTerm ? (
                <div className="flex flex-col gap-3">
                  <RedirectMessage text={INELIGIBLE_MSG} />
                  {termYears < CONFIG.maxTermYears && (
                    <p className="text-xs text-gray-400 text-center">
                      אפשר להאריך את תקופת ההחזר כדי לבחון סכום גבוה יותר.
                    </p>
                  )}
                  <TermSlider termYears={termYears} onChange={setTermYears} />
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col gap-0.5">
                      <span className="text-sm text-gray-500">ההלוואה שתוכלו לקבל</span>
                      <span className="text-2xl sm:text-3xl font-semibold text-black">
                        עד {fmt(result.effective)} ₪
                      </span>
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <span className="text-sm text-gray-500">החזר חודשי משוער</span>
                      <span className="text-2xl sm:text-3xl font-semibold text-black">
                        {fmt(result.monthly)} ₪
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-gray-400">{rateCaption(inputs.publicSector)}</p>

                  {result.clamped && (
                    <p className="text-xs text-gray-600 bg-gray-50 rounded-xl px-3 py-2 leading-relaxed">
                      בתקופה שבחרתם, הסכום המקסימלי האפשרי הוא {fmt(result.maxLoan)} ₪ כדי לשמור על
                      החזר חודשי מאוזן.
                    </p>
                  )}

                  <TermSlider termYears={termYears} onChange={setTermYears} />

                  {/* עדכון ידני של סכום ההלוואה (אפשר רק להוריד מהמקסימום) */}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-black">סכום ההלוואה</span>
                      <span className="text-sm font-medium text-gray-700">
                        {fmt(result.effective)} ₪
                      </span>
                    </div>
                    <input
                      type="range"
                      min={sliderMin}
                      max={result.maxLoan}
                      step={CONFIG.loanRoundingStep}
                      value={result.effective}
                      onChange={(e) => setDesiredLoan(Number(e.target.value))}
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-gray-400">
                      <span>{fmt(sliderMin)} ₪</span>
                      <span>{fmt(result.maxLoan)} ₪</span>
                    </div>
                  </div>
                </div>
              )}

              {/* דיסקליימר קבוע מתחת לתוצאות */}
              <p className="text-xs text-gray-400 leading-relaxed">{DISCLAIMER}</p>
            </>
          )}
        </>
      )}
    </div>
  )
}

// סליידר תקופת ההחזר (10–18 שנים, קפיצות של שנה).
function TermSlider({
  termYears,
  onChange,
}: {
  termYears: number
  onChange: (n: number) => void
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-black">תקופת ההחזר</span>
        <span className="text-sm font-medium text-gray-700">{termYears} שנים</span>
      </div>
      <input
        type="range"
        min={CONFIG.minTermYears}
        max={CONFIG.maxTermYears}
        step={1}
        value={termYears}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full"
      />
      <div className="flex justify-between text-xs text-gray-400">
        <span>{CONFIG.minTermYears} שנים</span>
        <span>{CONFIG.maxTermYears} שנים</span>
      </div>
    </div>
  )
}
