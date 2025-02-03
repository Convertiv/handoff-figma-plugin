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
  const localStyles = await Handoff(Providers.PluginProvider()).extractLocalStyles();
  return localStyles.effect;
}

export async function getColorFoundations() {
  const localStyles = await Handoff(Providers.PluginProvider()).extractLocalStyles();
  return localStyles.color;
}

export async function getTypographyFoundations() {
  const localStyles = await Handoff(Providers.PluginProvider()).extractLocalStyles();
  return localStyles.typography;
}
