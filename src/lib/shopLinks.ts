export interface ShopLink {
  /** `/goto/[service]/[isbn]` の service */
  name: string;
  label: string;
  /** /goto がアフィリエイトリンクへ転送する店 */
  affiliate: boolean;
}

/** 「買う」のリンク。転送先は src/routes/goto/[service]/[isbn]/+page.server.ts で組み立てる。 */
export const shopLinks: ShopLink[] = [
  { name: "amazon", label: "Amazon", affiliate: true },
  { name: "rakuten", label: "楽天ブックス", affiliate: true },
  { name: "kinokuniya", label: "紀伊国屋書店", affiliate: true },
  { name: "maruzenjunkudo", label: "丸善ジュンク堂", affiliate: false },
  // { name: "honto", label: "honto", affiliate: true },
  { name: "openbs", label: "近くの書店在庫", affiliate: false },
];

export const AD_NOTICE = "広告リンクを含みます";
