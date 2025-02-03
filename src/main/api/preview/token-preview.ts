import { Handoff, Integration, Providers, Transformers } from 'handoff-core';
import { getHandoffMetadata } from '../metadata';

export async function getTokenPreview(node: ComponentSetNode) {
  const metadata = await getHandoffMetadata(node);

  const handoff = Handoff(
    Providers.PluginProvider(),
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

  const data = await handoff.extractComponents();

  return Object.keys(data).reduce((acc, key) => {
    return acc + handoff.transform(Transformers.CssTransformer(), data).components[key];
  }, '');
}

export async function getColorsTokenPreview() {
  const handoff = Handoff(Providers.PluginProvider());
  const localStyles = await handoff.extractLocalStyles();
  const tokens = handoff.transform(Transformers.CssTransformer(), { localStyles }).design.colors;
  return tokens;
}

export async function getTypographyTokenPreview() {
  const handoff = Handoff(Providers.PluginProvider());
  const localStyles = await handoff.extractLocalStyles();
  const tokens = handoff.transform(Transformers.CssTransformer(), { localStyles }).design.typography;
  return tokens;
}

export async function getEffectTokenPreview() {
  const handoff = Handoff(Providers.PluginProvider());
  const localStyles = await handoff.extractLocalStyles();
  const tokens = handoff.transform(Transformers.CssTransformer(), { localStyles }).design.effects;
  return tokens;
}
