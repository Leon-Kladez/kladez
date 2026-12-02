/**
 * «Кладезъ»: какие копии программ лишние.
 *
 * Программу (ИИ-помощник Ollama, Википедия Kiwix…) обновляют кнопкой «Обновить» в Кладезе:
 * скачивается новая версия, а старая раньше так и оставалась на диске — у автора 0.33.3 после
 * обновления до 0.40.16 занимала ~7 ГБ. Лишняя — та копия программы, которая не нужна ни одной
 * работающей или остановленной программе и не является её текущей версией.
 */

/** «docker.io/library/mysql:8.0» и «mysql:8.0» — одно и то же. */
export function normalizeImageRef(ref: string): string {
  let r = ref.trim()
  if (r.startsWith('docker.io/')) r = r.slice('docker.io/'.length)
  if (r.startsWith('library/')) r = r.slice('library/'.length)
  return r
}

/** Имя без версии: «ollama/ollama:0.40.16» → «ollama/ollama» (порт реестра «host:5000/x» не путаем). */
export function imageRepo(ref: string): string {
  const r = normalizeImageRef(ref)
  const at = r.indexOf('@')
  const noDigest = at >= 0 ? r.slice(0, at) : r
  const colon = noDigest.lastIndexOf(':')
  return colon > noDigest.lastIndexOf('/') ? noDigest.slice(0, colon) : noDigest
}

/**
 * Лишние копии: те же программы, что у установленных служб (тот же repo), но другой версии,
 * и ни один контейнер их не использует.
 */
export function staleImageTags(installedImages: string[], localTags: string[], usedByContainers: string[]): string[] {
  const current = new Set(installedImages.map(normalizeImageRef))
  const repos = new Set(installedImages.map(imageRepo))
  const used = new Set(usedByContainers.map(normalizeImageRef))
  const out: string[] = []
  for (const tag of localTags) {
    const n = normalizeImageRef(tag)
    if (n.endsWith(':<none>') || n === '<none>:<none>') continue
    if (!repos.has(imageRepo(n))) continue
    if (current.has(n) || used.has(n)) continue
    out.push(tag)
  }
  return out
}
