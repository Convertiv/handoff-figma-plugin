import React from "react";
import { Tabs } from '@radix-ui/themes';
import { ReactComponent as BracketsIcon } from '../assets/icons/brackets.svg';
import VariableTokenPreviewView from "./variable-token-preview";

export type IVariableCollectionProps = {
};

export const AllVariableCollections: React.FunctionComponent<IVariableCollectionProps> = () => {
  
  return (
    <div>
      <h2 className="breadcrumbTitle"><span>Variables</span> / <span>All</span></h2>
      <Tabs.Root orientation="horizontal" defaultValue="code" className="tabs-content">
        <Tabs.List>
          <Tabs.Trigger value="code"><BracketsIcon/>Code</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="code" className="code-preview-wrapper">
          <VariableTokenPreviewView all={true} />
        </Tabs.Content>
      </Tabs.Root>
    </div>
  );
}