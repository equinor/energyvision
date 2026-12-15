export const distributeIntoRows = <Item>(
  items: Item[],
  maxColumns: number,
): Item[][] => {
  if (items.length === 0 || !Number.isInteger(maxColumns) || maxColumns < 1) {
    return [];
  }

  const rowCount = Math.ceil(items.length / maxColumns);
  const itemsPerRow = Math.floor(items.length / rowCount);
  const largerRows = items.length % rowCount;
  const rows: Item[][] = [];
  let startIndex = 0;

  for (let rowIndex = 0; rowIndex < rowCount; rowIndex++) {
    const rowSize = itemsPerRow + (rowIndex < largerRows ? 1 : 0);
    rows.push(items.slice(startIndex, startIndex + rowSize));
    startIndex += rowSize;
  }

  return rows;
};
