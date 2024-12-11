import { GroupedStyles, UiColorObject, UiEffectObject, UiTypographyObject } from "../../../common/types";
import { setDebug } from "../../../common/utilities";
import { resolvePaint } from "./handoff/exporters/components/extractor";
import { isShadowEffectType, isValidEffectType } from "./handoff/exporters/utils";
import { transformFigmaEffectToCssBoxShadow, transformFigmaFillsToCssColor } from "./handoff/utils/convertColor";

const debug = setDebug('main');

/**
 * Groups styles by their group prop, default to 'uncategorized' when style group is empty
 * @param styles UiEffectObject[] | UiColorObject[] | UiTypographyObject[]
 * @returns 
 */
export async function groupStyles<S extends UiEffectObject | UiColorObject | UiTypographyObject>(styles: S[]): Promise<GroupedStyles<S>> {
  return styles.reduce((acc, style) => {
    const group = style.groupLabel || 'Uncategorized';
    if (!acc[group]) {
      acc[group] = [];
    }
    acc[group].push(style);
    return acc;
  }, {});
}

export async function getEffectFoundations() {
  const effectStyles = await figma.getLocalEffectStylesAsync();
  const effectsArray: UiEffectObject[] = [];

  effectStyles.forEach((style) => {
    const { name, machine_name, group, groupLabel } = fieldData(style.name);
    const effects = style.effects.filter((effect) => isValidEffectType(effect.type) && effect.visible);
    effectsArray.push({
      name,
      machineName: machine_name,
      group,
      groupLabel,
      effects: effects.map((effect) => {
        return {
          type: effect.type,
          value: isShadowEffectType(effect.type)
            ? transformFigmaEffectToCssBoxShadow({
              ...effect,
              spread: 'spread' in effect ? effect.spread : 0
            })
            : '',
        }
      }),
    });
  });

  return effectsArray;
}

export async function getColorFoundations() {
  const paintStyles = await figma.getLocalPaintStylesAsync();
  const colorsArray: UiColorObject[] = [];

  paintStyles.forEach((style) => {
    const { name, machine_name, group, groupLabel } = fieldData(style.name);
    try {
      const colors = resolvePaint(style.paints);
      const cssColors = transformFigmaFillsToCssColor(colors);
  
      if ("color" in cssColors) {
        colorsArray.push({
          name,
          machineName: machine_name,
          group,
          groupLabel,
          value: cssColors.color,
          blend: cssColors.blend,
          sass: `$color-${group}-${machine_name}`,
        });
      }
    } catch (error) {
      debug.error('Error getting color styles:', error);
    }
  });

  return colorsArray;

}

export async function getTypographyFoundations() {
  const textStyles = await figma.getLocalTextStylesAsync();
  const typographyArray: UiTypographyObject[] = [];

  textStyles.forEach((style) => {
    const { name, machine_name, group, groupLabel } = fieldData(style.name);
    const lineHeight = style.lineHeight.unit !== 'AUTO' ? style.lineHeight.unit === 'PIXELS'? `${style.lineHeight.value}px` : `${style.lineHeight.value}%` : 1.5;
    const lineHeightPx = style.lineHeight.unit !== 'AUTO' ? style.lineHeight.unit === 'PIXELS' ? style.lineHeight.value : (style.lineHeight.value / 100) * style.fontSize : 1.25 * style.fontSize;
    const lineHeightPct = style.lineHeight.unit !== 'AUTO' ? style.lineHeight.unit === 'PERCENT' ? style.lineHeight.value : (style.lineHeight.value / style.fontSize) * 100 : 125;
    const letterSpacing = style.letterSpacing.unit === 'PERCENT' ? `${(style.letterSpacing.value / 100) * style.fontSize}` : `${style.letterSpacing.value}`;

    typographyArray.push({
      name,
      machine_name,
      group,
      groupLabel,
      values: {
        fontSize: style.fontSize,
        fontFamily: style.fontName.family,
        fontWeight: style.fontName.style,
        lineHeight,
        lineHeightPx: Math.round(lineHeightPx),
        lineHeightPct: Math.round(lineHeightPct),
        letterSpacing,
        textDecoration: style.textDecoration,
        textCase: style.textCase,
      }
    });
  });

  return typographyArray;
}

interface GroupNameData {
  name: string;
  machine_name: string;
  group: string;
  groupLabel: string;
}

const toMachineName = (name: string): string => {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s\-]/gi, '')
    .replace(/\s\-\s|\s+/gi, '-');
}

const fieldData = (name: string): GroupNameData => {
  let nameArray = name.split('/');
  const data = {
    name: '',
    machine_name: '',
    group: '',
    groupLabel: '',
  };
  if (nameArray[1]) {
    data.group = toMachineName(nameArray[0]!)
    data.groupLabel = nameArray[0]!;
    data.name = nameArray.splice(1).join(' ');
    data.machine_name = toMachineName(data.name)
  } else {
    data.name = nameArray[0]!;
    data.machine_name = toMachineName(data.name)
  }
  return data;
};