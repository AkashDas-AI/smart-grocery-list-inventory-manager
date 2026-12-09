/**
 * Formats the accessible summary metadata for PaginationBar.
 * @param {{ page?: number, totalPages?: number, totalItems?: number, singularLabel?: string, pluralLabel?: string, suffixText?: string }} options
 * @returns {{ safePage: number, safeTotalPages: number, safeTotalItems: number, itemLabel: string, suffix: string }}
 */
export function getPaginationMeta({
  page = 1,
  totalPages = 1,
  totalItems = 0,
  singularLabel = 'item',
  pluralLabel = 'items',
  suffixText = 'total',
} = {}) {
  const safeTotalPages = Math.max(Number(totalPages) || 0, 1);
  const safePage = Math.max(Number(page) || 1, 1);
  const safeTotalItems = Math.max(Number(totalItems) || 0, 0);
  const itemLabel = safeTotalItems === 1 ? singularLabel : pluralLabel;

  return {
    safePage,
    safeTotalPages,
    safeTotalItems,
    itemLabel,
    suffix: suffixText,
  };
}
