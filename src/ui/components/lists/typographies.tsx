import React from 'react';
import { TypographyObject } from '../../../main/api/preview/handoff/types';
import { TypographyItem } from '../items/typography';

export interface ITypographiesListProps {
  typographies: TypographyObject[];
}

export const TypographiesList: React.FunctionComponent<ITypographiesListProps> = ({ typographies }) => {
  return (
    <ul className='typography-list styles-list'>
      {typographies.map((typography, index) => (
        <TypographyItem key={index} typography={typography} />
      ))}
    </ul>
  );
};