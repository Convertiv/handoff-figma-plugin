import { Handoff, Providers, Transformers } from 'handoff-core';
import { getHandoffMetadata } from '../metadata';

export async function getTokenPreview(node: ComponentSetNode) {
  const handoff = Handoff();
  const data = await handoff.extract(Providers.PluginProvider(node, await getHandoffMetadata(node)));

  let tokens: string = '';
  for (const key in data.components) {
    tokens = handoff.transform(Transformers.CssTransformer(), data).components[key];
  }

  return tokens;
}

export async function getColorsTokenPreview() {
  const handoff = Handoff();
  const data = await handoff.extract(Providers.PluginProvider());
  const tokens = handoff.transform(Transformers.CssTransformer(), data).design.colors;
  return tokens;
}

export async function getTypographyTokenPreview() {
  const handoff = Handoff();
  const data = await handoff.extract(Providers.PluginProvider());
  const tokens = handoff.transform(Transformers.CssTransformer(), data).design.typography;
  return tokens;
}

export async function getEffectTokenPreview() {
  const handoff = Handoff();
  const data = await handoff.extract(Providers.PluginProvider());
  const tokens = handoff.transform(Transformers.CssTransformer(), data).design.effects;
  return tokens;
}
