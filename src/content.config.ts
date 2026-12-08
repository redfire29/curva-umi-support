import { defineCollection, z } from "astro:content";
import { file } from "astro/loaders";

const songsCollection = defineCollection({
  loader: file("src/content/songs/list.json", {
    parser: (text) => [{ id: "list", streams: JSON.parse(text) }],
  }),
  schema: z.object({
    streams: z.array(
      z.object({
        date: z.string(),
        streamName: z.string(),
        songList: z
          .array(
            z.object({
              songName: z.string(),
              singer: z.string().optional(),
              songTime: z.string().optional(),
              songLink: z.string(),
            }),
          )
          .default([]),
      }),
    ),
  }),
});

export const collections = {
  songs: songsCollection,
};
