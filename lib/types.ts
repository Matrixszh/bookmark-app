import type { Timestamp } from "firebase/firestore";

export type Board = {
  id: string;
  userId: string;
  name: string;
  description: string;
  backgroundImage: string;
  createdAt: Timestamp | Date | null;
};

export type Bookmark = {
  id: string;
  userId: string;
  boardId: string;
  title: string;
  url: string;
  image: string;
  favicon: string;
  description: string;
  position: number;
  createdAt: Timestamp | Date | null;
};

export type MetadataPayload = {
  title: string;
  description: string;
  image: string;
  favicon: string;
  url: string;
};

export type BoardInput = {
  name: string;
  description: string;
  backgroundImage?: string;
};

export type BookmarkInput = {
  boardId: string;
  title: string;
  url: string;
  image: string;
  favicon: string;
  description: string;
  position?: number;
};
