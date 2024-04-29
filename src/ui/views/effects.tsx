import React from "react";
import * as Separator from '@radix-ui/react-separator';
import { getEffectsFromMain } from "../../common/messages/definitions";
import useRpcCall from "../hooks/useRpcCall";
import * as Accordion from '@radix-ui/react-accordion';
import { EffectsList } from "../components/lists/effects";

export const EffectsView: React.FunctionComponent = () => {
  const groupedEffects = useRpcCall(getEffectsFromMain, null, []);
  return (
    <div>
      <h2>Effects</h2>
      <p>System of colors built out of main brand colors and adjusted for web.</p>
      <Separator.Root className="SeparatorRoot" style={{ margin: '18px 0' }} />

      {groupedEffects && (
        <Accordion.Root
          type='multiple'
          defaultValue={Object.keys(groupedEffects)}
        >
          {Object.keys(groupedEffects).map((effectGroup, index) => (
            <Accordion.Item key={index} value={effectGroup}>
              <Accordion.Header>
                <Accordion.Trigger>{effectGroup}</Accordion.Trigger>
                <span>{groupedEffects[effectGroup].length}</span>
              </Accordion.Header>
              <Accordion.Content>
                <EffectsList key={effectGroup} effects={groupedEffects[effectGroup]} />
              </Accordion.Content>
            </Accordion.Item>
            
          ))}
        </Accordion.Root>
      )}

      <span className="content-glow"></span>
    </div>
  );
};