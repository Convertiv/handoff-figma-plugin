import { Handoff, Providers } from 'handoff-core';
import { GroupedStyles, UiColorObject, UiEffectObject, UiTypographyObject } from '../../../common/types';

/**
 * Groups styles by their group prop, default to 'uncategorized' when style group is empty
 * @param styles UiEffectObject[] | UiColorObject[] | UiTypographyObject[]
 * @returns
 */
export async function groupStyles<S extends UiEffectObject | UiColorObject | UiTypographyObject>(
  styles: S[]
): Promise<GroupedStyles<S>> {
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
  const data = await Handoff().extract(Providers.PluginProvider());
  return data.design.effect;
}

export async function getColorFoundations() {
  const data = await Handoff().extract(Providers.PluginProvider());
  return data.design.color;
}

export async function getTypographyFoundations() {
  const data = await Handoff().extract(Providers.PluginProvider());
  return data.design.typography;
}
