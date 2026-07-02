# סימולטור מימון · מצפה גוברין

אפליקציית עמוד יחיד (One-Pager) לסימולציה אנונימית של פתרון מימון עבור קבוצת רוכשי "מצפה גוברין".
אין איסוף פרטים, אין שרת — כל החישוב מתבצע בצד הלקוח.

## הרצה מקומית

```bash
npm install
npm run dev
```

## בנייה

```bash
npm run build      # פלט לתיקיית dist/
npm run preview    # תצוגה מקומית של הבנייה
```

## פריסה ל-GitHub Pages

הפרויקט מוגדר עם `base: './'` (נתיבים יחסיים) כך שהוא עובד תחת כל subpath.
קובץ `.github/workflows/deploy.yml` בונה ופורס אוטומטית בכל דחיפה ל-`main`.

הגדרה חד-פעמית ב-GitHub:
`Settings → Pages → Build and deployment → Source: **GitHub Actions**`

## מבנה

- `src/config.ts` — כל הפרמטרים העסקיים (ריבית, מרווחים, תקרות, וואטסאפ).
- `src/lib/calc.ts` — לוגיקת החישוב (שפיצר, תקרות, כלל ה-30%).
- `src/App.tsx` — פריסת העמוד.
- `src/components/` — סלייד-שואו רקע + כרטיס הסימולטור.
- `public/images/` — תמונות הרקע והלוגו.

## טכנולוגיות

React 18 · TypeScript · Vite · Tailwind CSS · lucide-react
