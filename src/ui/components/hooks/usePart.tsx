import { useEffect, useMemo, useState } from "react";
import { IComponentPart, UiBaseNode } from "../../../common/types";
import { FigmaRpc } from "../../../common/messages/rpc";
import { getNodeByPathFromMain } from "../../../common/messages/definitions";
import { PartType } from "../items/part";
import { ReactComponent as TitleCaseIcon } from '../../assets/icons/title-case.svg';
import { ReactComponent as LayersStackIcon } from '../../assets/icons/layers-stack.svg';

export function usePart(part: IComponentPart, componentId: string) {
  const [isReady, setIsReady] = useState(false);
  const [hasUnresolvedDefinitions, setHasUnresolvedDefinitions] = useState(false);
  const [partNodes, setPartNodes] = useState<UiBaseNode[]>([]);

  const definitions = useMemo(() => {
    return part.definitions? part.definitions : [{
      from: '$',
      export: [],
    }];
  }, [part]);

  useEffect(() => {
    const async = async () => {
      const nodes: Promise<UiBaseNode>[] = [];

      definitions.forEach(async (definition) => {
        const node = FigmaRpc.call(getNodeByPathFromMain, { startNodeId: componentId, path: definition.from });
        nodes.push(node);
      });

      const resolvedNodes = await Promise.all(nodes);
      const hasMissingNodes = resolvedNodes.filter(resolvedNode => resolvedNode === null).length > 0;

      setHasUnresolvedDefinitions(hasMissingNodes);
      setPartNodes(resolvedNodes);
      setIsReady(true);
    };

    async();
  }, [definitions]);

  const partType = useMemo((): PartType => {
    let type = PartType.default;

    if (partNodes.length > 0) {
      definitions.forEach((_definition, index) => {
        if (partNodes[index] && partNodes[index].type === 'TEXT') {
          type = PartType.text;
        }
      });
    }

    return type;
  }, [partNodes]);

  const PartIcon = useMemo(() => {
    return partType === "text" ? TitleCaseIcon : LayersStackIcon;
  }, [partType]);

  return {
    isReady,
    hasUnresolvedDefinitions,
    partNodes,
    definitions,
    partType,
    PartIcon,
  };
}