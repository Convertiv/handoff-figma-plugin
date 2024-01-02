import {
  Banner,
  Columns,
  IconArrowUpDown16,
  IconArrowUpDown32,
  Inline,
  MiddleAlign,
  Text,
} from "@create-figma-plugin/ui";
import { h } from "preact";
import { useState } from "preact/compat";

interface DraggableListProps {
  items: string[];
  onListChange: (updatedList: string[]) => void;
}

const DraggableList: React.FC<DraggableListProps> = ({
  items,
  onListChange,
}) => {
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (
    index: number,
    e: h.JSX.TargetedDragEvent<HTMLDivElement>
  ) => {
    e.preventDefault();

    if (draggedIndex === null || draggedIndex === index) {
      return;
    }

    const updatedItems = [...items];
    const draggedItem = updatedItems[draggedIndex];

    updatedItems.splice(draggedIndex, 1);
    updatedItems.splice(index, 0, draggedItem);

    onListChange(updatedItems);
    setDraggedIndex(index);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  return (
    <div>
      {items.map((item, index) => (
        <Columns
          space="small"
          key={index}
          draggable
          onDragStart={() => handleDragStart(index)}
          onDragOver={(e) => handleDragOver(index, e)}
          onDragEnd={handleDragEnd}
          style={{
            border: "1px solid var(--figma-color-border)",
            margin: 2,
            padding: 10,
          }}
        >
          <Text align="left">{item}</Text>
          
          <div style={{cursor: "move"}}>
            <Text align="right">
              <div style={{ display: "inline-block", marginLeft: "auto" }}>
                <IconArrowUpDown16 />
              </div>
            </Text>
          </div>
        </Columns>
      ))}
    </div>
  );
};

export default DraggableList;
