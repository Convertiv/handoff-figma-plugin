import { Handoff, Integration, Providers, Transformers } from 'handoff-core';
import { getHandoffMetadata } from '../metadata';

export async function getTokenPreview(node: ComponentSetNode) {
  const metadata = await getHandoffMetadata(node);

  const handoff = Handoff(
    Integration.init({
      name: 'Handoff Figma Plugin Tokens Preview',
      options: {
        '*': {
          cssRootClass: metadata.cssRootClass ?? undefined,
          tokenNameSegments: metadata.tokenNameSegments,
          defaults: {},
          replace: {},
        },
      },
    })
  );

  const data = await handoff.extract(Providers.PluginProvider(node, await getHandoffMetadata(node)));

  return Object.keys(data.components).reduce((acc, key) => {
    return acc + handoff.transform(Transformers.CssTransformer(), data).components[key];
  }, '');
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
