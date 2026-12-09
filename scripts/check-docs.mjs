/**
 * Do the student-facing documents still describe the app that exists?
 *
 * Every failure in the Module 2 launch was the same shape: a claim in a
 * document that nothing could check. The handout described a simulation with
 * generations, an energy readout and a "Reset (same seed)" button, none of
 * which the app had had for months; the report document then drifted from the
 * handout, and a student found that one before we did.
 *
 * This checks the mechanical half - the words: retired wording, the control
 * names the config lists and the ones the handout itself quotes in bold curly
 * quotes, and that the handout and the report document ask the same
 * questions. It cannot tell you whether a question is answerable or whether a
 * described behaviour actually happens; that needs a test per claim.
 * `closeout.mjs` prints which claims have one. Nor can it tell two things of
 * one name apart: Module 13's cut "Order" screen passes because its stream
 * reveal still has a column called Order.
 *
 *   node scripts/check-docs.mjs                 # every lab
 *   node scripts/check-docs.mjs m02-evolution   # one lab
 *
 * Labs are declared in `labs.config.mjs`. Nothing here knows about any module.
 */
import { readFileSync, existsSync, readdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { LABS, COURSE, BANNED_EVERYWHERE } from './labs.config.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')

// ----------------------------------------------------------------- reading

/** A .docx is a zip; pull its text without adding a dependency. */
export function docxText(path) {
  const xml = execFileSync('unzip', ['-p', path, 'word/document.xml'], {
    encoding: 'utf-8',
    maxBuffer: 32 * 1024 * 1024,
  })
  return xml
    .replace(/<w:p[ >]/g, '\n<w:p ')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/[ \t]+/g, ' ')
}

/**
 * Every string a scene can put in front of a student: control labels, titles
 * and JSX text in the scene's components, plus every string literal in the
 * sim files the lab names in `strings` — Module 4's scenario titles,
 * modulator names and activation-function labels live there, not in a
 * component.
 */
function appStrings(sceneDir, extraDirs = []) {
  const out = new Set()
  // Labels built at run time - `Go on to Step {s.step + 1}`, `Begin night
  // ${s.nextNight}` - kept as patterns, each expression a wildcard, so that a
  // handout's "Go on to Step 3" or "Begin night n" can still be matched.
  const templates = []
  const asTemplate = (text, exprRe) => {
    const parts = text.split(exprRe)
    // `${a} ${b}` has no words of its own and would match any name at all;
    // `{a} and {b}` matched "Count words before and after separately".
    if (parts.join('').replace(/[^\p{L}]/gu, '').length < 6) return
    templates.push(new RegExp('^' + parts.map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('.+?') + '$'))
  }
  const walk = (dir, literals) => {
    if (!existsSync(dir)) return
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, e.name)
      if (e.isDirectory()) walk(p, literals)
      else if (e.name.endsWith('.tsx') || (literals && e.name.endsWith('.ts') && !/\.(test|probe)\.ts$/.test(e.name))) {
        const t = readFileSync(p, 'utf-8')
        const res = [
          /label="([^"]+)"/g,
          /label:\s*'([^']+)'/g,
          /title="([^"]+)"/g,
          />\s*([A-Za-z][^<>{}\n]{2,44})\s*</g,
        ]
        if (literals || e.name.endsWith('.ts')) res.push(/'((?:[^'\\\n]|\\.){3,})'/g, /`((?:[^`\\$]|\\.){3,})`/g)
        for (const re of res) for (const m of t.matchAll(re)) out.add(m[1].trim())
        for (const m of t.matchAll(/>\s*([A-Za-z][^<>\n]*\{[^<>\n]*\}[^<>\n]*?)\s*</g)) asTemplate(m[1], /\{[^{}]*\}/g)
        for (const m of t.matchAll(/`([^`\n]*\$\{[^`\n]*)`/g)) asTemplate(m[1], /\$\{[^{}]*\}/g)
      }
    }
  }
  // Shared components count: a scene renders them too.
  walk(join(ROOT, 'src/components'), false)
  walk(join(ROOT, sceneDir), true)
  for (const d of extraDirs) walk(join(ROOT, d), true)
  return { strings: out, templates }
}

/**
 * Every control the handout names in bold curly quotes - **“Train both”** -
 * with the first line it appears on. This is the convention the handouts have
 * followed since Module 9; the earlier handouts bold controls and glossary
 * terms alike, so they have nothing this can read.
 */
function quotedNames(handout) {
  const found = new Map()
  handout.split('\n').forEach((line, i) => {
    for (const m of line.matchAll(/\*\*[“"]([^”"\n]+)[”"]\*\*/g)) {
      if (!found.has(m[1])) found.set(m[1], i + 1)
    }
  })
  return found
}

/** Straight and curly apostrophes count as the same letter in a name. */
const plain = (s) => s.replace(/[’‘]/g, "'")

const qNumbers = (text) => {
  const set = new Set()
  for (const m of text.matchAll(/Q(\d+[a-z]?)[.\s—-]/g)) set.add(m[1])
  return [...set].sort((a, b) => parseInt(a) - parseInt(b) || a.localeCompare(b))
}

// -------------------------------------------------------------- one lab

function checkLab(lab) {
  const problems = []
  const notes = []
  const fail = (where, msg) => problems.push({ where, msg })

  const handoutPath = join(COURSE, lab.handout)
  const reportPath = join(COURSE, lab.report)
  // A lab whose handout is written from the built scene has no documents to
  // check until it lands. Say so, and start checking the day the file exists.
  if (lab.handoutPending && !existsSync(handoutPath)) {
    notes.push(`handout not written yet (expected at ${lab.handout}); nothing to check until it lands`)
    return { problems, notes }
  }
  for (const [label, p] of [['handout', handoutPath], ['report document', reportPath]]) {
    if (!existsSync(p)) {
      fail(label, `not found at ${p} - set INTRO_TO_BCS if the course repo moved`)
      return { problems, notes }
    }
  }

  const handout = readFileSync(handoutPath, 'utf-8')
  const report = docxText(reportPath)

  // 1. wording the design has retired
  const rules = [...BANNED_EVERYWHERE, ...(lab.retired ?? [])]
  for (const [label, text] of [['handout', handout], ['report', report]]) {
    text.split('\n').forEach((line, i) => {
      const low = line.toLowerCase()
      for (const { term, why, unless = [] } of rules) {
        if (unless.some((u) => low.includes(u))) continue
        const hit = line.match(term)
        if (hit) fail(label, `line ${i + 1}: "${hit[0]}" - ${why}`)
      }
    })
  }

  // 2. controls the documents name must exist in the scene
  const { strings, templates } = appStrings(lab.scene, lab.strings ?? [])
  const flat = plain([...strings].join(' | '))
  // A name counts when a string of the app holds it whole, between
  // non-letters: "Order" inside `paintOrder` is no screen called Order.
  const exists = (name) => {
    const n = plain(name)
    const whole = new RegExp(`(^|[^\\p{L}\\p{N}])${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^\\p{L}\\p{N}]|$)`, 'u')
    return whole.test(flat) || templates.some((re) => re.test(n))
  }
  for (const c of lab.controls ?? []) {
    if (!exists(c)) {
      fail('app', `the documents name "${c}", which no longer exists in ${lab.scene}`)
    }
  }
  notes.push(
    `${(lab.controls ?? []).length} control names still exist in the app (of ${strings.size} strings found)`,
  )

  // 2b. every control the handout itself quotes must exist too. The config's
  // list is written once, by hand; the handout's quotes are the names students
  // actually look for, and a handout written from stale notes names controls
  // that a later walk cut (Module 13's "Order" screen and its switch).
  const quoted = quotedNames(handout)
  let kept = 0
  for (const [name, line] of quoted) {
    if (exists(name)) kept++
    else fail('handout', `line ${line}: names “${name}”, which no longer exists in ${lab.scene}`)
  }
  if (quoted.size) notes.push(`${kept} of the ${quoted.size} control names the handout quotes still exist in the app`)

  // 3. both documents must ask the same questions
  const h = qNumbers(handout)
  const r = qNumbers(report)
  const onlyH = h.filter((q) => !r.includes(q))
  const onlyR = r.filter((q) => !h.includes(q))
  if (onlyH.length) fail('report', `on the website but missing from the report document: ${onlyH.map((q) => 'Q' + q).join(', ')}`)
  if (onlyR.length) fail('handout', `in the report document but not on the website: ${onlyR.map((q) => 'Q' + q).join(', ')}`)
  if (!onlyH.length && !onlyR.length) notes.push(`both documents ask the same ${h.length} questions`)

  return { problems, notes }
}

// -------------------------------------------------------------------- run

function main() {
  const only = process.argv[2]
  const labs = only ? LABS.filter((l) => l.id === only) : LABS
  if (!labs.length) {
    console.error(`\n  No lab "${only}". Known: ${LABS.map((l) => l.id).join(', ')}\n`)
    return 2
  }

  let total = 0
  for (const lab of labs) {
    const { problems, notes } = checkLab(lab)
    console.log(`\n  ${lab.name}`)
    console.log('  ' + '-'.repeat(64))
    for (const n of notes) console.log(`  ok    ${n}`)
    if (!problems.length) console.log('  ok    no retired wording in either document')
    else {
      console.log('')
      for (const { where, msg } of problems) console.log(`  FAIL  [${where}] ${msg}`)
    }
    total += problems.length
  }

  if (total) {
    console.log(`\n  ${total} problem${total === 1 ? '' : 's'}. This is what students read.\n`)
    return 1
  }
  console.log('\n  All document checks passed.\n')
  return 0
}

process.exit(main())
