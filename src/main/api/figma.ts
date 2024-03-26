import { ISelection, IState } from "../../common/types";
import { isComponentSet } from "../../common/types/node-guards";
import { getHandoffMetadata } from "./metadata";
import { getHandoffComponents, getParentComponentSetNode, getPathRelativeToParentComponentSet, isWithinComponentSet } from "./nodes";

export function getCurrentPageSelection() {
  if (figma.currentPage.selection.length > 0) {
    return figma.currentPage.selection
      .filter(
        (selectedNode) =>
          isComponentSet(selectedNode) ||
          isWithinComponentSet(selectedNode)
      )
      .map((selectedNode) => {
        const componentSetNode =
          isComponentSet(selectedNode)
            ? selectedNode
            : getParentComponentSetNode(selectedNode)!;

        const variantProperties = componentSetNode.variantGroupProperties;

        const path = getPathRelativeToParentComponentSet(selectedNode);
        const metadata = getHandoffMetadata(componentSetNode);

        return {
          id: selectedNode.id,
          type: selectedNode.type,
          name: selectedNode.name,
          path,
          variantProperties,
          metadata,
        } as ISelection;
      });
  } else {
    return undefined;
  }
}

export function getCurrentState(): IState {
  const components = getHandoffComponents(figma.root);
  const selection = getCurrentPageSelection();
  console.log("Current state:", { components, selection });
  return {
    components,
    selection
  }
}