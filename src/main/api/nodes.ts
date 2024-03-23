import { IComponentSetMetadata, IHandoffComponentNode } from "../../common/types";
import { getMetadata } from "./metadata";

export function getParentComponentSetNode(node: BaseNode) {
  let parent = node.parent;

  while (parent) {
    if (isComponentSet(parent)) {
      return parent;
    }
    parent = parent.parent;
  }

  return null;
}

export function getPathRelativeToComponentSet(node: BaseNode): string {
  let path = "";
  let currentNode = node;

  while (
    currentNode &&
    !isComponentSet(currentNode) &&
    currentNode.parent
  ) {
    path = path !== "" ? ` > ${path}` : path;
    path =
      isComponentSet(currentNode.parent)
        ? `$${path}`
        : `${currentNode.type}[name="${currentNode.name}"]${path}`;
    currentNode = currentNode.parent;
  }

  return path;
}

export function isWithinComponentSet(node: BaseNode): boolean {
  return !!getParentComponentSetNode(node);
}

export function isComponentSet(node: BaseNode): node is ComponentSetNode {
  return node.type === "COMPONENT_SET";
}

export function getHandoffComponents(node: BaseNode): IHandoffComponentNode[] {
  if (isComponentSet(node)) {
    // Step 3: Retrieving Metadata
    const metadata = getMetadata(node.id, "settings");

    // Check if the metadata contains the key "exposed"
    if (metadata && metadata.exposed) {
      // Return the name of the component set
      return [{
        name: metadata.name,
        description: node.description,
        node: {
          id: node.id,
          name: node.name
        },
        metadata,
      }];
    }
  }

  // Initialize an array to store component set names
  let componentSetNames: IHandoffComponentNode[] = [];

  // Recursively traverse child nodes
  if ('children' in node) {
    for (const child of node.children) {
      // Add the names of component sets to the array
      const componentNames = getHandoffComponents(child);
      componentSetNames = componentSetNames.concat(componentNames);
    }
  }

  return componentSetNames;
};