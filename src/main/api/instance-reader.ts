import { IDetectedImage, IFrameInstanceInfo, IHandoffProperty } from "../../common/types";
import { hasChildren, isInstance, isComponentSet, isTextNode } from "../../common/types/node-guards";
import { getHandoffMetadata } from "./metadata";

function readTextValues(node: BaseNode): Record<string, string> {
  const values: Record<string, string> = {};

  if (isTextNode(node)) {
    values[node.name] = node.characters;
    return values;
  }

  if (hasChildren(node)) {
    for (const child of node.children) {
      Object.assign(values, readTextValues(child));
    }
  }

  return values;
}

function readImageNodes(node: BaseNode): IDetectedImage[] {
  const images: IDetectedImage[] = [];

  if ('fills' in node) {
    const fills = (node as GeometryMixin).fills;
    if (Array.isArray(fills)) {
      for (const fill of fills) {
        if (fill.type === 'IMAGE' && fill.imageHash) {
          const sceneNode = node as SceneNode;
          images.push({
            nodeId: node.id,
            nodeName: node.name,
            imageHash: fill.imageHash,
            width: sceneNode.width,
            height: sceneNode.height,
            propertyKey: null,
          });
        }
      }
    }
  }

  if (hasChildren(node)) {
    for (const child of node.children) {
      images.push(...readImageNodes(child));
    }
  }

  return images;
}

function readRawPropertyValues(instance: InstanceNode): Record<string, any> {
  const values: Record<string, any> = {};

  if (instance.componentProperties) {
    for (const [propName, propValue] of Object.entries(instance.componentProperties)) {
      const cleanName = propName.replace(/#\d+:\d+$/, '');
      values[cleanName] = propValue.value;
    }
  }

  const textValues = readTextValues(instance);
  for (const [name, text] of Object.entries(textValues)) {
    if (!(name in values)) {
      values[name] = text;
    }
  }

  return values;
}

function findTextNodeByName(node: BaseNode, name: string): TextNode | null {
  if (isTextNode(node) && node.name === name) {
    return node;
  }
  if (hasChildren(node)) {
    for (const child of node.children) {
      const found = findTextNodeByName(child, name);
      if (found) return found;
    }
  }
  return null;
}

function readSchemaBasedValues(
  instance: InstanceNode,
  properties: IHandoffProperty[],
  images: IDetectedImage[]
): Record<string, any> {
  const values: Record<string, any> = {};

  for (const prop of properties) {
    if (prop.type === 'image') {
      const matchedImage = images.find(img =>
        img.nodeName === prop.name || img.nodeName === prop.key
      );
      if (matchedImage) {
        matchedImage.propertyKey = prop.key;
        values[prop.key] = {
          src: `__IMAGE_PLACEHOLDER__${matchedImage.imageHash}`,
          alt: matchedImage.nodeName,
        };
      } else {
        values[prop.key] = prop.default || { src: '', alt: prop.name };
      }
      continue;
    }

    if (prop.linkedPropertyName && instance.componentProperties) {
      for (const [propName, propValue] of Object.entries(instance.componentProperties)) {
        const cleanName = propName.replace(/#\d+:\d+$/, '');
        if (cleanName === prop.linkedPropertyName) {
          values[prop.key] = propValue.value;
          break;
        }
      }
      if (prop.key in values) continue;
    }

    if (prop.type === 'text' || prop.type === 'richtext' || prop.type === 'string') {
      const textNode = findTextNodeByName(instance, prop.name);
      if (textNode) {
        values[prop.key] = textNode.characters;
      } else {
        values[prop.key] = prop.default || '';
      }
      continue;
    }

    if (prop.type === 'button' || prop.type === 'link') {
      const textNode = findTextNodeByName(instance, prop.name);
      values[prop.key] = {
        text: textNode ? textNode.characters : (prop.default?.text || prop.name),
        url: prop.default?.url || '#',
      };
      continue;
    }

    if (prop.type === 'object' && prop.properties) {
      const subValues: Record<string, any> = {};
      for (const subProp of prop.properties) {
        const textNode = findTextNodeByName(instance, subProp.name);
        if (textNode) {
          subValues[subProp.key] = textNode.characters;
        } else if (subProp.default !== undefined) {
          subValues[subProp.key] = subProp.default;
        }
      }
      values[prop.key] = subValues;
      continue;
    }

    if (prop.default !== undefined) {
      values[prop.key] = prop.default;
    }
  }

  return values;
}

export async function scanFrameInstances(frame: BaseNode): Promise<IFrameInstanceInfo[]> {
  const results: IFrameInstanceInfo[] = [];

  if (!hasChildren(frame)) {
    return results;
  }

  for (const child of frame.children) {
    if (isInstance(child)) {
      const instance = child as InstanceNode;
      let componentSetId: string | null = null;
      let componentSetName: string | null = null;
      let handoffComponentId: string | null = null;
      let propertiesDefined = false;
      let handoffProperties: IHandoffProperty[] | undefined;

      try {
        const mainComponent = instance.mainComponent;
        if (mainComponent) {
          const parent = mainComponent.parent;
          if (parent && isComponentSet(parent)) {
            componentSetId = parent.id;
            componentSetName = parent.name;

            const metadata = await getHandoffMetadata(parent);
            if (metadata.handoffComponentMeta?.id) {
              handoffComponentId = metadata.handoffComponentMeta.id;
            } else if (metadata.name) {
              handoffComponentId = metadata.name.toLowerCase().replace(/\s+/g, '-');
            }

            if (metadata.handoffProperties && metadata.handoffProperties.length > 0) {
              propertiesDefined = true;
              handoffProperties = metadata.handoffProperties;
            }
          } else {
            componentSetName = mainComponent.name;
          }
        }
      } catch (e) {
        // mainComponent may not be accessible
      }

      const images = readImageNodes(instance);

      let propertyValues: Record<string, any>;
      if (propertiesDefined && handoffProperties) {
        propertyValues = readSchemaBasedValues(instance, handoffProperties, images);
      } else {
        propertyValues = readRawPropertyValues(instance);
      }

      results.push({
        instanceNodeId: instance.id,
        instanceName: instance.name,
        componentSetId,
        componentSetName,
        handoffComponentId,
        propertiesDefined,
        propertyValues,
        images,
      });
    } else if (hasChildren(child)) {
      const nested = await scanFrameInstances(child);
      results.push(...nested);
    }
  }

  return results;
}
