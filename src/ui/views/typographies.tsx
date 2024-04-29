import React from "react";
import * as Separator from '@radix-ui/react-separator';
import { getTypographyFromMain } from "../../common/messages/definitions";
import useRpcCall from "../hooks/useRpcCall";
import * as Accordion from '@radix-ui/react-accordion';
import { TypographiesList } from "../components/lists/typographies";

export const TypographiesView: React.FunctionComponent = () => {
  const groupedTypographies = useRpcCall(getTypographyFromMain, null, []);
  return (
    <div>
      <h2>Typography</h2>
      <p>System of colors built out of main brand colors and adjusted for web.</p>
      <Separator.Root className="SeparatorRoot" style={{ margin: '18px 0' }} />

      {groupedTypographies && (
        <Accordion.Root
          type='multiple'
          defaultValue={Object.keys(groupedTypographies)}
        >
          {Object.keys(groupedTypographies).map((typohraphyGroup, index) => (
            <Accordion.Item key={index} value={typohraphyGroup}>
              <Accordion.Header>
                <Accordion.Trigger>{typohraphyGroup}</Accordion.Trigger>
                <span>{groupedTypographies[typohraphyGroup].length}</span>
              </Accordion.Header>
              <Accordion.Content>
                <TypographiesList key={typohraphyGroup} typographies={groupedTypographies[typohraphyGroup]} />
              </Accordion.Content>
            </Accordion.Item>
            
          ))}
        </Accordion.Root>
      )}

      <span className="content-glow"></span>
    </div>
  );
};