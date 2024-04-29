import React from 'react';
import { EffectObject } from '../../../main/api/preview/handoff/types';
import { EffectItem } from '../items/effect';

export interface IEffectsListProps {
  effects: EffectObject[];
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