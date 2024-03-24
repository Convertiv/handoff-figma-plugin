import React, { useCallback } from 'react';
import * as Checkbox from '@radix-ui/react-checkbox';
import { CheckIcon } from '@radix-ui/react-icons';
import { useListController } from '../../hooks/useListController';
import { capitalize, slugify } from '../../utils';
import { Exportables as AllExportables, IExportDefinition } from '../../../common/types';

export interface IExportablesListProps {
  definition: IExportDefinition;
  index: number;
  partName: string;
  definitionItemUpdateHandler: (definition: IExportDefinition, index: number) => void;
}

export const ExportablesList: React.FunctionComponent<IExportablesListProps> = ({
  definition,
  index,
  partName,
  definitionItemUpdateHandler
}) => {

  const exportablesUpdateHandler = useCallback((exportable: string[]) => {
    definitionItemUpdateHandler({
      ...definition,
      export: exportable,
    }, index);  
  }, [definition]);

  const { list, itemToggleHandler } = useListController(definition.export, exportablesUpdateHandler);
  
  return (
    <div className="checkbox-grid">
        {AllExportables.map((exportable, index) => (
          <div className="checkbox-wrapper" key={index}>
            <Checkbox.Root
              className="CheckboxRoot"
              checked={list.includes(exportable)}
              value={exportable}
              id={`${slugify(partName)}-${exportable}-${index}`}
              onCheckedChange={() => itemToggleHandler(exportable)}
            >
              <Checkbox.Indicator className="CheckboxIndicator">
                <CheckIcon />
              </Checkbox.Indicator>
            </Checkbox.Root>
            <label className="Label" htmlFor={`${slugify(partName)}-${exportable}-${index}`}>
              {capitalize(exportable)}
            </label>
          </div>
        ))}
    </div>
  );
};