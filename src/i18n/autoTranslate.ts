import { LO_SITE, LO_PATTERNS } from './lo-site'
import { useLayoutEffect } from 'react'
import { useLang } from '../lib/i18n'

/**
 * Whole-site Lao translation.
 *
 * Components render English; when the language is Lao this swaps every English text node and
 * the placeholder / title / alt / aria-label attributes for the Lao text in LO_SITE, and keeps
 * doing so as React updates the page (MutationObserver). Switching back to English restores the
 * original text. Text that already has Lao, user-typed values and anything inside an element
 * with translate="no" are left alone.
 */

const ATTRS = ['placeholder', 'title', 'alt', 'aria-label'] as const
const lower = new Map(Object.entries(LO_SITE).map(([k, v]) => [k.toLowerCase(), v]))
const LAO = /[຀-໿]/
const LATIN = /[A-Za-z]{2}/

const norm = (s: string) => s.replace(/\s+/g, ' ').trim()

/** Lao for an English string, or null when it should stay as it is. */
export function translateLo(en: string): string | null {
  const s = norm(en)
  if (!s || !LATIN.test(s) || LAO.test(s)) return null
  const hit = LO_SITE[s] ?? lower.get(s.toLowerCase())
  if (hit !== undefined) return hit
  for (const [re, fn] of LO_PATTERNS) {
    const m = s.match(re)
    if (m) {
      const out = fn(m, translateLo)
      if (out != null) return out
    }
  }
  if (import.meta.env.DEV && !missing.has(s)) {
    missing.add(s)
    console.debug('[lo] missing:', s)
  }
  return null
}
const missing = new Set<string>()

// original English per text node / attribute, and what we last wrote (to skip our own mutations)
const origText = new WeakMap<Text, string>()
const wroteText = new WeakMap<Text, string>()
const origAttr = new WeakMap<Element, Record<string, string>>()

function skip(el: Element | null): boolean {
  for (let e = el; e; e = e.parentElement) {
    const t = e.tagName
    if (t === 'SCRIPT' || t === 'STYLE' || t === 'NOSCRIPT' || t === 'TEXTAREA' || t === 'CODE') return true
    if (e.getAttribute('translate') === 'no' || (e as HTMLElement).isContentEditable) return true
  }
  return false
}

function doText(n: Text) {
  const v = n.nodeValue ?? ''
  if (wroteText.get(n) === v) return // our own write
  const lo = translateLo(v)
  if (lo == null) return
  if (skip(n.parentElement)) return
  origText.set(n, v)
  const lead = v.match(/^\s*/)![0]
  const trail = v.match(/\s*$/)![0]
  const out = lo === '' ? '' : lead + lo + trail
  wroteText.set(n, out)
  n.nodeValue = out
}

function doAttrs(el: Element) {
  for (const a of ATTRS) {
    const v = el.getAttribute(a)
    if (!v) continue
    const saved = origAttr.get(el) ?? {}
    if (saved['~' + a] === v) continue // our own write
    const lo = translateLo(v)
    if (lo == null) continue
    saved[a] = v
    saved['~' + a] = lo
    origAttr.set(el, saved)
    el.setAttribute(a, lo)
  }
}

function walk(root: Node) {
  if (root.nodeType === Node.TEXT_NODE) return doText(root as Text)
  if (root.nodeType !== Node.ELEMENT_NODE) return
  const el = root as Element
  if (skip(el)) return
  doAttrs(el)
  el.querySelectorAll('[placeholder],[title],[alt],[aria-label]').forEach(doAttrs)
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
  for (let n = w.nextNode(); n; n = w.nextNode()) doText(n as Text)
}

function restore() {
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  for (let n = w.nextNode() as Text | null; n; n = w.nextNode() as Text | null) {
    const o = origText.get(n)
    if (o !== undefined && wroteText.get(n) === n.nodeValue) {
      wroteText.delete(n)
      n.nodeValue = o
    }
  }
  document.querySelectorAll('[placeholder],[title],[alt],[aria-label]').forEach((el) => {
    const saved = origAttr.get(el)
    if (!saved) return
    for (const a of ATTRS) if (saved[a] && el.getAttribute(a) === saved['~' + a]) el.setAttribute(a, saved[a])
    origAttr.delete(el)
  })
  if (origTitle) document.title = origTitle
}

let observer: MutationObserver | null = null
let titleObserver: MutationObserver | null = null
let origTitle = ''
let pending = new Set<Node>()
let scheduled = false

function flush() {
  scheduled = false
  const nodes = pending
  pending = new Set()
  nodes.forEach((n) => n.isConnected && walk(n))
}

function doTitle() {
  const t = document.title
  const lo = translateLo(t)
  if (lo != null && lo !== t) {
    origTitle = t
    document.title = lo
  }
}

function start() {
  if (observer) return
  walk(document.body)
  doTitle()
  observer = new MutationObserver((records) => {
    for (const r of records) {
      if (r.type === 'childList') r.addedNodes.forEach((n) => pending.add(n))
      else pending.add(r.target)
    }
    if (!scheduled) {
      scheduled = true
      queueMicrotask(flush) // before paint, so English does not flash
    }
  })
  observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: [...ATTRS] })
  const head = document.querySelector('title')
  if (head) {
    titleObserver = new MutationObserver(doTitle)
    titleObserver.observe(head, { childList: true, characterData: true, subtree: true })
  }
}

function stop() {
  observer?.disconnect()
  titleObserver?.disconnect()
  observer = titleObserver = null
  pending.clear()
  restore()
}

/** Mount once near the app root. Turns the translator on while the language is Lao. */
export function useAutoTranslate() {
  const lang = useLang()
  useLayoutEffect(() => {
    document.documentElement.lang = lang
    if (lang === 'lo') start()
    else if (observer) stop()
  }, [lang])
}
