export interface BlogCategory {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  image?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BlogTag {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
  updatedAt: string;
}

export interface BlogAuthor {
  id: string;
  name: string;
  email: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  featuredImage: string | null;
  featuredImageAlt: string | null;
  authorId: string | null;
  author: BlogAuthor | null;
  published: boolean;
  publishedAt: string | null;
  // SEO
  metaTitle: string | null;
  metaDescription: string | null;
  metaKeywords: string[] | null;
  focusKeyword: string | null;
  canonicalUrl: string | null;
  ogImage: string | null;
  // Robots
  noindex: boolean;
  nofollow: boolean;
  noarchive: boolean;
  nosnippet: boolean;
  noimageindex: boolean;
  // Per-post googleBot overrides (null = inherit global layout defaults)
  maxSnippet: number | null;
  maxVideoPreview: number | null;
  maxImagePreview: string | null;
  // Schema
  schemaType: string;
  faqItems: FaqItem[] | null;
  // Social
  ogTitle: string | null;
  ogDescription: string | null;
  twitterTitle: string | null;
  twitterDescription: string | null;
  twitterImage: string | null;
  // Stats
  readingTime: number | null;
  viewCount: number;
  postType: string;
  categories: BlogCategory[];
  tags: BlogTag[];
  createdAt: string;
  updatedAt: string;
}

export interface CurrentUser {
  id: string;
  name: string | null;
  email: string;
}

export interface BlogCommentNested {
  id: string;
  postId: string;
  parentId: string | null;
  userId: string | null;
  authorName: string;
  content: string;
  status: string;
  likesCount: number;
  likedByMe: boolean;
  createdAt: string;
  updatedAt: string;
  replies: BlogCommentNested[];
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface BlogListResponse {
  posts: BlogPost[];
  pagination: PaginationMeta;
}
