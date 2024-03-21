import { IComponentSetMetadata, IHandoffComponentNode } from "../../common/types";
import { getMetadata } from "./metadata";

export function getParentComponentSetNode(node: BaseNode) {
  let parent = node.parent;

  while (parent) {
    if (parent.type === "COMPONENT_SET") {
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
    currentNode.type !== "COMPONENT_SET" &&
    currentNode.parent
  ) {
    path = path !== "" ? ` > ${path}` : path;
    path =
      currentNode.parent.type === "COMPONENT_SET"
        ? `$${path}`
        : `${currentNode.type}[name="${currentNode.name}"]${path}`;
    currentNode = currentNode.parent;
  }

  return path;
}

export function isWithinComponentSet(node: BaseNode): boolean {
  return !!getParentComponentSetNode(node);
}

export function getHandoffComponents(node: BaseNode): IHandoffComponentNode[] {
  if (node.type === 'COMPONENT_SET') {
    // Step 3: Retrieving Metadata
    const metadata = getMetadata<IComponentSetMetadata>(node.id, "settings");

    // Check if the metadata contains the key "exposed"
    if (metadata && metadata.exposed) {
      // Return the name of the component set
      return [{ name: metadata.name, node: { id: node.id, name: node.name } }];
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