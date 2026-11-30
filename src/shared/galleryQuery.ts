export const GALLERY_READ_LIMIT = 256
export type GallerySortField = 'name' | 'tags' | 'time' | 'ext' | 'provider' | 'check'

export interface GalleryQuery {
  name: string
  url: string
  providers: string[]
  tag: string | null
  start: number
  end: number
  sort: GallerySortField
  ascending: boolean
  providerNames: Record<string, string>
  selected: string[]
}

/** The scroller resolves these ordered IDs through bounded row reads. */
export interface GalleryQueryResult {
  ids: string[]
  total: number
  tags: string[]
}
