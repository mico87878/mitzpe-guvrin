// כל הפרמטרים העסקיים במקום אחד. אפשר לעדכן פריים / מרווחים / תקרות בלי לגעת בלוגיקה.
export const CONFIG = {
  primeRate: 5.25, // ריבית הפריים הנוכחית (%)
  marginDefault: 1.0, // מרווח לכלל הלקוחות (%)
  marginPublicSector: 0.5, // מרווח לעובדי הוראה/מדינה (%)
  maxLoanAmount: 400000, // תקרת הלוואה אבסולוטית (₪)
  minLoanThreshold: 120000, // מתחת לזה — הודעת פנייה פרטנית (₪)
  incomeMultiplier: 18, // תקרת מכפיל הכנסה
  maxDebtToIncomeRatio: 0.3, // כלל ה-30%
  defaultTermYears: 18,
  minTermYears: 10,
  maxTermYears: 18,
  loanRoundingStep: 1000, // עיגול סכום הלוואה
  whatsappNumber: '972544297371',
  whatsappMessage: 'היי, הגעתי מהסימולטור של מצפה גוברין ויש לי שאלה',
} as const

// כתובת ה-wa.me המלאה, בנויה מהקונפיג.
export const whatsappUrl = `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(
  CONFIG.whatsappMessage,
)}`
