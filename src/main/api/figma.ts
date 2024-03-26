import { ISelection, IState } from "../../common/types";
import { isComponentSet } from "../../common/types/node-guards";
import { getHandoffMetadata } from "./metadata";
import { getHandoffComponents, getPageNodeForNode, getParentComponentSetNode, getPathRelativeToParentComponentSet, isWithinComponentSet } from "./nodes";

export function getCurrentPageSelection(): ISelection[] {
  if (figma.currentPage.selection.length > 0) {
    return figma.currentPage.selection
      .map((selectedNode) => {

        return {
          nodeId: selectedNode.id,
          componentSetId: isComponentSet(selectedNode) ? selectedNode.id : getParentComponentSetNode(selectedNode)?.id ?? null,
          pageNodeId: getPageNodeForNode(selectedNode)?.id ?? null,
          path: getPathRelativeToParentComponentSet(selectedNode),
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