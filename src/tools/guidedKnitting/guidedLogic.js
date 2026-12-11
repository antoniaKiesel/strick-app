// Reine Logik des Tools „Geführt stricken“ (ohne React/Dexie), ergänzt
// planLogic.js um das, was nur dieses Tool braucht: Zählerstand ↔
// Plan-Reihe, Hinweise vor einer Reihe, JSON-Import und die Wahl der
// Anleitungsdatei für einen Verweis.

import { validatePlan } from '../knittingPlan/planLogic.js'

// Gegenstück zu currentRowFromCounter: Welcher rowOffset sorgt dafür,
// dass beim aktuellen Zählerstand genau targetRow die aktuelle Reihe
// ist? Damit springt das Tool im Plan, ohne den Reihenzähler anzufassen.
// Der Offset darf negativ werden (Plan „vor“ dem Zähler begonnen).
export function rowOffsetForRow(counterValue, targetRow, countMode = 'done') {
  return counterValue - targetRow + (countMode === 'current' ? 0 : 1)
}

// Schritte ohne eigene Reihe (z. B. „19 M anschlagen“), die genau vor
// rowNumber stehen, abgehakt oder nicht. key dient zum Abhaken.
export function notesBeforeRow(resolved, rowNumber) {
  return resolved.blocks
    .filter((block) => block.step && block.startRow === rowNumber && block.note)
    .map((block) => ({
      key: block.key,
      sectionTitle: resolved.sections[block.sectionIndex].title,
      note: block.note,
      done: block.done,
    }))
}

// Schritt abhaken (done = true) oder den Haken zurücknehmen. Liefert
// neue Bestätigungen, das Original bleibt unverändert.
export function setStepDone(confirmed, key, done) {
  const next = { ...confirmed }
  if (done) next[key] = true
  else delete next[key]
  return next
}

// Bestätigung (Haken oder Ende eines until-Blocks) zurücknehmen.
export function unconfirm(confirmed, key) {
  const next = { ...confirmed }
  delete next[key]
  return next
}

// Alles Bestätigte zum Anzeigen/Zurücknehmen in „Bearbeiten“, in
// Planreihenfolge: { key, sectionTitle, text, rows, construction };
// rows ist bei Schritten null.
export function confirmedItems(resolved) {
  return resolved.blocks
    .filter((block) => block.done || (block.until !== null && !block.open))
    .map((block) => ({
      key: block.key,
      sectionTitle: resolved.sections[block.sectionIndex].title,
      text: block.step ? block.note : block.until,
      rows: block.step ? null : block.rowCount,
      construction: block.construction,
    }))
}

// Notiz des Blocks, zu dem die Position (aus rowAt) gehört.
export function blockNote(resolved, position) {
  const block = resolved.blocks.find(
    (b) =>
      b.sectionIndex === position.sectionIndex &&
      b.blockIndex === position.blockIndex
  )
  return block?.note ?? null
}

// „Reihe“ oder „Runde“, je nach Strickart an dieser Stelle.
export function rowNoun(position) {
  return position?.construction === 'round' ? 'Runde' : 'Reihe'
}

export function sideLabel(side) {
  if (side === 'RS') return 'Hinreihe'
  if (side === 'WS') return 'Rückreihe'
  return null
}

// JSON-Text → { plan } oder { problems: [{ path, message }] }.
export function parsePlanJson(text) {
  let plan
  try {
    plan = JSON.parse(text)
  } catch {
    return { problems: [{ path: '', message: 'Keine gültige JSON-Datei' }] }
  }
  const problems = validatePlan(plan)
  return problems.length > 0 ? { problems } : { plan }
}

// Verweise im Plan nennen eine fileId aus patternFiles. Bei
// Beispielplänen oder importierten Plänen passt die id meist nicht zu
// den Dateien dieses Projekts – dann wird die erste angehängte Anleitung
// des Projekts genommen. null = keine Anleitung vorhanden.
export function pickRefFile(ref, projectFileIds) {
  if (!ref || projectFileIds.length === 0) return null
  return projectFileIds.includes(ref.fileId) ? ref.fileId : projectFileIds[0]
}
