// Ausführen: npm test (node:test, siehe planLogic.test.js)
import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  currentRowFromCounter,
  resolvePlan,
  rowAt,
  sectionStartRow,
} from '../knittingPlan/planLogic.js'
import { vitaScarf } from '../knittingPlan/examples/vitaScarf.js'
import { sophieScarf } from '../knittingPlan/examples/sophieScarf.js'
import {
  blockNote,
  notesBeforeRow,
  parsePlanJson,
  pickRefFile,
  confirmedItems,
  rowNoun,
  rowOffsetForRow,
  setStepDone,
  sideLabel,
  unconfirm,
} from './guidedLogic.js'

describe('rowOffsetForRow', () => {
  it('ist die Umkehrung von currentRowFromCounter', () => {
    for (const counter of [0, 5, 37]) {
      for (const target of [1, 4, 120]) {
        const offset = rowOffsetForRow(counter, target)
        assert.equal(currentRowFromCounter(counter, offset), target)
      }
    }
  })

  it('ist auch bei der Zählweise „aktuelle Reihe“ die Umkehrung', () => {
    for (const counter of [3, 5, 37]) {
      for (const target of [1, 4, 120]) {
        const offset = rowOffsetForRow(counter, target, 'current')
        assert.equal(currentRowFromCounter(counter, offset, 'current'), target)
      }
    }
  })

  it('springt an einen Abschnittsanfang, ohne den Zähler zu ändern', () => {
    const resolved = resolvePlan(vitaScarf, 'C')
    const start = sectionStartRow(resolved, 2) // Abketten
    const offset = rowOffsetForRow(12, start)
    const position = rowAt(resolved, currentRowFromCounter(12, offset))
    assert.equal(position.sectionTitle, 'Abketten')
  })
})

describe('notesBeforeRow', () => {
  it('zeigt den Anschlag vor der ersten Reihe, mit Größenwert', () => {
    const resolved = resolvePlan(vitaScarf, 'A')
    assert.deepEqual(notesBeforeRow(resolved, 1), [
      {
        key: '0.0',
        sectionTitle: 'Anschlag',
        note: '19 M auf Nadel 5,5 mm anschlagen',
        done: false,
      },
    ])
    assert.deepEqual(notesBeforeRow(resolved, 2), [])
  })

  it('zeigt den Schritt als erledigt, wenn er abgehakt ist', () => {
    const confirmed = setStepDone({}, '0.0', true)
    const resolved = resolvePlan(vitaScarf, 'A', confirmed)
    assert.equal(notesBeforeRow(resolved, 1)[0].done, true)
  })
})

describe('Bestätigungen', () => {
  it('hakt Schritte ab und nimmt den Haken zurück, ohne das Original zu ändern', () => {
    const original = { '2.0': 14 }
    const checked = setStepDone(original, '0.0', true)
    assert.deepEqual(checked, { '2.0': 14, '0.0': true })
    assert.deepEqual(setStepDone(checked, '0.0', false), { '2.0': 14 })
    assert.deepEqual(original, { '2.0': 14 })
    assert.deepEqual(unconfirm(checked, '2.0'), { '0.0': true })
  })

  it('listet Bestätigtes in Planreihenfolge', () => {
    const plan = {
      version: 1,
      title: 'Test',
      sizes: [{ id: 'one', name: 'Eine' }],
      construction: 'round',
      sections: [
        { title: 'Anschlag', blocks: [{ note: '80 M anschlagen' }] },
        { title: 'Bündchen', blocks: [{ until: 'bis 5 cm', rows: [{ text: '2 re, 2 li' }] }] },
      ],
    }
    const resolved = resolvePlan(plan, 'one', { '0.0': true, '1.0': 12 })
    assert.deepEqual(confirmedItems(resolved), [
      { key: '0.0', sectionTitle: 'Anschlag', text: '80 M anschlagen', rows: null, construction: 'round' },
      { key: '1.0', sectionTitle: 'Bündchen', text: 'bis 5 cm', rows: 12, construction: 'round' },
    ])
  })
})

describe('blockNote', () => {
  it('liefert die Notiz des Rapport-Blocks', () => {
    const resolved = resolvePlan(vitaScarf, 'C')
    const position = rowAt(resolved, 1 + 18 + 1) // erste Rapportreihe
    assert.equal(position.chartRow, 19)
    assert.match(blockNote(resolved, position), /Rapport/)
  })
})

describe('rowNoun', () => {
  it('sagt Runde bei Runden, sonst Reihe', () => {
    assert.equal(rowNoun({ construction: 'round' }), 'Runde')
    assert.equal(rowNoun({ construction: 'flat' }), 'Reihe')
    assert.equal(rowNoun(null), 'Reihe')
  })
})

describe('sideLabel', () => {
  it('übersetzt RS/WS, Runden haben keine Seite', () => {
    assert.equal(sideLabel('RS'), 'Hinreihe')
    assert.equal(sideLabel('WS'), 'Rückreihe')
    assert.equal(sideLabel(null), null)
  })
})

describe('parsePlanJson', () => {
  it('akzeptiert einen gültigen Plan', () => {
    const { plan, problems } = parsePlanJson(JSON.stringify(sophieScarf))
    assert.equal(problems, undefined)
    assert.equal(plan.title, 'Sophie Scarf')
  })

  it('meldet kaputtes JSON', () => {
    const { problems } = parsePlanJson('{ nein')
    assert.equal(problems.length, 1)
  })

  it('meldet Modellfehler mit Pfad', () => {
    const { problems } = parsePlanJson(JSON.stringify({ version: 1 }))
    assert.ok(problems.some((p) => p.path === 'title'))
  })
})

describe('pickRefFile', () => {
  const ref = { fileId: 2, page: 4 }
  it('nimmt die genannte Datei, wenn sie zum Projekt gehört', () => {
    assert.equal(pickRefFile(ref, [5, 2]), 2)
  })
  it('fällt sonst auf die erste Anleitung des Projekts zurück', () => {
    assert.equal(pickRefFile(ref, [7, 8]), 7)
  })
  it('ohne Verweis oder ohne Dateien: null', () => {
    assert.equal(pickRefFile(null, [7]), null)
    assert.equal(pickRefFile(ref, []), null)
  })
})
