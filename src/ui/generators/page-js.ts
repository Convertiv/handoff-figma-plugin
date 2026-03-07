import { IHandoffPage } from "../../common/types";

function indent(level: number): string {
  return '  '.repeat(level);
}

function serializeValue(value: any, level: number): string {
  if (value === undefined || value === null) return 'null';
  if (typeof value === 'string') return JSON.stringify(value);
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);

  if (Array.isArray(value)) {
    if (value.length === 0) return '[]';
    const items = value.map(item => `${indent(level + 1)}${serializeValue(item, level + 1)}`);
    return `[\n${items.join(',\n')}\n${indent(level)}]`;
  }

  if (typeof value === 'object') {
    const entries = Object.entries(value);
    if (entries.length === 0) return '{}';
    const props = entries.map(
      ([k, v]) => `${indent(level + 1)}${/^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(k) ? k : JSON.stringify(k)}: ${serializeValue(v, level + 1)}`
    );
    return `{\n${props.join(',\n')}\n${indent(level)}}`;
  }

  return String(value);
}

export type ImageUrlMap = Record<string, string>;

/**
 * Replace __IMAGE_PLACEHOLDER__<hash> values in property objects with real
 * or local zip-relative URLs from the provided map.
 */
export function resolveImagePlaceholders(
  values: Record<string, any>,
  imageUrlMap: ImageUrlMap
): Record<string, any> {
  const resolved = { ...values };
  for (const [key, value] of Object.entries(resolved)) {
    if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
      if (typeof value.src === 'string' && value.src.startsWith('__IMAGE_PLACEHOLDER__')) {
        const hash = value.src.replace('__IMAGE_PLACEHOLDER__', '');
        resolved[key] = {
          ...value,
          src: imageUrlMap[hash] || `/images/${value.alt?.replace(/[^a-zA-Z0-9_-]/g, '_') || 'image'}.png`,
        };
      } else {
        resolved[key] = resolveImagePlaceholders(value, imageUrlMap);
      }
    } else if (Array.isArray(value)) {
      resolved[key] = value.map(item =>
        typeof item === 'object' && item !== null
          ? resolveImagePlaceholders(item, imageUrlMap)
          : item
      );
    }
  }
  return resolved;
}

export function generatePageJs(page: IHandoffPage): string {
  const lines: string[] = [];

  lines.push('/** @type {import(\'handoff-app\').Page} */');
  lines.push('module.exports = {');
  lines.push(`  title: ${JSON.stringify(page.meta.title)},`);
  lines.push(`  description: ${JSON.stringify(page.meta.description)},`);
  lines.push(`  group: ${JSON.stringify(page.meta.group)},`);
  if (page.meta.image) {
    lines.push(`  image: ${JSON.stringify(page.meta.image)},`);
  }
  if (page.meta.figma) {
    lines.push(`  figma: ${JSON.stringify(page.meta.figma)},`);
  }

  const componentsList = page.components.map(c => JSON.stringify(c)).join(', ');
  lines.push(`  components: [${componentsList}],`);

  lines.push('  previews: {');

  for (const [previewKey, preview] of Object.entries(page.previews)) {
    lines.push(`    ${previewKey}: {`);
    lines.push(`      title: ${JSON.stringify(preview.title)},`);

    if (preview.values.length === 0) {
      lines.push('      values: [],');
    } else {
      lines.push('      values: [');
      for (const value of preview.values) {
        lines.push(`        ${serializeValue(value, 4)},`);
      }
      lines.push('      ],');
    }

    lines.push('    },');
  }

  lines.push('  },');
  lines.push('};');

  return lines.join('\n');
}
