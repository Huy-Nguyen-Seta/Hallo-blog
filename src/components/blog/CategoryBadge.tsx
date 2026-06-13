import Link from 'next/link';
import type { BlogCategory } from '@/lib/types';

interface Props { category: BlogCategory; className?: string; }

export default function CategoryBadge({ category, className = '' }: Props) {
  return (
    <Link
      href={`/category/${category.slug}`}
      className={`badge-primary hover:bg-primary-500/25 hover:border-primary-400/50 transition-colors ${className}`}
    >
      {category.name}
    </Link>
  );
}
