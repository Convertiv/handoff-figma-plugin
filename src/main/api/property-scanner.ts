import { IDetectedProperty, HandoffPropertyType } from "../../common/types";
import { hasChildren, isTextNode } from "../../common/types/node-guards";
import { getPathRelativeToParentComponentSet } from "./nodes";

function slugify(text: string): string {
  return text
    .replace(/[^a-zA-Z0-9\s]/g, '')
    .replace(/\s+(.)/g, (_, c) => c.toUpperCase())
    .replace(/^\w/, c => c.toLowerCase());
}

function hasImageFill(node: BaseNode): boolean {
  if ('fills' in node) {
    const fills = (node as GeometryMixin).fills;
    if (Array.isArray(fills)) {
      return fills.some((fill) => fill.type === 'IMAGE');
    }
  }
  return false;
}

function inferTypeFromTextNode(node: TextNode): HandoffPropertyType {
  const segments = node.getStyledTextSegments(['fontWeight', 'fontSize']);
  if (segments.length > 1) {
    return 'richtext';
  }
  return 'text';
}

function looksLikeButton(node: BaseNode): boolean {
  if (!hasChildren(node)) return false;
  if (node.type !== 'FRAME' && node.type !== 'COMPONENT' && node.type !== 'INSTANCE') return false;

  const frame = node as FrameNode;
  const hasText = frame.children.some(c => isTextNode(c));
  const isSmall = frame.width < 400 && frame.height < 100;
  const hasFills = Array.isArray(frame.fills) && frame.fills.length > 0;

  return hasText && isSmall && hasFills;
}

function walkComponentTree(
  node: BaseNode,
  results: IDetectedProperty[],
  seenPaths: Set<string>,
  depth = 0
): void {
  if (depth > 10) return;

  if (isTextNode(node)) {
    const path = getPathRelativeToParentComponentSet(node);
    if (path && !seenPaths.has(path)) {
      seenPaths.add(path);
      results.push({
        key: slugify(node.name),
        name: node.name,
        suggestedType: inferTypeFromTextNode(node),
        nodePath: path,
        defaultValue: node.characters,
      });
    }
    return;
  }

  if (hasImageFill(node)) {
    const path = getPathRelativeToParentComponentSet(node);
    if (path && !seenPaths.has(path)) {
      seenPaths.add(path);
      const sizedNode = node as SceneNode;
      results.push({
        key: slugify(node.name),
        name: node.name,
        suggestedType: 'image',
        nodePath: path,
        width: sizedNode.width,
        height: sizedNode.height,
      });
    }
    return;
  }

  if (looksLikeButton(node)) {
    const path = getPathRelativeToParentComponentSet(node);
    if (path && !seenPaths.has(path)) {
      seenPaths.add(path);
      const textChild = (node as FrameNode).children.find(c => isTextNode(c)) as TextNode | undefined;
      results.push({
        key: slugify(node.name),
        name: node.name,
        suggestedType: 'button',
        nodePath: path,
        defaultValue: textChild ? { text: textChild.characters, url: '#' } : undefined,
      });
    }
    return;
  }

  if (hasChildren(node)) {
    for (const child of node.children) {
      walkComponentTree(child, results, seenPaths, depth + 1);
    }
  }
}

export async function scanComponentProperties(componentSet: ComponentSetNode): Promise<IDetectedProperty[]> {
  const results: IDetectedProperty[] = [];
  const seenKeys = new Set<string>();

  if (componentSet.componentPropertyDefinitions) {
    for (const [propName, propDef] of Object.entries(componentSet.componentPropertyDefinitions)) {
      let suggestedType: HandoffPropertyType;

      switch (propDef.type) {
        case 'TEXT':
          suggestedType = 'text';
          break;
        case 'BOOLEAN':
          suggestedType = 'boolean';
          break;
        case 'INSTANCE_SWAP':
          suggestedType = 'object';
          break;
        case 'VARIANT':
          continue;
        default:
          suggestedType = 'string';
      }

      const key = slugify(propName);
      if (!seenKeys.has(key)) {
        seenKeys.add(key);
        results.push({
          key,
          name: propName,
          suggestedType,
          figmaPropertyName: propName,
          figmaPropertyType: propDef.type,
          defaultValue: propDef.defaultValue,
        });
      }
    }
  }

  const defaultVariant = componentSet.children[0];
  if (defaultVariant && hasChildren(defaultVariant)) {
    const treeResults: IDetectedProperty[] = [];
    const seenPaths = new Set<string>();
    walkComponentTree(defaultVariant, treeResults, seenPaths);

    for (const prop of treeResults) {
      if (!seenKeys.has(prop.key)) {
        seenKeys.add(prop.key);
        results.push(prop);
      }
    }
  }

  return results;
}
