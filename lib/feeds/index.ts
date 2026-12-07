/**
 * Alle feeds die de shop gebruikt.
 *
 * Nu: voorbeeldfeeds. Zodra Sofie bij een affiliate-netwerk is goedgekeurd,
 * komt hier per netwerk een FeedSource bij (bijvoorbeeld lib/feeds/daisycon.ts)
 * die de feed-URL en sleutel uit .env leest, zoals DAISYCON_FEED_URL.
 * De voorbeeldfeeds gaan dan uit met SEASONED_SAMPLE_FEEDS=0 in .env.
 */
import { sampleFeeds } from "./sample";
import type { FeedSource } from "./types";

export function activeFeeds(): FeedSource[] {
  const feeds: FeedSource[] = [];
  if (process.env.SEASONED_SAMPLE_FEEDS !== "0") feeds.push(...sampleFeeds);
  return feeds;
}

export const usesSampleFeeds = () => process.env.SEASONED_SAMPLE_FEEDS !== "0";
