import React from 'react';
import { TypographyItem } from '../items/typography';
import { UiTypographyObject } from '../../../common/types';

export interface ITypographiesListProps {
  typographies: UiTypographyObject[];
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