/**
 * De vorm waarin elke productfeed binnenkomt, voordat we hem opschonen.
 * Affiliate-netwerken (Daisycon, TradeTracker, Awin) leveren ongeveer deze velden.
 * Voor een echt netwerk schrijf je een nieuwe FeedSource die zijn eigen
 * kolomnamen naar deze vorm omzet.
 */
export type RawFeedItem = {
  shop: string;
  ean: string;
  title: string;
  /** De categorie zoals de webshop hem noemt, bijvoorbeeld "Dames > Kleding > Blouses". */
  category: string;
  /** "dames", "heren" of "unisex", zoals de webshop het aangeeft. */
  gender: string;
  /** De kleurnaam zoals de webshop hem noemt. */
  color: string;
  /** Alleen voor sieraden: goud, zilver of roségoud. */
  metal?: string;
  image_url: string | null;
  price: number;
  url: string | null;
  in_stock: boolean;
};

export interface FeedSource {
  /** Korte vaste naam, komt in `feed_source` van elk product. */
  id: string;
  /** Leesbare naam voor in de app. */
  name: string;
  load(): Promise<RawFeedItem[]>;
  /**
   * Dominante kleur van de productfoto, achtergrond eruit.
   * Voor echte feeds komt hier beeldanalyse (bijvoorbeeld met de bibliotheek sharp).
   */
  photoColor(item: RawFeedItem): Promise<string | null>;
}
