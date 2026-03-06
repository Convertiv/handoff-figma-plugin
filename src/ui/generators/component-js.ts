import { IHandoffComponentMeta, IHandoffProperty } from "../../common/types";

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
      ([k, v]) => `${indent(level + 1)}${k}: ${serializeValue(v, level + 1)}`
    );
    return `{\n${props.join(',\n')}\n${indent(level)}}`;
  }

  return String(value);
}

function serializeStringArray(arr: string[], level: number): string {
  if (arr.length === 0) return '[]';
  const items = arr.map(item => `${indent(level + 1)}${JSON.stringify(item)}`);
  return `[\n${items.join(',\n')}\n${indent(level)}]`;
}

function serializeProperty(prop: IHandoffProperty, level: number): string {
  const lines: string[] = [];
  const i = indent(level);
  const ii = indent(level + 1);

  lines.push(`${i}${prop.key}: {`);

  if (prop.name) lines.push(`${ii}name: ${JSON.stringify(prop.name)},`);
  lines.push(`${ii}type: ${JSON.stringify(prop.type)},`);
  if (prop.description) lines.push(`${ii}description: ${JSON.stringify(prop.description)},`);

  if (prop.rules) {
    const ruleLines: string[] = [];
    const ri = indent(level + 2);
    if (prop.rules.required !== undefined) ruleLines.push(`${ri}required: ${prop.rules.required},`);
    if (prop.rules.dimensions) {
      const di = indent(level + 3);
      const dimLines: string[] = [];
      if (prop.rules.dimensions.min) {
        dimLines.push(`${di}min: { width: ${prop.rules.dimensions.min.width}, height: ${prop.rules.dimensions.min.height} },`);
      }
      if (prop.rules.dimensions.max) {
        dimLines.push(`${di}max: { width: ${prop.rules.dimensions.max.width}, height: ${prop.rules.dimensions.max.height} },`);
      }
      ruleLines.push(`${ri}dimensions: {\n${dimLines.join('\n')}\n${ri}},`);
    }
    if (ruleLines.length > 0) {
      lines.push(`${ii}rules: {\n${ruleLines.join('\n')}\n${ii}},`);
    }
  }

  if (prop.default !== undefined) {
    lines.push(`${ii}default: ${serializeValue(prop.default, level + 1)},`);
  }

  if (prop.properties && prop.properties.length > 0) {
    const propLines = prop.properties.map(p => serializeProperty(p, level + 2));
    lines.push(`${ii}properties: {\n${propLines.join('\n')}\n${ii}},`);
  }

  if (prop.items) {
    lines.push(`${ii}items: {`);
    const itemI = indent(level + 2);
    if (prop.items.name) lines.push(`${itemI}name: ${JSON.stringify(prop.items.name)},`);
    lines.push(`${itemI}type: ${JSON.stringify(prop.items.type)},`);
    if (prop.items.properties && prop.items.properties.length > 0) {
      const itemPropLines = prop.items.properties.map(p => serializeProperty(p, level + 3));
      lines.push(`${itemI}properties: {\n${itemPropLines.join('\n')}\n${itemI}},`);
    }
    lines.push(`${ii}},`);
  }

  lines.push(`${i}},`);
  return lines.join('\n');
}

export function generateComponentJs(
  meta: IHandoffComponentMeta,
  properties: IHandoffProperty[]
): string {
  const lines: string[] = [];

  lines.push('/** @type {import(\'handoff-app\').Component} */');
  lines.push('module.exports = {');
  lines.push(`  id: ${JSON.stringify(meta.id)},`);
  lines.push(`  version: ${JSON.stringify(meta.version || '1.0.0')},`);
  if (meta.image) lines.push(`  image: ${JSON.stringify(meta.image)},`);
  lines.push(`  title: ${JSON.stringify(meta.title)},`);
  lines.push(`  description: ${JSON.stringify(meta.description)},`);
  if (meta.figma) lines.push(`  figma: ${JSON.stringify(meta.figma)},`);
  lines.push(`  type: ${JSON.stringify(meta.type || 'block')},`);
  lines.push(`  group: ${JSON.stringify(meta.group || 'Content')},`);
  lines.push(`  tags: ${serializeStringArray(meta.tags || [], 1)},`);
  lines.push(`  should_do: ${serializeStringArray(meta.should_do || [], 1)},`);
  lines.push(`  should_not_do: ${serializeStringArray(meta.should_not_do || [], 1)},`);

  if (properties.length > 0) {
    const propLines = properties.map(p => serializeProperty(p, 2));
    lines.push(`  properties: {\n${propLines.join('\n')}\n  },`);
  } else {
    lines.push('  properties: {},');
  }

  lines.push('  previews: {');
  lines.push('    default: {');
  lines.push('      title: "Default",');
  lines.push('      values: {');

  for (const prop of properties) {
    if (prop.default !== undefined) {
      lines.push(`        ${prop.key}: ${serializeValue(prop.default, 4)},`);
    }
  }

  lines.push('      },');
  lines.push('    },');
  lines.push('  },');

  lines.push('};');

  return lines.join('\n');
}
