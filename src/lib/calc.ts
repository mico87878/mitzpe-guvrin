import { CONFIG } from '../config'

// לוגיקת החישוב — פנימית בלבד, לא מוצגת למשתמש. ראה סעיף 5 באפיון הפונקציונלי.

export interface SimInputs {
  salary: number // הכנסה חודשית נטו ממשכורות
  rentIncome: number // הכנסה חודשית משכר דירה
  permanentAllowance: number // קצבאות לצמיתות בלבד
  existingRepayments: number // סך החזרים חודשיים על הלוואות/משכנתא קיימות
  publicSector: boolean // האם אחד מבני הזוג עובד הוראה/מדינה
}

// ריבית שנתית = פריים + מרווח.
export function annualRate(publicSector: boolean): number {
  const margin = publicSector ? CONFIG.marginPublicSector : CONFIG.marginDefault
  return CONFIG.primeRate + margin
}

// ריבית חודשית.
export function monthlyRate(publicSector: boolean): number {
  return annualRate(publicSector) / 12 / 100
}

// הכנסה כוללת (הכל במשקל 100%).
export function totalIncome(i: SimInputs): number {
  return i.salary + i.rentIncome + i.permanentAllowance
}

// החזר חודשי לקרן P ל-n חודשים (שפיצר).
export function pmt(principal: number, r: number, months: number): number {
  if (principal <= 0) return 0
  if (r === 0) return principal / months
  return (principal * r) / (1 - Math.pow(1 + r, -months))
}

// הקרן המקסימלית שנגזרת מהחזר חודשי נתון (היפוך נוסחת שפיצר).
export function principalFromPmt(payment: number, r: number, months: number): number {
  if (payment <= 0) return 0
  if (r === 0) return payment * months
  return (payment * (1 - Math.pow(1 + r, -months))) / r
}

// עיגול סכום הלוואה כלפי מטה לאלף הקרוב (כדי לא לחרוג מהתקרות).
export function roundLoanDown(amount: number): number {
  if (amount <= 0) return 0
  return Math.floor(amount / CONFIG.loanRoundingStep) * CONFIG.loanRoundingStep
}

// ההחזר החודשי המקסימלי הזמין לפי כלל ה-30%.
export function maxPmtAvailable(i: SimInputs): number {
  return CONFIG.maxDebtToIncomeRatio * totalIncome(i) - i.existingRepayments
}

// ההלוואה המקסימלית לתקופה נתונה (בשנים) — המינימום מבין שלוש התקרות, מעוגל מטה לאלף.
export function maxLoanForTerm(i: SimInputs, years: number): number {
  const income = totalIncome(i)
  const maxPmt = maxPmtAvailable(i)

  // אם אין החזר פנוי — אין זכאות.
  if (maxPmt <= 0) return 0

  const r = monthlyRate(i.publicSector)
  const months = years * 12

  const cap1 = CONFIG.incomeMultiplier * income
  const cap2 = principalFromPmt(maxPmt, r, months)
  const cap3 = CONFIG.maxLoanAmount

  const raw = Math.min(cap1, cap2, cap3)
  return roundLoanDown(Math.max(0, raw))
}

// האם משק הבית זכאי בתקופת ברירת המחדל (לפי סף 120K).
export function isEligible(i: SimInputs): boolean {
  return maxLoanForTerm(i, CONFIG.defaultTermYears) >= CONFIG.minLoanThreshold
}

// טקסט תיאור הריבית לתצוגה (בלי לחשוף את ערך הפריים או הנוסחאות).
export function rateCaption(publicSector: boolean): string {
  const margin = publicSector ? CONFIG.marginPublicSector : CONFIG.marginDefault
  const marginText = Number.isInteger(margin) ? `${margin}%` : `${margin}%`
  return `מחושב לפי ריבית פריים + ${marginText}`
}

// עיגול החזר חודשי לשקל שלם.
export function roundPayment(amount: number): number {
  return Math.round(amount)
}
