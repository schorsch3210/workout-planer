// Versionen vom Planer, neueste zuerst. Steht in der App unter „Mehr“. Unabhängig von der Nummer des Cockpits.
// Bis 1.0 mit 0.9.1, 0.9.2 und so weiter. Danach neue Funktion: 1.1, kleine Korrektur: 1.0.1. Auch in package.json ändern.
export const VERSIONS = [
  {
    version: '0.9.2',
    date: '28.12.2026',
    news: ['Vorlage „Grundlage“ nach Puls etwas lockerer: 78–85 % statt 80–87 % vom Schwellenpuls, passend zu den neuen Watt-Werten'],
  },
  {
    version: '0.9.1',
    date: '28.12.2026',
    news: [
      'Vorlage „Grundlage“ nach Watt etwas lockerer: 65 % statt 70 % vom FTP',
      'Einfahren in den Vorlagen nach Watt beginnt bei 55 % und steigt auf 65 oder 70 %',
      'Ausfahren in den Vorlagen nach Watt geht von 65 auf 55 %',
      'Deine gespeicherten Trainings und die Vorlagen nach Puls bleiben gleich',
    ],
  },
  {
    version: '0.9',
    date: '27.12.2026',
    news: [
      'Eigene Trainings speichern, wiederverwenden und umbenennen',
      'Trainings im Kalender ändern, verschieben und löschen',
      'Kohlenhydrate: Empfehlung und Zeitplan passend zum Training',
      'Vorlagen nach Watt mit festen Werten statt Bereichen',
      'Zwei Designs, jeweils hell und dunkel, und als App installierbar',
      'Versionsanzeige und „Was ist neu?“',
    ],
  },
];
export const { version: VERSION, date: VERSION_DATE } = VERSIONS[0];
