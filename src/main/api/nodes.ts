import figmaMessages from "../../common/messages/bus";
import { startupLoadProgress } from "../../common/messages/definitions";
import { IHandoffComponentNode, UiBaseNode } from "../../common/types";
import { isComponentSet, isPageNode, hasChildren, isSliceNode } from "../../common/types/node-guards";
import { setDebug, timeout } from "../../common/utilities";
import { ComponentsCache } from "./cache";
import { getHandoffMetadata } from "./metadata";

const debug = setDebug("main");

export function getParentComponentSetNode(node: BaseNode): ComponentSetNode | null {
  if (isComponentSet(node)) {
    return node;
  }

  let parent = node.parent;

  while (parent) {
    if (isComponentSet(parent)) {
      return parent;
    }
    parent = parent.parent;
  }

  return null;
}

export function getPathRelativeToParentComponentSet(node: BaseNode): string | null {

  if (!getParentComponentSetNode(node)) {
    return null;
  }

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

  // We're already at the top level
  if (path == "") {
    return "$";
  }

  return path;
}

export function getPageNodeForNode(node: BaseNode): PageNode | null {
  let parent = node.parent;

  while (parent) {
    if (isPageNode(parent)) {
      return parent;
    }
    parent = parent.parent;
  }

  return null;
}

// Convenience wrapper to handle deprication in the future
export async function getNodeById(nodeId: string): Promise<BaseNode | null> {
  // TODO: sync version was marked as deprecated
  // Details here: https://www.figma.com/plugin-docs/api/figma/#getnodebyid
  // Might need to replace with figma.getNodeByIdAsync() or figma.findOne()

  return figma.getNodeByIdAsync(nodeId);
}

export async function getUiBaseNodeById(nodeId: string): Promise<UiBaseNode | null> {
  const node = await getNodeById(nodeId);
  const path = getPathRelativeToParentComponentSet(node as BaseNode);

  return {
    id: node.id,
    name: node.name,
    type: node.type,
    path,
  }
}

export async function getNodeByPath(startNode: BaseNode, path: string): Promise<UiBaseNode | null> {
  const pathSegments = path.split(" > ");
  let currentNode: BaseNode & ChildrenMixin;
  if (!isComponentSet(startNode)) {
    throw new Error("Start node must be a component set");
  }

  if (!hasChildren(startNode)) {
    throw new Error("Start node must have children property");
  }

  for (const segment of pathSegments) {
    if (segment.startsWith("$")) {
      currentNode = startNode;
      continue;
    }

    const match = segment.match(/(\w+)\[name="(.+)"\]/);
    if (match) {
      const type = match[1];
      const name = match[2];
      const foundNode: BaseNode | null = findDescendant(currentNode, (node) => node.type === type && node.name === name);

      if (!foundNode) {
        return null;
      }

      if (!isSliceNode(foundNode)) {
        currentNode = foundNode as BaseNode & ChildrenMixin;
      }
    }
  }

  if (currentNode) {
    return {
      id: currentNode.id,
      name: currentNode.name,
      type: currentNode.type,
      path: path,
    };
  } else {
    return null;
  }
}

export function isWithinComponentSet(node: BaseNode): boolean {
  return !!getParentComponentSetNode(node);
}

export function findParent<T extends BaseNode>(node: BaseNode, searchFn: (node: BaseNode) => boolean): T | null {
  let parent = node.parent;

  while (parent) {
    if (searchFn(parent)) {
      return parent as T;
    }
    parent = parent.parent;
  }

  return null;
}

export function findDescendant<T extends BaseNode>(node: BaseNode & ChildrenMixin, searchFn: (node: BaseNode) => boolean): T | null {
  if (hasChildren(node)) {
    for (const child of node.children) {
      if (searchFn(child)) {
        return child as T;
      }
      if (hasChildren(child)) {
        const found = findDescendant(child, searchFn);
        if (found) {
          return found as T;
        }
      }
    }
  }

  return null;
}


export async function getExposedComponents(): Promise<IHandoffComponentNode[]> {
  const componentSets = await getComponents();

  return componentSets.filter((componentSet) => componentSet.metadata.exposed);
};

export async function getComponents(): Promise<IHandoffComponentNode[]> {
  const cache = ComponentsCache.getInstance();

  if (!cache.hasInitialized) {
    const components: IHandoffComponentNode[] = [];
    const totalSteps = figma.root.children.length;
    let currentStep = 0;

    for (const page of figma.root.children) {
      currentStep++;

      // Update progress on the UI
      figmaMessages.publish(startupLoadProgress({
        totalSteps,
        currentStep,
        message: `Loading components for page ${page.name} (${currentStep}/${totalSteps})`,
      }));

      // Async load each page
      await Promise.all([
        page.loadAsync(),
        timeout(10), // Fix for the UI thread blocking while traversing nodes, makes the main thread yield
      ]);

      // Get all components on the page
      const pageComponents = await getFigmaComponents(page);

      // Set up event listeners for changes on each page
      page.on("nodechange", async (event) => {
        debug.log("Node changed", event.nodeChanges);
        cache.changeHandler(event);
      });

      components.push(...pageComponents);
    }
    cache.init(components);
  }

  return cache.getComponents();
}

export async function getFigmaComponents(node: BaseNode, level = 0): Promise<IHandoffComponentNode[]> {
  let componentSets: IHandoffComponentNode[] = [];

  if (isComponentSet(node)) {
    const metadata = await getHandoffMetadata(node);

    // variantGroupProperties can be malformed due to user error in Figma, which throws an exception
    try {
      componentSets.push({
        ...node,
        metadata,
        id: node.id,
        name: node.name,
        description: node.description,
        variantGroupProperties: node.variantGroupProperties,
        variantNodes: node.children
          .filter((child) => child.type === 'COMPONENT')
          .reduce((prev, current) => {
            return { ...prev, [current.id]: current.name };
          }, {}),
      });
    } catch (error) {
      console.error(`Node ${node.id}, named ${node.name}:`, error);
    }

  } else if (level < 10 && 'children' in node) {
    for (const child of node.children) {
      const childComponentSets = await getFigmaComponents(child, level + 1);
      componentSets = componentSets.concat(childComponentSets);
    }
  }
  return componentSets;
}