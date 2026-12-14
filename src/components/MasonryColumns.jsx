import { useColumns } from "../lib/useColumns";
import Tile, { getClampedAspect } from "./Tile";

const CAPTION_HEIGHT_ESTIMATE = 0.16;

function getItemAspect(item, variant) {
  if (variant === "motion") {
    return item.orientation === "portrait" ? 9 / 16 : 16 / 9;
  }
  return getClampedAspect(item.width, item.height);
}

export default function MasonryColumns({
  items,
  onOpen,
  variant = "work",
  onHoverItem,
}) {
  const columnCount = useColumns();

  const columns = Array.from({ length: columnCount }, () => []);
  const heights = Array.from({ length: columnCount }, () => 0);

  items.forEach((item, index) => {
    let shortestCol = 0;
    for (let c = 1; c < columnCount; c += 1) {
      if (heights[c] < heights[shortestCol]) {
        shortestCol = c;
      }
    }

    const aspect = getItemAspect(item, variant);
    const relativeHeight = 1 / aspect + CAPTION_HEIGHT_ESTIMATE;

    columns[shortestCol].push({ item, index });
    heights[shortestCol] += relativeHeight;
  });

  return (
    <div className="flex items-start gap-5 sm:gap-6">
      {columns.map((colItems, colIdx) => (
        <div key={colIdx} className="flex-1 min-w-0 flex flex-col gap-5 sm:gap-6">
          {colItems.map(({ item, index }) => (
            <Tile
              key={item.file || item.id || index}
              item={item}
              index={index}
              onOpen={onOpen}
              variant={variant}
              onHoverItem={onHoverItem}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
