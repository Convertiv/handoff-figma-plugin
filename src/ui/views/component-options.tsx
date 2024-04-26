import React from "react";
import { ReactComponent as SquareGridIcon } from '../assets/icons/square-grid.svg';
import * as Form from '@radix-ui/react-form';
import { Button } from '@radix-ui/themes';
import TokenStructuresList from "../components/lists/token-structures";
import { IHandoffComponentNode } from "../../common/types";
import useRpcCall from "../hooks/useRpcCall";
import { getAllTokenNameSegmentsFromMain } from "../../common/messages/definitions";
import { ButtonWithConfirmation } from "../components/button-with-confirmation";

export interface IComponentOptionsViewProps {
  component: IHandoffComponentNode;
  tokenNamesUpdateHandler: (tokenNames: string[]) => void;
  componentNameUpdateHandler: (name: string) => void;
  componentResetHandler: () => void;
  componentRemoveHandler: () => void;
};

export const ComponentOptionsView: React.FunctionComponent<IComponentOptionsViewProps> = ({
  component,
  tokenNamesUpdateHandler,
  componentNameUpdateHandler,
  componentResetHandler,
  componentRemoveHandler,
}) => {
  const availableTokenNames = useRpcCall(getAllTokenNameSegmentsFromMain, component.variantGroupProperties, [component]);
  const [componentName, setComponentName] = React.useState<string>(component.metadata.name);

  // Debounce the name update before calling the componentNameUpdateHandler
  React.useEffect(() => {
    const timeout = setTimeout(() => {
      const name = componentName.trim();
      if (name.length > 2 && name.length < 24 && /^[a-zA-Z0-9\s]+$/.test(name)) {
        componentNameUpdateHandler(name);
      };
    }, 500);
    return () => clearTimeout(timeout);
  }, [componentName]);
  
  return (
    <Form.Root
      className="FormRoot"
      onSubmit={(e) => e.preventDefault()}
    >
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
            <li><SquareGridIcon />{component.name}</li>
          </ul>
        </div>
        <div>
          <Form.Field className="FormField" name="name" style={{ marginBottom: '12'}}>
            <Form.Label className="FormLabel">Name</Form.Label>
            <Form.Message className="FormMessage" match="tooShort">
                Must be longer than 2 characters.
            </Form.Message>
            <Form.Message className="FormMessage" match="tooLong">
                Must be shorter than 24 characters.
            </Form.Message>
            <Form.Message className="FormMessage" match="valueMissing">
                Name cannot be empty.
            </Form.Message>
            <Form.Message className="FormMessage" match="patternMismatch">
                Must contain only alphanumeric characters.
            </Form.Message>
            <Form.Control asChild minLength={2} maxLength={24} pattern="^[a-zA-Z0-9\s]+$" required>
              <input
                className="Input"
                placeholder="Component name..."
                value={componentName}
                required
                onChange={(e) => setComponentName(e.target.value)}
              />
            </Form.Control>
          </Form.Field>
          <Form.Field className="FormField" name="description">
            <Form.Label className="FormLabel">Description</Form.Label>
            <Form.Control asChild>
              <textarea className="Textarea" placeholder="Component description..." readOnly value={component.description} />
            </Form.Control>
          </Form.Field>
        </div>
      </div>
      <div className="option-row" style={{ display: 'flex', justifyContent: 'flex-end', paddingBottom: '0'}}>
        <ButtonWithConfirmation 
          label="Reset"
          title="Reset Component"
          description="Are you sure you want to reset the component to its default state?"
          confirmLabel="Reset"
          cancelLabel="Cancel"
          onConfirm={componentResetHandler}
        />
        <ButtonWithConfirmation 
          label="Remove"
          title="Remove Component"
          description="Are you sure you want to remove the component from the Handoff?"
          confirmLabel="Remove"
          cancelLabel="Cancel"
          onConfirm={componentRemoveHandler}
        />
      </div>
    </Form.Root>
  );
};