import { readFile } from "node:fs/promises";

const getCodesArray = (inputText: string) => inputText.trim().split(/\r?\n/);

const getByStartingCharactersMap = (codes: string[]): Map<string, number[]> => {
  const byStartMap = new Map<string, number[]>();

  codes.forEach((code, index) => {
    const startingChars = code.slice(0, 2);

    const value = byStartMap.get(startingChars);

    if (!value) {
      byStartMap.set(startingChars, [index]);
    } else {
      const newVal = [...value, index];

      byStartMap.set(startingChars, newVal);
    }
  });

  return byStartMap;
};

const getLongestPath = (
  codes: string[],
  codeIndexes: number[],
  byStartMap: Map<string, number[]>,
  visitedIndexes: Set<number>,
  currentPath: string[],
): string[] => {
  let bestPath: string[] = [];

  const exploreBranchByIndexes = (codeIndexes: number[]): void => {
    codeIndexes.forEach((codeIndex) => {
      if (visitedIndexes.has(codeIndex)) return;

      const codeValue = codes[codeIndex];
      if (!codeValue || codeValue.length < 2) return;

      visitedIndexes.add(codeIndex);
      currentPath.push(codeValue);

      if (currentPath.length > bestPath.length) {
        bestPath = [...currentPath];
      }

      const lastTwoCharacters = codeValue.slice(-2);
      const nextCodeIndexes = byStartMap.get(lastTwoCharacters);

      // If there are still links found - examine the branch further recursively
      if (nextCodeIndexes) {
        exploreBranchByIndexes(nextCodeIndexes);
      }

      // Clean up after the branch examination is done
      visitedIndexes.delete(codeIndex);
      currentPath.pop();
    });
  };

  exploreBranchByIndexes(codeIndexes);

  return bestPath;
};

const formatLongestPath = (path: string[]) => {
  const formattedElementsPath = path.map((el, index, array) => {
    const isLast = index === array.length - 1;

    return isLast ? el : el.slice(0, -2);
  });

  return formattedElementsPath.join("");
};

const getAnswer = (inputText: string) => {
  const codes = getCodesArray(inputText);

  const byStartMap = getByStartingCharactersMap(codes);
  const startingIndexes = codes.map((_, index) => index);
  const startingVisitedIndexes = new Set<number>();
  const startingCurrentPath: string[] = [];

  const longestPath = getLongestPath(
    codes,
    startingIndexes,
    byStartMap,
    startingVisitedIndexes,
    startingCurrentPath,
  );

  return formatLongestPath(longestPath);
};

const main = async (): Promise<void> => {
  const filePath = process.argv[2];
  if (!filePath) throw new Error("Usage: npm run solve -- path/to/source.txt");
  const inputText = await readFile(filePath, "utf8");
  console.log(getAnswer(inputText));
};

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
