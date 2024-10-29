import { ComponentInstance } from '../exporters/components/types';
import { ComponentDefinitionOptions } from '../types';
import { Token, TokenDict, TokenType } from './types';
import { formatTokenName, getTokenNameSegments } from './utils';
import { getTokenSetTokens } from './tokens';

/**
 * Performs the transformation of the component tokens.
 * @param component
 * @param options
 * @returns
 */
export const transform = (tokenType: TokenType, component: ComponentInstance, options?: ComponentDefinitionOptions) => {
  let tokens: Token[] = [];

  for (const part in component.parts) {
    const tokenSets = component.parts[part];

    if (!tokenSets || tokenSets.length === 0) {
      continue;
    }

    tokenSets.forEach(tokenSet =>
      tokens.push(...transformTokens(getTokenSetTokens(tokenSet), tokenType, component, part, options))
    )
  }

  return tokens;
};

const transformTokens = (
  tokens: TokenDict | undefined,
  tokenType: TokenType,
  component: ComponentInstance,
  part: string,
  options?: ComponentDefinitionOptions
) => {
  return tokens
    ? Object.entries(tokens).map(([cssProperty, data]) => {
        let value: string = 'unset';
        let comment: string | undefined = undefined;
        let isSupportedCssProperty = true;

        if (typeof data === 'string') {
          value = data;
        } else if (data instanceof Error) {
          comment = data.message;
        } else if (typeof data.value === 'string') {
          value = data.value;
          comment = data.comment;
          isSupportedCssProperty = data.isSupportedCssProperty !== false;
        } else {
          comment = data.value.message;
        }

        return {
          name: formatTokenName(tokenType, component, part, cssProperty, options),
          value,
          metadata: {
            part,
            cssProperty,
            isSupportedCssProperty,
            nameSegments: getTokenNameSegments(component, part, cssProperty, options),
            comment,
          },
        };
      })
    : [];
};