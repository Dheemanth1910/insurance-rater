export type TextItem = { x: number; text: string };
export type Line = { y: number; text: string; items: TextItem[] };
export type PageText = { page: number; lines: Line[] };

export async function extractPages(buffer: Buffer): Promise<PageText[]> {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const task = pdfjs.getDocument({ data: new Uint8Array(buffer) });

  try {
    const doc = await task.promise;
    const pages: PageText[] = [];

    for (let pageNumber = 1; pageNumber <= doc.numPages; pageNumber += 1) {
      const page = await doc.getPage(pageNumber);
      const content = await page.getTextContent();
      const groupedLines: Array<{ y: number; items: TextItem[] }> = [];

      for (const item of content.items) {
        if (!("str" in item) || item.str.trim().length === 0) {
          continue;
        }

        const x = item.transform[4];
        const y = item.transform[5];
        const textItem: TextItem = { x, text: item.str };
        const line = groupedLines.find(
          (candidate) => Math.abs(candidate.y - y) <= 2,
        );

        if (line) {
          line.items.push(textItem);
        } else {
          groupedLines.push({ y, items: [textItem] });
        }
      }

      const lines = groupedLines
        .sort((a, b) => b.y - a.y)
        .map(({ y, items }) => {
          items.sort((a, b) => a.x - b.x);

          return {
            y,
            text: items.map((item) => item.text.trim()).join(" "),
            items,
          };
        });

      pages.push({ page: pageNumber, lines });
    }

    return pages;
  } finally {
    await task.destroy();
  }
}