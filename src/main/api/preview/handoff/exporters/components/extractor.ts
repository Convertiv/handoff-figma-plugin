import * as ExportTypes from './types';
import * as FigmaTypes from '../../figma/types';
import {
  extractComponentInstanceVariantProps,
  findChildNodeWithType,
  findChildNodeWithTypeAndName,
  isExportable,
  isValidNodeType,
} from '../utils';
import { Exportable, ComponentDefinition, ComponentPart, LegacyComponentDefinition } from '../../types';
import { replaceTokens, slugify } from '../../utils/index';
import { isTextNode } from '../../../../../../common/types/node-guards';
// import math from '../../../../../../common/utilities/math';
import { Matrix } from 'ts-matrix';

type ExportPipeComponentInstance = Omit<ExportTypes.ComponentInstance, 'variantProperties'> & { variantProperties: Map<string, string> };
type SharedPipeComponentInstance = ExportPipeComponentInstance & { componentId: string };

export default function extractComponentInstances(
  components: { node: BaseNode; metadata: FigmaTypes.ComponentMetadata }[],
  definition: ComponentDefinition,
  legacyDefinition?: LegacyComponentDefinition,
): ExportTypes.ComponentInstance[] {
  const options = definition.options;
  const sharedComponentVariantIds = options.exporter.sharedComponentVariants ?? [];

  const sharedInstances: SharedPipeComponentInstance[] = [];
  const componentInstances = components.map((component): ExportPipeComponentInstance[] => {
    const variantProperties = extractComponentInstanceVariantProps(component.node.name, options.exporter.variantProperties);
    const id = generateComponentId(variantProperties);
    const name = slugify(definition.name);

    const description = component.metadata[component.node.id]?.description ?? '';

    let rootNode = component.node;

    if (legacyDefinition) {
      let isLayoutComponent = false;

      if (!!legacyDefinition?.options?.exporter?.supportedVariantProps?.layout) {
        legacyDefinition.options.exporter.supportedVariantProps.layout.forEach((layoutVariantProp) => {
          if (!isLayoutComponent && variantProperties.get(layoutVariantProp) !== undefined) {
            isLayoutComponent = true;
          }
        });
  
        if (!isLayoutComponent) {
          rootNode = findChildNodeWithType(component.node, 'INSTANCE');
        }
  
        if (!rootNode) {
          throw new Error(`No instance node found for component ${component.node.name}`);
        }
      }
    }

    if (!definition.parts || definition.parts.length === 0) {
      return [];
    }

    const parts = definition.parts.reduce(
      (previous, current) => ({
        ...previous,
        ...{ [current.id]: extractComponentPartTokenSets(rootNode, current, variantProperties) },
      }),
      {}
    );

    const instance = {
      id,
      name,
      description,
      variantProperties: variantProperties,
      parts,
      definitionId: definition.id,
    } as ExportPipeComponentInstance;

    const isSharedComponentVariant = (sharedComponentVariantIds.findIndex((s) => s.componentId === component.node.id) ?? -1) > -1;
    if (isSharedComponentVariant) {
      sharedInstances.push({ ...instance, componentId: component.node.id });
      return [];
    }

    const result: ExportPipeComponentInstance[] = [instance];

    sharedInstances
      .filter((sharedInstance) => {
        const sharedInstanceDefinition = options.exporter.sharedComponentVariants.find(
          (item) => item.componentId === sharedInstance.componentId
        );

        if (!sharedInstanceDefinition) {
          return false;
        }

        if (
          instance.variantProperties.get(sharedInstanceDefinition.sharedVariantProperty) !==
          options.shared.defaults[sharedInstanceDefinition.sharedVariantProperty]
        ) {
          return false;
        }

        if ((sharedInstanceDefinition.distinctiveVariantProperties ?? []).length > 0) {
          for (const distinctiveVariantProperty of sharedInstanceDefinition.distinctiveVariantProperties) {
            if (
              instance.variantProperties.get(distinctiveVariantProperty) !==
              sharedInstance.variantProperties.get(distinctiveVariantProperty)
            ) {
              return false;
            }
          }
        }

        return true;
      })
      .forEach((sharedInstance) => {
        const sharedInstanceDefinition = options.exporter.sharedComponentVariants.find(
          (item) => item.componentId === sharedInstance.componentId
        );

        const additionalInstance: ExportPipeComponentInstance = { ...sharedInstance };

        const additionalInstanceVariantProps = new Map(instance.variantProperties);
        additionalInstanceVariantProps.set(
          sharedInstanceDefinition.sharedVariantProperty,
          sharedInstance.variantProperties.get(sharedInstanceDefinition.sharedVariantProperty)
        );

        additionalInstance.id = generateComponentId(additionalInstanceVariantProps);
        additionalInstance.variantProperties = additionalInstanceVariantProps;

        result.push({
          id: additionalInstance.id,
          name: additionalInstance.name,
          description: additionalInstance.description,
          variantProperties: additionalInstanceVariantProps,
          parts: additionalInstance.parts,
          definitionId: additionalInstance.definitionId,
        });
      });

    return result;
  });

  const instances = componentInstances.reduce((result, current) => {
    return [
      ...result,
      ...current.map((component) => ({
        id: component.id,
        name: component.name,
        description: component.description,
        variantProperties: Array.from(component.variantProperties.entries()),
        parts: component.parts,
        definitionId: component.definitionId,
      })),
    ];
  }, [] as ExportTypes.ComponentInstance[]);

  function uniq<T extends any>(a: T[], key: string): T[] {
    var seen = {};
    return a.filter(function(item) {
      return seen.hasOwnProperty(item[key]) ? false : (seen[item[key]] = true);
    });
  }
  return uniq(instances, 'id');
}

function extractComponentPartTokenSets(root: BaseNode, part: ComponentPart, tokens: Map<string, string>): ExportTypes.TokenSets {
  if (!part.tokens || part.tokens.length === 0) {
    return [];
  }

  const tokenSets: ExportTypes.TokenSets = [];

  for (const def of part.tokens) {
    if (!def.from || !def.export || def.export.length === 0) {
      continue;
    }

    const node = resolveNodeFromPath(root, def.from, tokens);

    if (!node) {
      continue;
    }

    for (const exportable of def.export) {
      if (!isExportable(exportable)) {
        continue;
      }

      const tokenSet = extractNodeExportable(node, exportable);

      if (!tokenSet) {
        continue;
      }

      const conflictingTokenSetIdx = tokenSets.map((set) => set.name).indexOf(exportable);

      if (conflictingTokenSetIdx > -1) {
        tokenSets[conflictingTokenSetIdx] = mergeTokenSets(tokenSets[conflictingTokenSetIdx], tokenSet);
      } else {
        tokenSets.push(tokenSet);
      }
    }
  }

  return tokenSets;
}

function resolveNodeFromPath(root: BaseNode, path: string, tokens: Map<string, string>) {
  const pathArr = path
    .split('>')
    .filter((part) => part !== '$')
    .map((part) => part.trim());
  let currentNode: BaseNode | null = root;

  for (const path of pathArr) {
    const nodeDef = parsePathNodeParams(path);

    if (!nodeDef.type) {
      continue;
    }

    if (nodeDef.name) {
      nodeDef.name = replaceTokens(nodeDef.name, tokens);
    }

    currentNode = nodeDef.name
      ? findChildNodeWithTypeAndName(currentNode, nodeDef.type, nodeDef.name)
      : findChildNodeWithType(currentNode, nodeDef.type);

    if (!currentNode) {
      return null;
    }
  }

  return currentNode;
}

function parsePathNodeParams(path: string): { type?: BaseNode['type']; name?: string } {
  const type = path.split('[')[0];
  const selectors = new Map<string, string>();

  const selectorsMatch = path.match(/\[(.*?)\]/);

  if (selectorsMatch) {
    selectorsMatch[1].split(',').forEach((selector) => {
      const [key, value] = selector.split('=');

      if (!(key && value)) {
        return;
      }

      selectors.set(key, value.replace(/['"]/g, ''));
    });
  }

  return {
    type: isValidNodeType(type) ? type : undefined,
    name: selectors.get('name'),
  };
}

function mergeTokenSets(first: ExportTypes.TokenSet, second: ExportTypes.TokenSet): ExportTypes.TokenSet {
  const merged = { ...first };

  for (const key in second) {
    if (second.hasOwnProperty(key)) {
      if (second[key] === null) {
        continue;
      }

      if (typeof second[key] === 'object' && typeof merged[key] === 'object') {
        merged[key] = mergeTokenSets(merged[key], second[key]);
      } else {
        merged[key] = second[key];
      }
    }
  }

  return merged;
}

function generateComponentId(variantProperties: Map<string, string>) {
  const parts = [];

  variantProperties.forEach((val, variantProp) => {
    parts.push(`${variantProp}-${val}`);
  });

  return parts.join('-');
}

// get the Figma gradient handles from the affine transform matrix
// https://gist.github.com/yagudaev/0c2b89674c6aee8b38cd379752ef58d0
// https://github.com/figma-plugin-helper-functions/figma-plugin-helpers/blob/5f3a767212da804054dbb97e0c39c161c5b03f22/src/helpers/extractLinearGradientStartEnd.ts
// https://github.com/figma-plugin-helper-functions/figma-plugin-helpers/blob/5f3a767212da804054dbb97e0c39c161c5b03f22/src/helpers/extractRadialOrDiamondGradientParams.ts
// TODO: implement readial/diamon gradient handles
export function convertTransformToLinearGradientHandles(transform: number[][]) {
  const transformMatrix = new Matrix(3, 3, transform.length === 2? [...transform, [0, 0, 1] ] : transform);
  const inverseTransform = transformMatrix.inverse();

  console.log("identity matrix", transformMatrix.multiply(inverseTransform).values);

  const identityMatrixHandlePositions = new Matrix(3, 3, [
    [0, 1, 0],
    [0.5, 0.5, 1],
    [1, 1, 1]
  ]);

  const mp = inverseTransform.multiply(identityMatrixHandlePositions).values;

  return [
    { x: mp[0][0], y: mp[1][0] },
    { x: mp[0][1], y: mp[1][1] },
    { x: mp[0][2], y: mp[1][2] },
  ];
}

export function convertTransformToRadialGradientHandles(transform: number[][]) {
  const transformMatrix = new Matrix(3, 3, transform.length === 2? [...transform, [0, 0, 1] ] : transform);
  const inverseTransform = transformMatrix.inverse();
  
  const identityMatrixHandlePositions = new Matrix(3, 3, [
    [0.5, 1, 0.5],
    [0.5, 0.5, 1],
    [1, 1, 1]
  ]);

  const mp = inverseTransform.multiply(identityMatrixHandlePositions).values;

  return [
    { x: mp[0][0], y: mp[1][0] },
    { x: mp[0][1], y: mp[1][1] },
    { x: mp[0][2], y: mp[1][2] },
  ];
}

export function resolvePaint(paint: readonly Paint[]): FigmaTypes.Paint[] {
  return paint.map((p) => {
    if (p.type === 'SOLID') {
      return {
        blendMode: p.blendMode,
        color: p.type === 'SOLID'? {...p.color, a: 1} : null, // Plugin API does not have alpha in solid color
        opacity: p.opacity,
        type: p.type,
        visible: p.visible,
      };
    } else if (p.type === 'GRADIENT_LINEAR') {
      return {
        blendMode: p.blendMode,
        opacity: p.opacity,
        gradientStops: p.gradientStops,
        type: p.type,
        visible: p.visible,
        gradientHandlePositions: convertTransformToLinearGradientHandles(p.gradientTransform),
      };
    } else if (p.type === 'GRADIENT_RADIAL' || p.type === 'GRADIENT_DIAMOND') {
      return {
        blendMode: p.blendMode,
        opacity: p.opacity,
        gradientStops: p.gradientStops,
        type: p.type,
        visible: p.visible,
        gradientHandlePositions: convertTransformToRadialGradientHandles(p.gradientTransform),
      };
    }
    // TODO: Handle other paint types
  });
};

function extractNodeFill(node: BaseNode): ExportTypes.FillTokenSet | null {
  let color: FigmaTypes.Paint[] = [];

  if ("fills" in node) {
    if (node.fills !== figma.mixed) {
      color = resolvePaint(node.fills);
    } else {
      // TODO: Handle mixed fills
      color = [];
    }
  } else {
    color = [];
  }

  return {
    name: 'FILL',
    color,
  };
}

function extractNodeTypography(node: BaseNode): ExportTypes.TypographyTokenSet | null {
  if (isTextNode(node)) {
    const fontSize = node.fontSize !== figma.mixed ? node.fontSize : 16;
    const lineHeight = node.lineHeight !== figma.mixed && "value" in node.lineHeight? node.lineHeight.value : fontSize;
    const lineHeightPercentFontSize = lineHeight / fontSize; // Handoff expects line height as a percentage of font size

    // TODO: Handle mixed typography
    return {
      name: 'TYPOGRAPHY',
      fontFamily: node.fontName !== figma.mixed ? node.fontName.family : '',
      fontSize,
      fontWeight: node.fontWeight !== figma.mixed ? node.fontWeight : 100,
      lineHeight: lineHeightPercentFontSize,
      letterSpacing: node.letterSpacing !== figma.mixed ? node.letterSpacing.value : 0,
      textAlignHorizontal: node.textAlignHorizontal ? node.textAlignHorizontal : 'LEFT',
      textDecoration: node.textDecoration !== figma.mixed ? node.textDecoration ?? 'NONE' : 'NONE',
      textCase: node.textCase !== figma.mixed ? node.textCase ?? 'ORIGINAL' : 'ORIGINAL',
      characters: node.characters ?? '',
    };
  } else {
    return null;
  }
}

function extractNodeEffect(node: BaseNode): ExportTypes.EffectTokenSet | null {
  return {
    name: 'EFFECT',
    effect: 'effects' in node ? node.effects.map((effect) => {
      return {
        ...effect,
        spread: 'spread' in effect ? effect.spread : 0,
      }
    }) : [],
  };
}

function extractNodeBorder(node: BaseNode): ExportTypes.BorderTokenSet | null {
  return {
    name: 'BORDER',
    weight: 'strokeWeight' in node && node.strokeWeight !== figma.mixed ? node.strokeWeight ?? 0 : 0,
    radius: 'cornerRadius' in node && node.cornerRadius !== figma.mixed ? node.cornerRadius ?? 0 : 0,
    strokes: 'strokes' in node ? resolvePaint(node.strokes) : [],
    dashes: 'dashPattern' in node ? [...node.dashPattern] : [0, 0],
  };
}

function extractNodeSpacing(node: BaseNode): ExportTypes.SpacingTokenSet | null {
  return {
    name: 'SPACING',
    padding: {
      TOP: 'paddingTop' in node ? node.paddingTop ?? 0 : 0,
      RIGHT: 'paddingRight' in node ? node.paddingRight ?? 0 : 0,
      BOTTOM: 'paddingBottom' in node ? node.paddingBottom ?? 0 : 0,
      LEFT: 'paddingLeft' in node ? node.paddingLeft ?? 0 : 0,
    },
    spacing: 'itemSpacing' in node ? node.itemSpacing ?? 0 : 0,
  };
}

function extractNodeBackground(node: BaseNode): ExportTypes.BackgroundTokenSet | null {
  if ("backgrounds" in node) {
    return {
      name: 'BACKGROUND',
      background: resolvePaint(node.backgrounds) ?? [],
    };

  }
}

function extractNodeOpacity(node: BaseNode): ExportTypes.OpacityTokenSet | null {
  return {
    name: 'OPACITY',
    opacity: 'opacity' in node ? node.opacity ?? 1 : 1,
  };
}

function extractNodeSize(node: BaseNode): ExportTypes.SizeTokenSet | null {
  return {
    name: 'SIZE',
    width: 'absoluteBoundingBox' in node ? node.absoluteBoundingBox.width ?? 0 : 0,
    height: 'absoluteBoundingBox' in node ? node.absoluteBoundingBox.height ?? 0 : 0,
  };
}

function extractNodeExportable(node: BaseNode, exportable: Exportable): ExportTypes.TokenSet | null {
  switch (exportable) {
    case 'BACKGROUND':
      return extractNodeBackground(node);
    case 'SPACING':
      return extractNodeSpacing(node);
    case 'BORDER':
      return extractNodeBorder(node);
    case 'EFFECT':
      return extractNodeEffect(node);
    case 'TYPOGRAPHY':
      return extractNodeTypography(node);
    case 'FILL':
      return extractNodeFill(node);
    case 'OPACITY':
      return extractNodeOpacity(node);
    case 'SIZE':
      return extractNodeSize(node);
    default:
      return null;
  }
}
