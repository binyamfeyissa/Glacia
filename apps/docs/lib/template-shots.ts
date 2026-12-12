import type { TemplateItem } from "../data/templates";

/**
 * Screenshot convention: numbered JPEGs under /template-shots/, one folder
 * per template. A template with a `shotId` keeps its shots in that folder
 * instead (the Finance template's folder is "finance").
 */
export function templateShotSrc(template: TemplateItem, n = 1): string {
  return `/template-shots/${template.shotId ?? template.id}/${n}.jpg`;
}
