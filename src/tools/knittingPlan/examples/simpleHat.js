// Selbst ausgedachter Beispielplan (keine echte Anleitung): eine
// einfache Mütze in Runden.
//
// Typ: in Runden, zwei Größen, Längen nur als Maß („bis 5 cm“) statt
// als Reihenzahl. Die Endbedingungen bestätigt die Strickerin per
// Häkchen, genau wie den Anschlag und das Zusammenziehen am Ende.

// Abnahmerunde: k Maschen rechts, 2 rechts zusammen, rundum
const decrease = (k) => (k === 0 ? 'rundum 2 M re zus' : `*${k} re, 2 re zus*, rundum`)

export const simpleHat = {
  version: 1,
  title: 'Einfache Mütze',
  sizes: [
    { id: 's', name: 'S (Kopfumfang 52–54 cm)' },
    { id: 'm', name: 'M (Kopfumfang 55–57 cm)' },
  ],
  values: {
    castOn: { s: 96, m: 104 },
  },
  construction: 'round',
  sections: [
    {
      title: 'Anschlag',
      blocks: [
        { note: '{castOn} M auf Rundnadel 3,5 mm anschlagen und zur Runde schließen' },
      ],
    },
    {
      title: 'Bündchen',
      blocks: [
        {
          until: 'bis das Bündchen 5 cm hoch ist',
          rows: [{ text: '*2 re, 2 li*, rundum' }],
        },
      ],
    },
    {
      title: 'Mützenkörper',
      blocks: [
        {
          note: 'Auf Nadel 4 mm wechseln',
          until: { s: 'bis 16 cm ab Anschlag', m: 'bis 18 cm ab Anschlag' },
          rows: [{ text: 'alle M re' }],
        },
      ],
    },
    {
      title: 'Abnahmen',
      blocks: [
        {
          note: 'Abnahmerunden im Wechsel mit glatten Runden',
          rows: [
            { text: decrease(6), stitchesAfter: { s: 84, m: 91 } },
            { text: 'alle M re' },
            { text: decrease(5), stitchesAfter: { s: 72, m: 78 } },
            { text: 'alle M re' },
            { text: decrease(4), stitchesAfter: { s: 60, m: 65 } },
            { text: 'alle M re' },
            { text: decrease(3), stitchesAfter: { s: 48, m: 52 } },
            { text: 'alle M re' },
            { text: decrease(2), stitchesAfter: { s: 36, m: 39 } },
            { text: 'alle M re' },
            { text: decrease(1), stitchesAfter: { s: 24, m: 26 } },
            { text: decrease(0), stitchesAfter: { s: 12, m: 13 } },
          ],
        },
      ],
    },
    {
      title: 'Fertigstellen',
      blocks: [
        { note: 'Faden abschneiden, durch die restlichen M ziehen und fest zusammenziehen' },
      ],
    },
  ],
}
