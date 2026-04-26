function toBase64Url(value: string) {
  return btoa(value).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '')
}

function fromBase64Url(value: string) {
  const padded = value.replace(/-/g, '+').replace(/_/g, '/')
  const padding = padded.length % 4 === 0 ? '' : '='.repeat(4 - (padded.length % 4))

  return atob(`${padded}${padding}`)
}

function normalizeSelectedIds(value: unknown) {
  if (!Array.isArray(value)) {
    return []
  }

  return value.filter((item, index, items): item is string => {
    return typeof item === 'string' && items.indexOf(item) === index
  })
}

export function encodeSelected(ids: string[]) {
  const sorted = [...new Set(ids)].sort((left, right) => left.localeCompare(right, 'en'))
  return toBase64Url(JSON.stringify(sorted))
}

export function decodeSelected(value: string | null) {
  if (!value) {
    return []
  }

  try {
    return normalizeSelectedIds(JSON.parse(fromBase64Url(value)))
  } catch {
    return []
  }
}

export function parseSelectedFromUrl() {
  const value = readSelectedFromUrl()

  if (!value) {
    return { ids: [], invalid: false }
  }

  try {
    return {
      ids: normalizeSelectedIds(JSON.parse(fromBase64Url(value))),
      invalid: false,
    }
  } catch {
    return { ids: [], invalid: true }
  }
}

export function readSelectedFromUrl() {
  return new URLSearchParams(window.location.search).get('l')
}
