import React from 'react';
import { EffectItem } from '../items/effect';
import { UiEffectObject } from '../../../common/types';

export interface IEffectsListProps {
  effects: UiEffectObject[];
}

export const EffectsList: React.FunctionComponent<IEffectsListProps> = ({ effects }) => {
  return (
    <ul className='effects-list styles-list'>
      {effects.map((effect, index) => (
        <EffectItem key={index} effect={effect} />
      ))}
    </ul>
  );
};