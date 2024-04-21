import React, { useCallback } from "react";
import * as Separator from '@radix-ui/react-separator';
import * as Form from '@radix-ui/react-form';
import TokenStructuresList from "../components/lists/token-structures";
import PartsList from "../components/lists/parts";
import { ReactComponent as SettingsSliderThreeIcon } from '../assets/icons/settings-slider-three.svg';
import { ReactComponent as BracketsIcon } from '../assets/icons/brackets.svg';
import { ReactComponent as LayersTwoIcon } from '../assets/icons/layers-two.svg';
import { ReactComponent as SquareGridIcon } from '../assets/icons/square-grid.svg';
import { IComponentPart, IHandoffComponentNode } from "../../common/types";
import { getAllTokenNameSegmentsFromMain, setHandoffMetadataFromMain } from "../../common/messages/definitions";
import useRpcCall from "../hooks/useRpcCall";
import figmaMessages from "../../common/messages/bus";
import { Tabs } from '@radix-ui/themes';
import { Button } from '@radix-ui/themes';
import TokenPreviewView from "./token-preview";
import { setDebug } from "../../common/utilities";

const debug = setDebug(false);

export interface IComponentViewProps {
  component: IHandoffComponentNode;
}

export const ComponentView: React.FunctionComponent<IComponentViewProps> = ({ component }) => {
  const [ isPreviewing, setIsPreviewing ] = React.useState(false);
  const availableTokenNames = useRpcCall(getAllTokenNameSegmentsFromMain, component.variantGroupProperties, [component]);
  const tokenNamesUpdateHandler = useCallback((tokenNames: string[]) => {
    debug.log('Token names updated', tokenNames);
    figmaMessages.publish(setHandoffMetadataFromMain({
      nodeId: component.id,
      metadata: {
        ...component.metadata,
        tokenNameSegments: tokenNames,
      },
    }));
  }, [component]);

  const partsUpdateHandler = useCallback((parts: IComponentPart[]) => {
    figmaMessages.publish(setHandoffMetadataFromMain({
      nodeId: component.id,
      metadata: {
        ...component.metadata,
        parts,
      },
    }));
  }, [component]);

  return (
    <>
      <h2>
        {component.name}
      </h2>
      <p>{component.description}</p>
      <Tabs.Root orientation="horizontal" defaultValue="parts" className="tabs-content">
        <Tabs.List>
          <Tabs.Trigger value="parts"><LayersTwoIcon/>Parts</Tabs.Trigger>
          <Tabs.Trigger value="options"><SettingsSliderThreeIcon/>Options</Tabs.Trigger>
          <Tabs.Trigger value="tokens"><BracketsIcon/>Tokens</Tabs.Trigger>
        </Tabs.List>
          <Tabs.Content value="parts">
            <PartsList
              component={component}
              parts={component.metadata.parts}
              partsUpdateHandler={partsUpdateHandler}
            />
          </Tabs.Content>
          <Tabs.Content value="options">
            <Form.Root className="FormRoot">
              { component.metadata.parts.length > 0 && availableTokenNames && (
                <TokenStructuresList
                  tokensNameList={component.metadata.tokenNameSegments}
                  availableTokenNames={availableTokenNames}
                  tokenNamesUpdateHandler={tokenNamesUpdateHandler}
                />
              )}
              <div className="option-row">
                <div>
                  <h5>Component Options</h5>
                  <p style={{ marginBottom: '14'}}>Basic information about the component, does not affect the Figma project.</p>
                  <small>Original name</small>
                  <ul className="text-component">
                    <li><SquareGridIcon />Notification</li>
                  </ul>
                </div>
                <div>
                  <Form.Field className="FormField" name="name" style={{ marginBottom: '12'}}>
                    <Form.Label className="FormLabel">Name</Form.Label>
                    <Form.Control asChild>
                      <input className="Input" placeholder="Component name..." required />
                    </Form.Control>
                  </Form.Field>
                  <Form.Field className="FormField" name="description">
                    <Form.Label className="FormLabel">Description</Form.Label>
                    <Form.Control asChild>
                      <textarea className="Textarea" placeholder="Component description..." />
                    </Form.Control>
                  </Form.Field>
                </div>
              </div>
              <div className="option-row" style={{ display: 'flex', justifyContent: 'flex-end', paddingBottom: '0'}}>
                <Button color="gray" variant="surface" highContrast>
                  Reset
                </Button>
                <Button color="gray" variant="surface" highContrast>
                  Remove
                </Button>
              </div>
            </Form.Root>
          </Tabs.Content>
          <Tabs.Content value="tokens" style={{ marginLeft: '-32px', marginRight: '-32px', marginTop: '-24px', maxHeight: '363px' }}>
            <TokenPreviewView component={component} />
          </Tabs.Content>
        </Tabs.Root>
    </>    
  )
};

export default ComponentView;